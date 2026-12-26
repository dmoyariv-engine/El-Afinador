import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../datos/gestos';
import type { Herramienta } from '../datos/herramientas';

export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export type Resultado = 'enCurso' | 'victoria' | 'derrota';

export interface EstadoCombate {
  readonly patron: readonly Gesto[];
  /** Turnos ya terminados. */
  readonly turno: number;
  /** Lugar del gesto actual en el patrón. Avanza con cada turno, salvo si el fuelle lo aplaza. */
  readonly posicion: number;
  readonly acciones: number;
  readonly escuchas: number;
  readonly cadena: number;
  readonly temple: number;
  readonly escuchado: boolean;
  /** El diapasón también cuenta como escuchar en el turno siguiente. */
  readonly escuchadoSiguiente: boolean;
  /** Herramientas sin gastar: cada una se usa una vez por combate. */
  readonly herramientas: readonly Herramienta[];
  /** Ya se ha perdido temple en este turno; no se puede perder más. */
  readonly herido: boolean;
  /** Posiciones del patrón cuyo gesto ya se ha visto alguna vez. */
  readonly descubiertos: readonly boolean[];
  /** 1 si el patrón avanza y -1 si va hacia atrás. */
  readonly sentido: 1 | -1;
  /** Cadena con la que el patrón se dará la vuelta, una sola vez; null si no lo hará. */
  readonly invierteEn: number | null;
  /** Zancuda aún puede parar un golpe. */
  readonly golpeParado: boolean;
  readonly resultado: Resultado;
}

export type Accion =
  | { readonly tipo: 'escuchar' }
  | { readonly tipo: 'responder'; readonly respuesta: Respuesta }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta };

/** Lo que ha ocurrido, en orden, para que la escena lo anime y lo haga sonar. */
export type Evento =
  | { readonly tipo: 'gestoRevelado'; readonly gesto: Gesto }
  | { readonly tipo: 'siguienteRevelado'; readonly gesto: Gesto }
  | { readonly tipo: 'gestoAplazado' }
  | { readonly tipo: 'acierto'; readonly gesto: Gesto; readonly sumaCadena: boolean }
  | { readonly tipo: 'fallo'; readonly respuesta: Respuesta }
  | { readonly tipo: 'cadenaRota' }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'golpeParado' }
  | { readonly tipo: 'patronInvertido' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface Paso {
  readonly estado: EstadoCombate;
  readonly eventos: readonly Evento[];
}

export interface Preparacion {
  readonly herramientas?: readonly Herramienta[];
  /** Carcoma, si acompaña al afinador, destapa el primer gesto del patrón. */
  readonly primerGestoVisto?: boolean;
  /** Zancuda, si acompaña, para el primer golpe: ese fallo no quita temple. */
  readonly golpeParado?: boolean;
  /** Con vapor en los tubos, el órgano ya da las primeras notas. */
  readonly cadenaInicial?: number;
  /** Los vecinos con vapor en casa ayudan a escuchar. */
  readonly escuchasExtra?: number;
  /** Cadena con la que el patrón se da la vuelta. */
  readonly invierteEn?: number | null;
  /** El patrón no se da la vuelta. */
  readonly calma?: boolean;
}

export function iniciarCombate(
  patron: readonly Gesto[],
  {
    herramientas = [],
    primerGestoVisto = false,
    golpeParado = false,
    cadenaInicial = 0,
    escuchasExtra = 0,
    invierteEn = null,
    calma = false,
  }: Preparacion = {},
): EstadoCombate {
  if (patron.length < 3 || patron.length > 4) {
    throw new RangeError(`El patrón debe tener 3 o 4 gestos y tiene ${patron.length}`);
  }
  return {
    patron: [...patron],
    turno: 0,
    posicion: 0,
    acciones: ACCIONES_POR_TURNO,
    escuchas: patron.length + 1 + escuchasExtra,
    cadena: cadenaInicial,
    temple: TEMPLE_INICIAL,
    escuchado: false,
    escuchadoSiguiente: false,
    herramientas: [...herramientas],
    herido: false,
    descubiertos: patron.map((_, i) => primerGestoVisto && i === 0),
    sentido: 1,
    invierteEn: calma ? null : invierteEn,
    golpeParado,
    resultado: 'enCurso',
  };
}

function posicionSiguiente(estado: EstadoCombate): number {
  const { length } = estado.patron;
  return (estado.posicion + estado.sentido + length) % length;
}

function gestoActual(estado: EstadoCombate): Gesto {
  return estado.patron[estado.posicion]!;
}

/** El patrón tal como lo conoce el jugador: null en los gestos que aún no ha visto. */
export function pistas(estado: EstadoCombate): readonly (Gesto | null)[] {
  return estado.patron.map((gesto, i) => (estado.descubiertos[i] ? gesto : null));
}

function descubrir(estado: EstadoCombate, posicion = estado.posicion): EstadoCombate {
  return { ...estado, descubiertos: estado.descubiertos.map((visto, i) => visto || i === posicion) };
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

/** Las herramientas se usan al empezar el turno, antes de escuchar o responder. */
export function puedeUsar(estado: EstadoCombate, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones === ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta)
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
    case 'usar':
      return usar(estado, accion.herramienta);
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

function usar(anterior: EstadoCombate, herramienta: Herramienta): Paso {
  if (!puedeUsar(anterior, herramienta)) return { estado: anterior, eventos: [] };
  const estado: EstadoCombate = {
    ...anterior,
    herramientas: anterior.herramientas.filter((otra) => otra !== herramienta),
  };
  switch (herramienta) {
    case 'diapason': {
      const siguiente = posicionSiguiente(estado);
      return {
        estado: {
          ...descubrir(descubrir(estado), siguiente),
          acciones: estado.acciones - 1,
          escuchado: true,
          escuchadoSiguiente: true,
        },
        eventos: [
          { tipo: 'gestoRevelado', gesto: gestoActual(estado) },
          { tipo: 'siguienteRevelado', gesto: estado.patron[siguiente]! },
        ],
      };
    }
    case 'fuelle':
      // Gasta el turno entero: el mismo gesto vuelve en el siguiente.
      return siguienteTurno(estado, [{ tipo: 'gestoAplazado' }], estado.posicion);
  }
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
    if (sumaCadena && cadena === estado.invierteEn) {
      // Retrocede desde el gesto que se acaba de acertar.
      eventos.push({ tipo: 'patronInvertido' });
      return siguienteTurno({ ...estado, cadena, sentido: -1, invierteEn: null }, eventos);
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

  if (estado.golpeParado) {
    eventos.push({ tipo: 'golpeParado' });
    return { estado: { ...estado, cadena: 0, herido: true, golpeParado: false }, eventos };
  }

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

function siguienteTurno(
  estado: EstadoCombate,
  eventos: readonly Evento[],
  posicion = posicionSiguiente(estado),
): Paso {
  return {
    estado: {
      ...estado,
      turno: estado.turno + 1,
      posicion,
      acciones: ACCIONES_POR_TURNO,
      escuchado: estado.escuchadoSiguiente,
      escuchadoSiguiente: false,
      herido: false,
    },
    eventos: [...eventos, { tipo: 'turnoTerminado' }],
  };
}
