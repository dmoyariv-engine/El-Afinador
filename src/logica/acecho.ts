import type { DatosGuardiana, Zona } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';
import { camino, type Busqueda } from './busqueda';

/**
 * Combate 3: hay que devolver a su nido los trozos de tela sin que la Guardiana lo vea.
 * Su mirada barre la cámara; las columnas esconden, y un tubo golpeado suena en otro lado.
 */
export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export type SitioTela = 'suelo' | 'mano' | 'nido';

export interface EstadoAcecho {
  readonly datos: DatosGuardiana;
  readonly turno: number;
  readonly acciones: number;
  readonly puesto: number;
  readonly telas: readonly SitioTela[];
  /** Hacia dónde mira ahora; null si el fuelle ha apagado su farol. */
  readonly mirada: Zona | null;
  /** Lugar del barrido en que está. El ruido lo detiene. */
  readonly paso: number;
  readonly atraida: { readonly zona: Zona; readonly turnos: number } | null;
  /** Tubo que se ha quedado sin aire: no suena hasta que suene otro. */
  readonly mudo: number | null;
  readonly aOscuras: boolean;
  /** Si se le devolvió el huevo, no se pone nerviosa. */
  readonly calma: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly golpeParado: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionAcecho =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Recoge o deja una tela, según dónde se esté. */
  | { readonly tipo: 'tela' }
  | { readonly tipo: 'golpear' }
  /** El diapasón hace sonar la cámara en la zona que se elija. */
  | { readonly tipo: 'diapason'; readonly zona: Zona }
  | { readonly tipo: 'fuelle' }
  | { readonly tipo: 'esperar' };

export type EventoAcecho =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'recogida'; readonly tela: number }
  | { readonly tipo: 'devuelta'; readonly tela: number }
  | { readonly tipo: 'ruido'; readonly zona: Zona; readonly tubo: number | null }
  | { readonly tipo: 'aOscuras' }
  | { readonly tipo: 'nerviosa' }
  | { readonly tipo: 'mira'; readonly zona: Zona | null }
  | { readonly tipo: 'visto'; readonly a: number; readonly tela: number | null }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'golpeParado' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoAcecho {
  readonly estado: EstadoAcecho;
  readonly eventos: readonly EventoAcecho[];
}

export interface PreparacionAcecho {
  readonly herramientas?: readonly Herramienta[];
  readonly templeExtra?: number;
  readonly golpeParado?: boolean;
  readonly calma?: boolean;
}

export function iniciarAcecho(
  datos: DatosGuardiana,
  {
    herramientas = [],
    templeExtra = 0,
    golpeParado = false,
    calma = false,
  }: PreparacionAcecho = {},
): EstadoAcecho {
  return {
    datos,
    turno: 0,
    acciones: ACCIONES_POR_TURNO,
    puesto: datos.salida,
    telas: datos.telas.map(() => 'suelo'),
    mirada: datos.barrido[0]!,
    paso: 0,
    atraida: null,
    mudo: null,
    aOscuras: false,
    calma,
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    golpeParado,
    resultado: 'enCurso',
  };
}

/** Con dos telas en el nido se da cuenta de que hay alguien y casi no aparta la vista de él. */
export function nerviosa({ calma, telas }: EstadoAcecho): boolean {
  return !calma && telas.filter((sitio) => sitio === 'nido').length >= 2;
}

function barrido(estado: EstadoAcecho): readonly Zona[] {
  return nerviosa(estado) ? estado.datos.barridoNervioso : estado.datos.barrido;
}

/** Hacia dónde mirará al terminar el turno. */
export function miradaSiguiente(estado: EstadoAcecho): Zona | null {
  if (estado.aOscuras) return null;
  if (estado.atraida) return estado.atraida.zona;
  const vuelta = barrido(estado);
  return vuelta[(estado.paso + 1) % vuelta.length]!;
}

export function escondido({ datos, puesto }: EstadoAcecho, en = puesto): boolean {
  return datos.columnas.includes(en);
}

export function telaEnMano(estado: EstadoAcecho): number {
  return estado.telas.indexOf('mano');
}

/** Tela que hay en el suelo de un puesto, o -1. */
export function telaEn(estado: EstadoAcecho, puesto: number): number {
  return estado.datos.telas.findIndex((en, i) => en === puesto && estado.telas[i] === 'suelo');
}

export function puedeMoverse(estado: EstadoAcecho, a: number): boolean {
  return (
    estado.resultado === 'enCurso' &&
    a >= 0 &&
    a < estado.datos.puestos &&
    Math.abs(a - estado.puesto) === 1
  );
}

/** Coger la tela que se tiene delante o dejar en el nido la que se lleva. */
export function puedeTela(estado: EstadoAcecho): boolean {
  if (estado.resultado !== 'enCurso') return false;
  return telaEnMano(estado) < 0
    ? telaEn(estado, estado.puesto) >= 0
    : estado.puesto === estado.datos.nido;
}

export function tuboEn(estado: EstadoAcecho, puesto = estado.puesto): number {
  return estado.datos.tubos.findIndex((tubo) => tubo.puesto === puesto);
}

export function puedeGolpear(estado: EstadoAcecho): boolean {
  const tubo = tuboEn(estado);
  return estado.resultado === 'enCurso' && tubo >= 0 && tubo !== estado.mudo;
}

export function puedeUsarEnAcecho(estado: EstadoAcecho, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones === ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta)
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function moverAcecho(estado: EstadoAcecho, accion: AccionAcecho): PasoAcecho {
  const nada: PasoAcecho = { estado, eventos: [] };
  if (estado.resultado !== 'enCurso') return nada;
  switch (accion.tipo) {
    case 'mover':
      if (!puedeMoverse(estado, accion.a)) return nada;
      return gastar({ ...estado, puesto: accion.a }, [{ tipo: 'movido', a: accion.a }]);
    case 'tela':
      return puedeTela(estado) ? tocarTela(estado) : nada;
    case 'golpear': {
      if (!puedeGolpear(estado)) return nada;
      const tubo = tuboEn(estado);
      const { zona } = estado.datos.tubos[tubo]!;
      return gastar(atraer({ ...estado, mudo: tubo }, zona), [{ tipo: 'ruido', zona, tubo }]);
    }
    case 'diapason': {
      if (!puedeUsarEnAcecho(estado, 'diapason')) return nada;
      const { zona } = accion;
      return gastar(atraer(gastarUtil(estado, 'diapason'), zona), [
        { tipo: 'ruido', zona, tubo: null },
      ]);
    }
    case 'fuelle':
      if (!puedeUsarEnAcecho(estado, 'fuelle')) return nada;
      return gastar({ ...gastarUtil(estado, 'fuelle'), aOscuras: true }, [{ tipo: 'aOscuras' }]);
    case 'esperar':
      return mirar(estado, []);
  }
}

function atraer(estado: EstadoAcecho, zona: Zona): EstadoAcecho {
  return { ...estado, atraida: { zona, turnos: estado.datos.turnosRuido } };
}

function gastarUtil(estado: EstadoAcecho, herramienta: Herramienta): EstadoAcecho {
  const sitio = estado.herramientas.indexOf(herramienta);
  return { ...estado, herramientas: estado.herramientas.filter((_, i) => i !== sitio) };
}

function gastar(estado: EstadoAcecho, eventos: readonly EventoAcecho[]): PasoAcecho {
  const nuevo = { ...estado, acciones: estado.acciones - 1 };
  return nuevo.acciones > 0 ? { estado: nuevo, eventos } : mirar(nuevo, eventos);
}

function tocarTela(estado: EstadoAcecho): PasoAcecho {
  const llevada = telaEnMano(estado);
  const cual = llevada < 0 ? telaEn(estado, estado.puesto) : llevada;
  const sitio: SitioTela = llevada < 0 ? 'mano' : 'nido';
  const nuevo = ponerTela(estado, cual, sitio);
  if (sitio === 'mano') return gastar(nuevo, [{ tipo: 'recogida', tela: cual }]);

  const eventos: EventoAcecho[] = [{ tipo: 'devuelta', tela: cual }];
  if (nuevo.telas.every((en) => en === 'nido')) {
    return {
      estado: { ...nuevo, resultado: 'victoria' },
      eventos: [...eventos, { tipo: 'victoria' }],
    };
  }
  if (!nerviosa(estado) && nerviosa(nuevo)) {
    eventos.push({ tipo: 'nerviosa' });
    return gastar({ ...nuevo, paso: 0 }, eventos);
  }
  return gastar(nuevo, eventos);
}

function ponerTela(estado: EstadoAcecho, cual: number, sitio: SitioTela): EstadoAcecho {
  return { ...estado, telas: estado.telas.map((en, i) => (i === cual ? sitio : en)) };
}

/** Termina el turno: la Guardiana mira a otro lado y, si lo ve, lo espanta. */
function mirar(estado: EstadoAcecho, previos: readonly EventoAcecho[]): PasoAcecho {
  const mirada = miradaSiguiente(estado);
  const eventos: EventoAcecho[] = [...previos, { tipo: 'mira', zona: mirada }];
  const turnos = estado.atraida ? estado.atraida.turnos - (estado.aOscuras ? 0 : 1) : 0;
  let nuevo: EstadoAcecho = {
    ...estado,
    turno: estado.turno + 1,
    acciones: ACCIONES_POR_TURNO,
    mirada,
    paso: estado.atraida || estado.aOscuras ? estado.paso : estado.paso + 1,
    atraida: estado.atraida && turnos > 0 ? { ...estado.atraida, turnos } : null,
    aOscuras: false,
  };
  if (mirada && !escondido(nuevo) && nuevo.datos.zonas[mirada].includes(nuevo.puesto)) {
    const llevada = telaEnMano(nuevo);
    const tela = llevada < 0 ? null : llevada;
    const a = columnaCercana(nuevo);
    eventos.push({ tipo: 'visto', a, tela });
    nuevo = { ...(tela === null ? nuevo : ponerTela(nuevo, tela, 'suelo')), puesto: a };
    if (nuevo.golpeParado) {
      eventos.push({ tipo: 'golpeParado' });
      nuevo = { ...nuevo, golpeParado: false };
    } else {
      nuevo = { ...nuevo, temple: nuevo.temple - 1 };
      eventos.push({ tipo: 'templePerdido' });
      if (nuevo.temple === 0) {
        eventos.push({ tipo: 'derrota' });
        return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
      }
    }
  }
  return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };
}

function columnaCercana({ datos, puesto }: EstadoAcecho): number {
  return datos.columnas.reduce((mejor, columna) =>
    Math.abs(columna - puesto) < Math.abs(mejor - puesto) ? columna : mejor,
  );
}

/** Lo que se puede hacer ahora sin gastar herramientas. */
export function accionesAcecho(estado: EstadoAcecho): readonly AccionAcecho[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    ...(puedeTela(estado) ? [{ tipo: 'tela' } as const] : []),
    ...[estado.puesto - 1, estado.puesto + 1]
      .filter((a) => puedeMoverse(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    ...(puedeGolpear(estado) ? [{ tipo: 'golpear' } as const] : []),
    { tipo: 'esperar' },
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin que lo vea. */
export function planAcecho(estado: EstadoAcecho): readonly AccionAcecho[] | null {
  const busqueda: Busqueda<EstadoAcecho, AccionAcecho> = {
    acciones: accionesAcecho,
    aplicar: (e, accion) => moverAcecho(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [
        e.paso % barrido(e).length,
        e.acciones,
        e.puesto,
        e.telas,
        e.atraida?.zona,
        e.atraida?.turnos,
        e.mudo,
        e.aOscuras,
        e.golpeParado,
      ].join('|'),
  };
  const sinSerVisto = (antes: EstadoAcecho, despues: EstadoAcecho): boolean =>
    despues.temple >= antes.temple && despues.golpeParado === antes.golpeParado;
  return camino(estado, { ...busqueda, vale: sinSerVisto }) ?? camino(estado, busqueda);
}
