import { camino } from './busqueda';

/**
 * Adarve de la muralla. Por las trompetas sale a bocanadas el aire del barrio, y en cada paso soplan unas
 * u otras. A quien pillan lo devuelven al último refugio. Una sordina tapa una trompeta, pero su aire sale
 * por la siguiente. Con aguante se encaja una bocanada en cada tramo, y Carcoma tapa otra trompeta. Si
 * Bostezo es el pulmón del órgano, desde una garita se le puede pedir que contenga la respiración.
 */
export interface DatosViento {
  readonly sitios: number;
  /** Garitas: allí no sopla. La primera es la salida y la última, la llegada. */
  readonly refugios: readonly number[];
  /** Trompetas: en qué pasos de cada vuelta soplan. */
  readonly soplos: Readonly<Record<number, readonly boolean[]>>;
  readonly vuelta: number;
  /** Trompeta donde está puesta la sordina al llegar. */
  readonly sordina: number;
}

const ritmo = (dibujo: string): readonly boolean[] => [...dibujo].map((c) => c === 'x');

export const ADARVE: DatosViento = {
  sitios: 9,
  refugios: [0, 4, 8],
  soplos: {
    1: ritmo('..xx'),
    2: ritmo('...x'),
    3: ritmo('xxxx'),
    5: ritmo('x.x.'),
    6: ritmo('...x'),
    7: ritmo('xxxx'),
  },
  vuelta: 4,
  sordina: 1,
};

export interface AyudasViento {
  readonly aguante: boolean;
  readonly carcoma: boolean;
  readonly bostezo: boolean;
}

export const SIN_AYUDAS_DE_VIENTO: AyudasViento = {
  aguante: false,
  carcoma: false,
  bostezo: false,
};
/** Pasos que Bostezo aguanta sin respirar. */
const CONTIENE = 2;

export interface EstadoViento {
  readonly ayudas: AyudasViento;
  readonly sitio: number;
  /** Último refugio que ha pisado: ahí vuelve si sale volando. */
  readonly refugio: number;
  readonly compas: number;
  /** Trompeta tapada con la sordina, o null si la lleva en la mano. */
  readonly sordina: number | null;
  /** Trompeta que tapa Carcoma. */
  readonly carcoma: number | null;
  /** Aún puede encajar una bocanada en este tramo. */
  readonly aire: boolean;
  /** Pasos que le quedan a Bostezo sin respirar. */
  readonly calma: number;
}

export type AccionViento =
  | { readonly tipo: 'andar'; readonly a: number }
  | { readonly tipo: 'esperar' }
  /** Tapa o destapa la trompeta de al lado. */
  | { readonly tipo: 'sordina'; readonly en: number }
  | { readonly tipo: 'carcoma'; readonly en: number | null }
  /** Toca el diapasón, y Bostezo contiene la respiración. No gasta un paso. */
  | { readonly tipo: 'diapason' };

export interface PasoViento {
  readonly estado: EstadoViento;
  readonly efecto: 'nada' | 'pasa' | 'aguanta' | 'vuela' | 'calla';
  /** Trompetas que han soplado en este paso. */
  readonly soplan: readonly number[];
}

export const iniciarViento = (ayudas: AyudasViento = SIN_AYUDAS_DE_VIENTO): EstadoViento => ({
  ayudas,
  sitio: 0,
  refugio: 0,
  compas: 0,
  sordina: ADARVE.sordina,
  carcoma: null,
  aire: ayudas.aguante,
  calma: 0,
});

export const alOtroLado = ({ sitio }: EstadoViento): boolean => sitio === ADARVE.sitios - 1;

const TROMPETAS = Object.keys(ADARVE.soplos).map(Number);

/** Las que soplarán dentro de unos pasos. El aire de una tapada empuja a la de su derecha. */
export function soplan(estado: EstadoViento, dentroDe = 0): readonly number[] {
  const { sordina, carcoma, calma } = estado;
  if (dentroDe < calma) return [];
  const compas = estado.compas + dentroDe - calma;
  const tapada = (i: number): boolean => i === sordina || i === carcoma;
  const llega = (i: number): boolean =>
    i in ADARVE.soplos &&
    (ADARVE.soplos[i]![compas % ADARVE.vuelta]! || (tapada(i - 1) && llega(i - 1)));
  return TROMPETAS.filter((i) => !tapada(i) && llega(i));
}

const junto = (a: number, b: number): boolean => Math.abs(a - b) === 1;

/** Un paso es un golpe de aire: primero se hace la acción y después soplan las trompetas. */
export function moverViento(estado: EstadoViento, accion: AccionViento): PasoViento {
  const nada: PasoViento = { estado, efecto: 'nada', soplan: [] };
  if (alOtroLado(estado)) return nada;
  let nuevo = estado;
  switch (accion.tipo) {
    case 'andar':
      if (!junto(accion.a, estado.sitio) || accion.a < 0 || accion.a >= ADARVE.sitios) return nada;
      nuevo = { ...estado, sitio: accion.a };
      break;
    case 'sordina':
      if (!junto(accion.en, estado.sitio) || !(accion.en in ADARVE.soplos)) return nada;
      if (accion.en === estado.carcoma) return nada;
      if (estado.sordina !== null && estado.sordina !== accion.en) return nada;
      nuevo = { ...estado, sordina: estado.sordina === null ? accion.en : null };
      break;
    case 'carcoma':
      if (!estado.ayudas.carcoma || accion.en === estado.carcoma) return nada;
      if (accion.en !== null && !(accion.en in ADARVE.soplos)) return nada;
      if (accion.en !== null && accion.en === estado.sordina) return nada;
      nuevo = { ...estado, carcoma: accion.en };
      break;
    case 'diapason':
      if (!estado.ayudas.bostezo || estado.calma || !ADARVE.refugios.includes(estado.sitio)) {
        return nada;
      }
      return { estado: { ...estado, calma: CONTIENE }, efecto: 'calla', soplan: [] };
    case 'esperar':
      break;
  }
  const ahora = soplan(nuevo);
  const guarecido = ADARVE.refugios.includes(nuevo.sitio);
  const despues: EstadoViento = {
    ...nuevo,
    refugio: guarecido ? nuevo.sitio : estado.refugio,
    compas: (estado.compas + (estado.calma ? 0 : 1)) % ADARVE.vuelta,
    calma: Math.max(0, estado.calma - 1),
    aire: guarecido ? estado.ayudas.aguante : nuevo.aire,
  };
  if (!ahora.includes(nuevo.sitio)) return { estado: despues, efecto: 'pasa', soplan: ahora };
  if (nuevo.aire) return { estado: { ...despues, aire: false }, efecto: 'aguanta', soplan: ahora };
  return {
    // La sordina va atada a un cordel: si él sale volando, vuelve con él.
    estado: { ...despues, sitio: estado.refugio, sordina: null, aire: estado.ayudas.aguante },
    efecto: 'vuela',
    soplan: ahora,
  };
}

export function accionesViento(estado: EstadoViento): readonly AccionViento[] {
  const lados = [estado.sitio + 1, estado.sitio - 1];
  return [
    ...lados.map((a) => ({ tipo: 'andar', a }) as const),
    ...lados.map((en) => ({ tipo: 'sordina', en }) as const),
    { tipo: 'esperar' } as const,
    { tipo: 'diapason' } as const,
    ...(estado.ayudas.carcoma
      ? [...TROMPETAS, null].map((en) => ({ tipo: 'carcoma', en }) as const)
      : []),
  ].filter((accion) => moverViento(estado, accion).efecto !== 'nada');
}

/** Cómo cruzar, y si se puede, sin salir volando ni una vez. */
export function planViento(estado: EstadoViento): readonly AccionViento[] | null {
  const buscar = (vale: (paso: PasoViento) => boolean): readonly AccionViento[] | null =>
    camino(estado, {
      acciones: (e) => accionesViento(e).filter((accion) => vale(moverViento(e, accion))),
      aplicar: (e, accion) => moverViento(e, accion).estado,
      resuelto: alOtroLado,
      clave: ({ sitio, refugio, compas, sordina, carcoma, aire, calma }) =>
        [sitio, refugio, compas, sordina, carcoma, aire, calma].join(),
    });
  return buscar(({ efecto }) => efecto !== 'vuela') ?? buscar(() => true);
}
