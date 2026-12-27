/**
 * La garganta. Los bostezos se contagian: quien ve bostezar bosteza un momento después. El afinador
 * empieza, y cada vecino se fija en el primero que tiene delante. El que duerme es tan grande que uno
 * solo no le basta: los tres hermanos tienen que bostezar a la vez.
 */
export type Mirada = 'arriba' | 'derecha' | 'abajo' | 'izquierda';
const MIRADAS: readonly Mirada[] = ['arriba', 'derecha', 'abajo', 'izquierda'];
const PASO: Record<Mirada, readonly [number, number]> = {
  arriba: [0, -1],
  derecha: [1, 0],
  abajo: [0, 1],
  izquierda: [-1, 0],
};

export const VECINOS = [
  'mediano',
  'mayor',
  'pequeno',
  'curtidora',
  'minero',
  'aguadora',
  'corcho',
  'farolero',
] as const;

export interface Vecino {
  readonly quien: (typeof VECINOS)[number];
  readonly en: readonly [columna: number, fila: number];
}

export interface DatosContagio {
  readonly columnas: number;
  readonly filas: number;
  readonly afinador: readonly [columna: number, fila: number];
  readonly vecinos: readonly Vecino[];
  /** Pilares que no dejan ver. */
  readonly pilares: readonly (readonly [columna: number, fila: number])[];
  /** Los que tienen que bostezar a la vez, por su sitio en `vecinos`. */
  readonly hermanos: readonly number[];
  readonly miradas: readonly Mirada[];
}

export const GARGANTA: DatosContagio = {
  columnas: 6,
  filas: 3,
  afinador: [1, 0],
  vecinos: [
    { quien: 'mediano', en: [5, 1] },
    { quien: 'mayor', en: [5, 2] },
    { quien: 'pequeno', en: [4, 0] },
    { quien: 'curtidora', en: [3, 1] },
    { quien: 'minero', en: [3, 2] },
    { quien: 'aguadora', en: [2, 1] },
    { quien: 'corcho', en: [2, 0] },
    { quien: 'farolero', en: [4, 1] },
  ],
  pilares: [
    [5, 0],
    [0, 1],
  ],
  hermanos: [0, 1, 2],
  miradas: [
    'arriba',
    'abajo',
    'izquierda',
    'derecha',
    'izquierda',
    'abajo',
    'derecha',
    'izquierda',
  ],
};

/** A quién ve: null si a nadie, 'afinador' o el sitio de un vecino. */
export function ve(
  datos: DatosContagio,
  vecino: number,
  mirada: Mirada,
): number | 'afinador' | null {
  const [dx, dy] = PASO[mirada];
  let [x, y] = datos.vecinos[vecino]!.en;
  for (;;) {
    x += dx;
    y += dy;
    if (x < 0 || y < 0 || x >= datos.columnas || y >= datos.filas) return null;
    if (datos.pilares.some(([px, py]) => px === x && py === y)) return null;
    if (datos.afinador[0] === x && datos.afinador[1] === y) return 'afinador';
    const otro = datos.vecinos.findIndex(({ en }) => en[0] === x && en[1] === y);
    if (otro >= 0) return otro;
  }
}

/** Momento en el que bosteza cada uno, o null si no se entera. */
export function bostezos(
  datos: DatosContagio,
  miradas: readonly Mirada[],
): readonly (number | null)[] {
  const vistos = miradas.map((mirada, i) => ve(datos, i, mirada));
  return vistos.map((_, i) => {
    let actual: number | 'afinador' | null = i;
    for (let pasos = 0; pasos <= vistos.length; pasos++) {
      if (actual === 'afinador') return pasos;
      if (actual === null) return null;
      actual = vistos[actual]!;
    }
    return null;
  });
}

export function contagiado(datos: DatosContagio, miradas: readonly Mirada[]): boolean {
  const cuando = bostezos(datos, miradas);
  const suyos = datos.hermanos.map((i) => cuando[i]!);
  return suyos[0] !== null && suyos.every((momento) => momento === suyos[0]);
}

export function girarVecino(miradas: readonly Mirada[], vecino: number): readonly Mirada[] {
  return miradas.map((mirada, i) =>
    i === vecino ? MIRADAS[(MIRADAS.indexOf(mirada) + 1) % MIRADAS.length]! : mirada,
  );
}

/** Cuartos de vuelta que le faltan a uno para mirar hacia otro lado. */
const vueltas = (de: Mirada, a: Mirada): number =>
  (MIRADAS.indexOf(a) - MIRADAS.indexOf(de) + MIRADAS.length) % MIRADAS.length;

/** Todas las formas de colocar las miradas que lo despiertan. */
export function contagios(datos: DatosContagio): readonly (readonly Mirada[])[] {
  let todas: Mirada[][] = [[]];
  for (const _ of datos.vecinos) {
    todas = todas.flatMap((previas) => MIRADAS.map((mirada) => [...previas, mirada]));
  }
  return todas.filter((miradas) => contagiado(datos, miradas));
}

/** Vecinos que hay que girar, un cuarto de vuelta por toque. */
export function planContagio(
  datos: DatosContagio,
  miradas: readonly Mirada[],
): readonly number[] | null {
  const planes = contagios(datos).map((meta) =>
    meta.flatMap((mirada, i) => Array<number>(vueltas(miradas[i]!, mirada)).fill(i)),
  );
  return planes.sort((a, b) => a.length - b.length)[0] ?? null;
}
