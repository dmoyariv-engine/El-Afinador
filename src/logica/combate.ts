/** Combate 1, de memoria: la criatura repite un patrón de gestos y cada uno se afina de una manera. */
import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../datos/gestos';

export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export type Resultado = 'enCurso' | 'victoria' | 'derrota';

export interface EstadoCombate {
  readonly patron: readonly Gesto[];
  /** Turnos ya terminados. */
  readonly turno: number;
  readonly acciones: number;
  readonly escuchas: number;
  readonly cadena: number;
  readonly temple: number;
  readonly escuchado: boolean;
  /** Ya se ha perdido temple en este turno; no se puede perder más. */
  readonly herido: boolean;
  /** Posiciones del patrón cuyo gesto ya se ha visto alguna vez. */
  readonly descubiertos: readonly boolean[];
  readonly resultado: Resultado;
}

export type Accion =
  | { readonly tipo: 'escuchar' }
  | { readonly tipo: 'responder'; readonly respuesta: Respuesta };

/** Lo que ha ocurrido, en orden, para que la escena lo anime y lo haga sonar. */
export type Evento =
  | { readonly tipo: 'gestoRevelado'; readonly gesto: Gesto }
  | { readonly tipo: 'acierto'; readonly gesto: Gesto; readonly sumaCadena: boolean }
  | { readonly tipo: 'fallo'; readonly respuesta: Respuesta }
  | { readonly tipo: 'cadenaRota' }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface Paso {
  readonly estado: EstadoCombate;
  readonly eventos: readonly Evento[];
}

export function iniciarCombate(patron: readonly Gesto[]): EstadoCombate {
  if (patron.length < 3 || patron.length > 4) {
    throw new RangeError(`El patrón debe tener 3 o 4 gestos y tiene ${patron.length}`);
  }
  return {
    patron: [...patron],
    turno: 0,
    acciones: ACCIONES_POR_TURNO,
    escuchas: patron.length + 1,
    cadena: 0,
    temple: TEMPLE_INICIAL,
    escuchado: false,
    herido: false,
    descubiertos: patron.map(() => false),
    resultado: 'enCurso',
  };
}

/** Lugar del gesto actual en el patrón. */
export function posicion({ turno, patron }: EstadoCombate): number {
  return turno % patron.length;
}

function gestoActual(estado: EstadoCombate): Gesto {
  return estado.patron[posicion(estado)]!;
}

/** El patrón tal como lo conoce el jugador: null en los gestos que aún no ha visto. */
export function pistas(estado: EstadoCombate): readonly (Gesto | null)[] {
  return estado.patron.map((gesto, i) => (estado.descubiertos[i] ? gesto : null));
}

function descubrir(estado: EstadoCombate): EstadoCombate {
  const actual = posicion(estado);
  return { ...estado, descubiertos: estado.descubiertos.map((visto, i) => visto || i === actual) };
}

/** Gesto del turno si el jugador ya lo conoce, o null si sigue oculto. La escena solo debe leer este. */
export function gestoVisible(estado: EstadoCombate): Gesto | null {
  return estado.escuchado || estado.herido ? gestoActual(estado) : null;
}

export function puedeEscuchar(estado: EstadoCombate): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones > 0 &&
    estado.escuchas > 0 &&
    gestoVisible(estado) === null
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function aplicarAccion(estado: EstadoCombate, accion: Accion): Paso {
  if (estado.resultado !== 'enCurso') return { estado, eventos: [] };

  switch (accion.tipo) {
    case 'escuchar':
      return escuchar(estado);
    case 'responder':
      return responder(estado, accion.respuesta);
  }
}

function escuchar(estado: EstadoCombate): Paso {
  if (!puedeEscuchar(estado)) return { estado, eventos: [] };
  return {
    estado: {
      ...descubrir(estado),
      acciones: estado.acciones - 1,
      escuchas: estado.escuchas - 1,
      escuchado: true,
    },
    eventos: [{ tipo: 'gestoRevelado', gesto: gestoActual(estado) }],
  };
}

function responder(anterior: EstadoCombate, respuesta: Respuesta): Paso {
  const estado = descubrir(anterior);
  const gesto = gestoActual(estado);
  const eventos: Evento[] = [];
  if (gestoVisible(estado) === null) eventos.push({ tipo: 'gestoRevelado', gesto });

  if (respuesta === RESPUESTA_CORRECTA[gesto]) {
    const sumaCadena = !estado.escuchado;
    const cadena = estado.cadena + (sumaCadena ? 1 : 0);
    eventos.push({ tipo: 'acierto', gesto, sumaCadena });
    if (cadena === estado.patron.length) {
      eventos.push({ tipo: 'victoria' });
      return { estado: { ...estado, cadena, resultado: 'victoria' }, eventos };
    }
    return siguienteTurno({ ...estado, cadena }, eventos);
  }

  eventos.push({ tipo: 'fallo', respuesta });
  const paso = penalizar({ ...estado, acciones: estado.acciones - 1 }, eventos);
  if (paso.estado.resultado !== 'enCurso' || paso.estado.acciones > 0) return paso;
  return siguienteTurno(paso.estado, paso.eventos);
}

/** Cadena a 0 y -1 de temple, como mucho una vez por turno. */
function penalizar(estado: EstadoCombate, previos: readonly Evento[]): Paso {
  const eventos = [...previos];
  if (estado.cadena > 0) eventos.push({ tipo: 'cadenaRota' });
  if (estado.herido) return { estado: { ...estado, cadena: 0 }, eventos };

  const temple = estado.temple - 1;
  eventos.push({ tipo: 'templePerdido' });
  if (temple === 0) eventos.push({ tipo: 'derrota' });
  return {
    estado: {
      ...estado,
      cadena: 0,
      temple,
      herido: true,
      resultado: temple === 0 ? 'derrota' : 'enCurso',
    },
    eventos,
  };
}

function siguienteTurno(estado: EstadoCombate, eventos: readonly Evento[]): Paso {
  return {
    estado: {
      ...estado,
      turno: estado.turno + 1,
      acciones: ACCIONES_POR_TURNO,
      escuchado: false,
      herido: false,
    },
    eventos: [...eventos, { tipo: 'turnoTerminado' }],
  };
}
