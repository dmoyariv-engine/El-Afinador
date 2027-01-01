import type { Gesto } from './gestos';

export type IdCriatura = 'carcoma' | 'zancuda' | 'guardiana' | 'polillas' | 'bostezo' | 'trompeton';

/** Combate 1, de memoria: gestos que Carcoma repite en bucle, uno por turno. */
export const PATRON_CARCOMA: readonly Gesto[] = [
  'inflarse',
  'aflojarse',
  'chirriar',
  'embestir',
];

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
  /** Barrido desde que solo le falta una tela: casi no aparta la vista de él. */
  readonly barridoNervioso: readonly Zona[];
  /** Turnos que se queda mirando hacia un ruido. */
  readonly turnosRuido: number;
}

export const GUARDIANA: DatosGuardiana = {
  puestos: 7,
  nido: 3,
  salida: 1,
  columnas: [1, 5],
  telas: [0, 6],
  zonas: { izquierda: [0, 1, 2], centro: [2, 3, 4], derecha: [4, 5, 6] },
  tubos: [
    { puesto: 1, zona: 'derecha' },
    { puesto: 5, zona: 'izquierda' },
  ],
  barrido: ['centro', 'izquierda', 'centro', 'derecha'],
  barridoNervioso: ['centro', 'centro', 'derecha', 'centro', 'centro', 'izquierda'],
  turnosRuido: 2,
};

export type Punto = readonly [columna: number, fila: number];

/** Combate 4, de luz. */
export interface DatosPolillas {
  readonly columnas: number;
  readonly filas: number;
  /** Columna en la que empieza el afinador. */
  readonly salida: number;
  /** Lámparas que cuelgan: como mucho una por columna, con su cadena hasta el suelo. */
  readonly lamparas: readonly Punto[];
  /** Cuál de ellas es el farol grande. */
  readonly farol: number;
  readonly encendidas: readonly number[];
  readonly cueros: readonly Punto[];
  readonly nubes: readonly Punto[];
}

export const POLILLAS: DatosPolillas = {
  columnas: 7,
  filas: 3,
  salida: 3,
  lamparas: [
    [3, 0],
    [5, 0],
    [0, 2],
    [6, 1],
    [1, 0],
  ],
  farol: 0,
  encendidas: [1],
  cueros: [
    [2, 0],
    [4, 1],
    [1, 2],
  ],
  nubes: [
    [2, 1],
    [0, 0],
    [5, 1],
  ],
};

export type AlientoBostezo = 'inspira' | 'espira';

/** Combate 5, de respiración. */
export interface DatosBostezo {
  /** Bocanadas que caben en cada pulmón. */
  readonly lleno: number;
  /** Compuerta junto a la que empieza el afinador. */
  readonly salida: number;
  readonly pulmones: readonly number[];
  readonly abiertas: readonly boolean[];
  /** Cómo respira, en bucle. */
  readonly respiracion: readonly AlientoBostezo[];
}

export const BOSTEZO: DatosBostezo = {
  lleno: 2,
  salida: 1,
  pulmones: [0, 0, 1],
  abiertas: [true, false, true],
  respiracion: ['inspira', 'inspira', 'espira', 'espira'],
};

/** Combate 6, de rebote. */
export interface DatosTrompeton {
  readonly columnas: number;
  readonly filas: number;
  readonly salida: Punto;
  /** Planchas clavadas en su casilla, y cómo están al empezar. */
  readonly planchas: readonly { readonly en: Punto; readonly giro: 'sube' | 'baja' }[];
  /** Tarimas a las que va saltando, en bucle, y hacia dónde grita en cada una. */
  readonly ronda: readonly {
    readonly en: Punto;
    readonly hacia: 'arriba' | 'derecha' | 'abajo' | 'izquierda';
  }[];
  /** Veces que tiene que oírse para callar. */
  readonly golpes: number;
  /** Gritos que aguanta la vidriera. */
  readonly cristales: number;
}

export const TROMPETON: DatosTrompeton = {
  columnas: 6,
  filas: 4,
  salida: [4, 2],
  planchas: [
    { en: [0, 3], giro: 'sube' },
    { en: [3, 3], giro: 'baja' },
    { en: [3, 0], giro: 'sube' },
    { en: [1, 0], giro: 'sube' },
    { en: [1, 3], giro: 'baja' },
    { en: [0, 2], giro: 'baja' },
  ],
  ronda: [
    { en: [3, 2], hacia: 'abajo' },
    { en: [2, 3], hacia: 'izquierda' },
    { en: [2, 0], hacia: 'derecha' },
    { en: [1, 2], hacia: 'arriba' },
  ],
  golpes: 3,
  cristales: 6,
};
