import type { IdCompanero } from '../datos/companeros';
import type { DatosTrompeton, Punto } from '../datos/criaturas';
import type { Habilidad } from '../datos/habilidades';
import { HERRAMIENTAS, type Herramienta } from '../datos/herramientas';
import { camino, type Busqueda } from './busqueda';
import {
  alcance,
  cansar,
  gastarUno,
  type Plantada,
  plantar,
  type Preparacion,
  puedeQuieto,
} from './preparacion';
import { avanzar, girada, mismo, rebotar, type Direccion, type Giro } from './rayo';

/**
 * Combate 6: Trompetón salta de tarima en tarima y, al terminar el turno, grita en línea recta. El grito
 * rebota en las planchas, que están siempre en diagonal. Hay que girarlas para que dé la vuelta y le
 * llegue a él. Cada plancha que toca el grito gira del golpe. Los gritos que se escapan rompen los
 * cristales de la vidriera; cuando no quedan, le caen encima al afinador.
 */
export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export interface EstadoRebote {
  readonly datos: DatosTrompeton;
  readonly turno: number;
  readonly acciones: number;
  readonly sitio: Punto;
  readonly giros: readonly Giro[];
  /** Por qué tarima va. */
  readonly compas: number;
  /** Gritos suyos que ha oído ya. */
  readonly oidos: number;
  /** Cristales enteros en la vidriera. */
  readonly cristales: number;
  /** El diapasón o una chispa lo dejan sin gritar este turno. */
  readonly callado: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly habilidades: readonly Habilidad[];
  readonly companeros: readonly IdCompanero[];
  /** Carcoma, plantada en una casilla: el grito no pasa de ella. */
  readonly plantada: Plantada<Punto> | null;
  readonly aSalvo: boolean;
  /** Se quedó quieto el turno pasado: dos seguidos no aguanta. */
  readonly posado: boolean;
  readonly chispa: boolean;
  /** Aún puede encajar un golpe sin perder temple. */
  readonly aguante: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionRebote =
  | { readonly tipo: 'mover'; readonly a: Punto }
  | { readonly tipo: 'girar'; readonly plancha: number }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  | { readonly tipo: 'chispa' }
  | { readonly tipo: 'plantar' }
  /** Zancuda lo lleva a cualquier casilla libre. */
  | { readonly tipo: 'llevar'; readonly a: Punto }
  /** La Guardiana, de un aletazo, o las polillas, empujando a la vez, giran una plancha lejana. */
  | {
      readonly tipo: 'enviar';
      readonly quien: 'guardiana' | 'polillas';
      readonly plancha: number;
    }
  | { readonly tipo: 'esperar' };

export type Alcanza = 'fuera' | 'trompeton' | 'afinador' | 'carcoma';

export interface Grito {
  /** Casillas por las que pasa, sin contar la suya. */
  readonly camino: readonly Punto[];
  readonly planchas: readonly number[];
  readonly alcanza: Alcanza;
  readonly rumbo: Direccion;
}

export type EventoRebote =
  | { readonly tipo: 'movido'; readonly a: Punto }
  | { readonly tipo: 'girada'; readonly planchas: readonly number[] }
  | { readonly tipo: 'callado' }
  | { readonly tipo: 'plantada'; readonly en: Punto }
  | { readonly tipo: 'seLevanta' }
  | { readonly tipo: 'llevado'; readonly a: Punto }
  | { readonly tipo: 'quieto' }
  | { readonly tipo: 'grita'; readonly grito: Grito }
  /** Se oye a sí mismo. */
  | { readonly tipo: 'oido'; readonly cuantos: number }
  | { readonly tipo: 'empujado'; readonly a: Punto }
  | { readonly tipo: 'cristalRoto'; readonly quedan: number }
  | { readonly tipo: 'aguantado' }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'salta'; readonly a: Punto }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoRebote {
  readonly estado: EstadoRebote;
  readonly eventos: readonly EventoRebote[];
}

export function iniciarRebote(
  datos: DatosTrompeton,
  {
    herramientas = [],
    companeros = [],
    habilidades = [],
    templeExtra = 0,
    impulso = false,
  }: Preparacion = {},
): EstadoRebote {
  return {
    datos,
    turno: 0,
    acciones: ACCIONES_POR_TURNO + (impulso ? 1 : 0),
    sitio: datos.salida,
    giros: datos.planchas.map(({ giro }) => giro),
    compas: 0,
    oidos: 0,
    cristales: datos.cristales,
    callado: false,
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    habilidades,
    companeros,
    plantada: null,
    aSalvo: false,
    posado: false,
    chispa: habilidades.includes('chispa'),
    aguante: habilidades.includes('aguante'),
    resultado: 'enCurso',
  };
}

export const tarima = (
  { datos, compas }: EstadoRebote,
  dentroDe = 0,
): DatosTrompeton['ronda'][number] => datos.ronda[(compas + dentroDe) % datos.ronda.length]!;

const dentro = ({ columnas, filas }: DatosTrompeton, [x, y]: Punto): boolean =>
  x >= 0 && y >= 0 && x < columnas && y < filas;

const planchaEn = ({ planchas }: DatosTrompeton, en: Punto): number =>
  planchas.findIndex((plancha) => mismo(plancha.en, en));

/** Ni planchas ni tarimas: por ahí se puede andar. */
export const esSuelo = (datos: DatosTrompeton, en: Punto): boolean =>
  dentro(datos, en) &&
  planchaEn(datos, en) < 0 &&
  !datos.ronda.some((sitio) => mismo(sitio.en, en));

const libre = ({ datos, plantada }: EstadoRebote, en: Punto): boolean =>
  esSuelo(datos, en) && !(plantada && mismo(plantada.sitio, en));

/** Por dónde irá el grito de la tarima que se diga si nada cambia. */
export function gritoDesde(estado: EstadoRebote, dentroDe = 0): Grito {
  const { datos, giros, sitio, plantada } = estado;
  const { en, hacia } = tarima(estado, dentroDe);
  const camino: Punto[] = [];
  const planchas: number[] = [];
  let rumbo = hacia;
  let aqui = en;
  // Como mucho pasa dos veces por cada casilla: una plancha tiene dos caras.
  for (let i = 0; i < datos.columnas * datos.filas * 4; i++) {
    aqui = avanzar(aqui, rumbo);
    if (!dentro(datos, aqui)) return { camino, planchas, alcanza: 'fuera', rumbo };
    camino.push(aqui);
    if (mismo(aqui, en)) return { camino, planchas, alcanza: 'trompeton', rumbo };
    // Si Carcoma está delante de él, el grito se queda en ella.
    if (plantada && mismo(plantada.sitio, aqui)) {
      return { camino, planchas, alcanza: 'carcoma', rumbo };
    }
    if (mismo(aqui, sitio)) return { camino, planchas, alcanza: 'afinador', rumbo };
    const plancha = planchaEn(datos, aqui);
    if (plancha < 0) continue;
    // Las que ya ha tocado están girando: el grito las encuentra como estaban.
    planchas.push(plancha);
    rumbo = rebotar(rumbo, giros[plancha]!);
  }
  return { camino, planchas, alcanza: 'fuera', rumbo };
}

export function puedeIr(estado: EstadoRebote, a: Punto): boolean {
  if (estado.resultado !== 'enCurso' || !libre(estado, a) || mismo(a, estado.sitio)) return false;
  const [dx, dy] = [a[0] - estado.sitio[0], a[1] - estado.sitio[1]];
  if (dx !== 0 && dy !== 0) return false;
  const lejos = Math.abs(dx + dy);
  if (lejos === 1) return true;
  // De una zancada pasa por encima de lo que haya en medio.
  return lejos <= alcance(estado.habilidades);
}

const alLado = (a: Punto, b: Punto): boolean =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1;

export function puedeGirar(estado: EstadoRebote, plancha: number): boolean {
  const cual = estado.datos.planchas[plancha];
  return estado.resultado === 'enCurso' && !!cual && alLado(cual.en, estado.sitio);
}

const cercanas = (estado: EstadoRebote): readonly number[] =>
  estado.datos.planchas.flatMap((_, i) => (puedeGirar(estado, i) ? [i] : []));

export function puedeUsarEnRebote(estado: EstadoRebote, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones >= ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta) &&
    (herramienta === 'diapason' ? !estado.callado : cercanas(estado).length > 0)
  );
}

export function puedeChispaEnRebote(estado: EstadoRebote): boolean {
  return estado.resultado === 'enCurso' && estado.chispa && !estado.callado;
}

export function puedeLlamarEnRebote(estado: EstadoRebote, quien: IdCompanero): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.companeros.includes(quien) &&
    !(quien === 'carcoma' && estado.plantada)
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function moverRebote(estado: EstadoRebote, accion: AccionRebote): PasoRebote {
  const nada: PasoRebote = { estado, eventos: [] };
  if (estado.resultado !== 'enCurso') return nada;
  switch (accion.tipo) {
    case 'mover':
      if (!puedeIr(estado, accion.a)) return nada;
      return gastar({ ...estado, sitio: accion.a }, [{ tipo: 'movido', a: accion.a }]);
    case 'girar':
      if (!puedeGirar(estado, accion.plancha)) return nada;
      return gastar(...girar(estado, [accion.plancha]));
    case 'usar': {
      const { herramienta } = accion;
      if (!puedeUsarEnRebote(estado, herramienta)) return nada;
      const gastada = { ...estado, herramientas: gastarUno(estado.herramientas, herramienta) };
      return herramienta === 'diapason'
        ? gastar({ ...gastada, callado: true }, [{ tipo: 'callado' }])
        : gastar(...girar(gastada, cercanas(estado)));
    }
    case 'chispa':
      if (!puedeChispaEnRebote(estado)) return nada;
      return gastar({ ...estado, chispa: false, callado: true }, [{ tipo: 'callado' }]);
    case 'plantar': {
      if (!puedeLlamarEnRebote(estado, 'carcoma')) return nada;
      // Se sienta con él: mientras dure, el grito no los mueve a ninguno de los dos.
      return gastar({ ...despedir(estado, 'carcoma'), plantada: plantar(estado.sitio) }, [
        { tipo: 'plantada', en: estado.sitio },
      ]);
    }
    case 'llevar':
      if (!puedeLlamarEnRebote(estado, 'zancuda')) return nada;
      if (!libre(estado, accion.a) || mismo(accion.a, estado.sitio)) return nada;
      return gastar({ ...despedir(estado, 'zancuda'), sitio: accion.a, aSalvo: true }, [
        { tipo: 'llevado', a: accion.a },
      ]);
    case 'enviar':
      if (!puedeLlamarEnRebote(estado, accion.quien)) return nada;
      if (!estado.datos.planchas[accion.plancha]) return nada;
      return gastar(...girar(despedir(estado, accion.quien), [accion.plancha]));
    case 'esperar': {
      const quieto = puedeQuieto(estado);
      return quieto
        ? terminar({ ...estado, aSalvo: true }, [{ tipo: 'quieto' }])
        : terminar(estado, []);
    }
  }
}

const despedir = (estado: EstadoRebote, quien: IdCompanero): EstadoRebote => ({
  ...estado,
  companeros: gastarUno(estado.companeros, quien),
});

const conGiros = (estado: EstadoRebote, planchas: readonly number[]): EstadoRebote => ({
  ...estado,
  giros: estado.giros.map((giro, i) => (planchas.includes(i) ? girada(giro) : giro)),
});

const girar = (
  estado: EstadoRebote,
  planchas: readonly number[],
): [EstadoRebote, readonly EventoRebote[]] => [
  conGiros(estado, planchas),
  [{ tipo: 'girada', planchas }],
];

function gastar(estado: EstadoRebote, eventos: readonly EventoRebote[]): PasoRebote {
  const nuevo = { ...estado, acciones: estado.acciones - 1 };
  return nuevo.acciones > 0 ? { estado: nuevo, eventos } : terminar(nuevo, eventos);
}

/** Termina el turno: grita desde su tarima y salta a la siguiente. */
function terminar(estado: EstadoRebote, previos: readonly EventoRebote[]): PasoRebote {
  const { datos } = estado;
  const eventos: EventoRebote[] = [...previos];
  let nuevo: EstadoRebote = {
    ...estado,
    turno: estado.turno + 1,
    acciones: ACCIONES_POR_TURNO,
    callado: false,
    aSalvo: false,
    posado: previos.some(({ tipo }) => tipo === 'quieto'),
    plantada: cansar(estado.plantada),
  };
  const fin: EventoRebote[] = [{ tipo: 'turnoTerminado' }];
  if (estado.plantada && !nuevo.plantada) fin.unshift({ tipo: 'seLevanta' });

  if (!estado.callado) {
    const grito = gritoDesde(estado);
    eventos.push({ tipo: 'grita', grito });
    if (grito.planchas.length) {
      // Una plancha tocada por las dos caras da media vuelta y se queda igual.
      const veces = (cual: number): number => grito.planchas.filter((p) => p === cual).length;
      const movidas = [...new Set(grito.planchas)].filter((cual) => veces(cual) % 2 === 1);
      nuevo = conGiros(nuevo, movidas);
      if (movidas.length) eventos.push({ tipo: 'girada', planchas: movidas });
    }
    if (grito.alcanza === 'trompeton') {
      nuevo = { ...nuevo, oidos: nuevo.oidos + 1 };
      eventos.push({ tipo: 'oido', cuantos: nuevo.oidos });
      if (nuevo.oidos >= datos.golpes) {
        eventos.push({ tipo: 'victoria' });
        return { estado: { ...nuevo, resultado: 'victoria' }, eventos };
      }
    } else if (grito.alcanza === 'afinador' && !estado.aSalvo) {
      const a = avanzar(estado.sitio, grito.rumbo);
      if (libre(nuevo, a)) {
        nuevo = { ...nuevo, sitio: a };
        eventos.push({ tipo: 'empujado', a });
      }
      nuevo = golpear(nuevo, eventos);
    } else if (grito.alcanza === 'fuera') {
      if (nuevo.cristales > 0) {
        nuevo = { ...nuevo, cristales: nuevo.cristales - 1 };
        eventos.push({ tipo: 'cristalRoto', quedan: nuevo.cristales });
      } else if (!estado.aSalvo) {
        nuevo = golpear(nuevo, eventos);
      }
    }
    if (nuevo.temple === 0) {
      eventos.push({ tipo: 'derrota' });
      return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
    }
  }
  nuevo = { ...nuevo, compas: (estado.compas + 1) % datos.ronda.length };
  eventos.push({ tipo: 'salta', a: tarima(nuevo).en });
  return { estado: nuevo, eventos: [...eventos, ...fin] };
}

/** Con aguante, el primer golpe del combate no cuenta. */
function golpear(estado: EstadoRebote, eventos: EventoRebote[]): EstadoRebote {
  eventos.push({ tipo: estado.aguante ? 'aguantado' : 'templePerdido' });
  return estado.aguante ? { ...estado, aguante: false } : { ...estado, temple: estado.temple - 1 };
}

const SALTOS: readonly Punto[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [2, 0],
  [-2, 0],
  [0, 2],
  [0, -2],
];

/** Lo que se puede hacer ahora sin gastar nada de lo que solo se usa una vez. */
export function accionesRebote(estado: EstadoRebote): readonly AccionRebote[] {
  if (estado.resultado !== 'enCurso') return [];
  const [x, y] = estado.sitio;
  return [
    ...cercanas(estado).map((plancha) => ({ tipo: 'girar', plancha }) as const),
    ...SALTOS.map(([dx, dy]): Punto => [x + dx, y + dy])
      .filter((a) => puedeIr(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    { tipo: 'esperar' },
  ];
}

/** Casillas a las que lo puede llevar Zancuda. */
export function casillasLibres(estado: EstadoRebote): readonly Punto[] {
  const { columnas, filas } = estado.datos;
  return Array.from({ length: columnas * filas }, (_, i): Punto => [
    i % columnas,
    Math.floor(i / columnas),
  ]).filter((en) => libre(estado, en) && !mismo(en, estado.sitio));
}

/** Lo que se puede hacer una sola vez: herramientas, chispa y compañeros. */
export function recursosRebote(estado: EstadoRebote): readonly AccionRebote[] {
  const puede = (quien: IdCompanero): boolean => puedeLlamarEnRebote(estado, quien);
  return [
    ...HERRAMIENTAS.filter((herramienta) => puedeUsarEnRebote(estado, herramienta)).map(
      (herramienta) => ({ tipo: 'usar', herramienta }) as const,
    ),
    ...(puedeChispaEnRebote(estado) ? [{ tipo: 'chispa' } as const] : []),
    ...(puede('carcoma') ? [{ tipo: 'plantar' } as const] : []),
    ...(puede('zancuda')
      ? casillasLibres(estado).map((a) => ({ tipo: 'llevar', a }) as const)
      : []),
    ...(['guardiana', 'polillas'] as const).flatMap((quien) =>
      puede(quien)
        ? estado.datos.planchas.map((_, plancha) => ({ tipo: 'enviar', quien, plancha }) as const)
        : [],
    ),
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin perder temple. */
export function planRebote(
  estado: EstadoRebote,
  acciones = accionesRebote,
): readonly AccionRebote[] | null {
  const busqueda: Busqueda<EstadoRebote, AccionRebote> = {
    acciones,
    aplicar: (e, accion) => moverRebote(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [
        e.acciones,
        e.sitio,
        e.giros.map((giro) => (giro === 'sube' ? 1 : 0)).join(''),
        e.compas,
        e.oidos,
        e.cristales,
        e.callado,
        e.aSalvo,
        e.posado,
        e.chispa,
        e.plantada?.sitio,
        e.plantada?.turnos,
        e.companeros,
        e.herramientas,
      ].join('|'),
  };
  const sinGolpes = (antes: EstadoRebote, despues: EstadoRebote): boolean =>
    despues.temple >= antes.temple && !(antes.aguante && !despues.aguante);
  return camino(estado, { ...busqueda, vale: sinGolpes }) ?? camino(estado, busqueda);
}
