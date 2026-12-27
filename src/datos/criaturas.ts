import type { Gesto } from './gestos';

export type IdCriatura = 'carcoma' | 'zancuda' | 'guardiana';

/** Combate 1, de memoria: gestos que Carcoma repite en bucle, uno por turno. */
export const PATRON_CARCOMA: readonly Gesto[] = ['inflarse', 'aflojarse', 'chirriar'];

/** Combate 2, de posición. */
export interface DatosZancuda {
  readonly tablas: number;
  /** Tabla en la que empieza el afinador. */
  readonly salida: number;
  /** Tablas que va pisando cada pata, en bucle. Todas tienen el mismo largo. */
  readonly danza: readonly (readonly number[])[];
}

export const ZANCUDA: DatosZancuda = {
  tablas: 7,
  salida: 3,
  danza: [
    [0, 1, 1, 0],
    [1, 3, 2, 2],
    [2, 4, 3, 3],
    [4, 6, 5, 6],
  ],
};

export const ZONAS = ['izquierda', 'centro', 'derecha'] as const;
export type Zona = (typeof ZONAS)[number];

/** Combate 3, de sigilo. */
export interface DatosGuardiana {
  readonly puestos: number;
  readonly nido: number;
  /** Puesto en el que empieza el afinador. */
  readonly salida: number;
  /** Puestos en los que no se le ve. */
  readonly columnas: readonly number[];
  /** Dónde está cada trozo de tela. */
  readonly telas: readonly number[];
  /** Puestos que alumbra la mirada en cada zona. */
  readonly zonas: { readonly [Z in Zona]: readonly number[] };
  /** Golpear un tubo en un puesto hace ruido en otra zona. */
  readonly tubos: readonly { readonly puesto: number; readonly zona: Zona }[];
  readonly barrido: readonly Zona[];
  /** Barrido desde que hay dos telas en el nido: casi no aparta la vista de él. */
  readonly barridoNervioso: readonly Zona[];
  /** Turnos que se queda mirando hacia un ruido. */
  readonly turnosRuido: number;
}

export const GUARDIANA: DatosGuardiana = {
  puestos: 7,
  nido: 3,
  salida: 1,
  columnas: [1, 5],
  telas: [0, 4, 6],
  zonas: { izquierda: [0, 1, 2], centro: [2, 3, 4], derecha: [4, 5, 6] },
  tubos: [
    { puesto: 1, zona: 'derecha' },
    { puesto: 5, zona: 'izquierda' },
  ],
  barrido: ['centro', 'izquierda', 'centro', 'derecha'],
  barridoNervioso: ['centro', 'centro', 'derecha', 'centro', 'centro', 'izquierda'],
  turnosRuido: 2,
};
