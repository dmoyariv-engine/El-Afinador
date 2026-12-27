/**
 * Curtiduría. De una piel llena de agujeros de polilla hay que sacar tres parches. Cada patrón se puede
 * girar, y no puede pisar un agujero ni otro patrón.
 */
export type Casilla = readonly [columna: number, fila: number];

export interface Piel {
  readonly columnas: number;
  readonly filas: number;
  /** Agujeros, como "columna,fila". */
  readonly agujeros: ReadonlySet<string>;
  readonly patrones: readonly (readonly Casilla[])[];
}

/** Dónde está cada patrón: su primera casilla y los cuartos de vuelta que lleva dados. */
export interface Puesto {
  readonly en: Casilla | null;
  readonly giro: number;
}
export type Corte = readonly Puesto[];

/** '#' es un agujero. */
const DIBUJO = ['..#.##.', '##...#.', '#.....#', '#.....#', '#.#...#'];

export const PIEL: Piel = {
  columnas: DIBUJO[0]!.length,
  filas: DIBUJO.length,
  agujeros: new Set(
    DIBUJO.flatMap((fila, y) => [...fila].flatMap((q, x) => (q === '#' ? [`${x},${y}`] : []))),
  ),
  patrones: [
    // prettier-ignore
    [[0, 0], [-1, 0], [1, 0], [1, 1], [0, -1]],
    // prettier-ignore
    [[0, 0], [0, -1], [0, -2], [0, 1], [1, 1]],
    // prettier-ignore
    [[0, 0], [-1, 0], [0, 1], [1, 1]],
  ],
};

export const CORTE_INICIAL: Corte = PIEL.patrones.map(() => ({ en: null, giro: 0 }));

/** Casillas de un patrón, desde la primera, con sus vueltas dadas. */
export function forma(patron: number, giro: number, piel = PIEL): readonly Casilla[] {
  return piel.patrones[patron]!.map(([x, y]) => {
    let [a, b] = [x, y];
    for (let i = 0; i < giro % 4; i++) [a, b] = [-b, a];
    return [a, b];
  });
}

export function casillas(patron: number, { en, giro }: Puesto, piel = PIEL): readonly Casilla[] {
  return en ? forma(patron, giro, piel).map(([x, y]) => [en[0] + x, en[1] + y]) : [];
}

/** Si un patrón cabe en ese sitio sin pisar un agujero ni otro patrón. */
export function cabe(corte: Corte, patron: number, puesto: Puesto, piel = PIEL): boolean {
  const ocupadas = new Set(
    corte.flatMap((otro, i) => (i === patron ? [] : casillas(i, otro, piel).map(String))),
  );
  return casillas(patron, puesto, piel).every(
    ([x, y]) =>
      x >= 0 &&
      y >= 0 &&
      x < piel.columnas &&
      y < piel.filas &&
      !piel.agujeros.has(`${x},${y}`) &&
      !ocupadas.has(`${x},${y}`),
  );
}

/** Pone un patrón, o lo quita si `en` es null. Si no cabe, no cambia nada. */
export function poner(corte: Corte, patron: number, puesto: Puesto, piel = PIEL): Corte {
  if (!cabe(corte, patron, puesto, piel)) return corte;
  return corte.map((antes, i) => (i === patron ? puesto : antes));
}

export function cortado(corte: Corte): boolean {
  return corte.every(({ en }) => en !== null);
}

/** Todas las formas de colocar los patrones que faltan, sin mover los que ya están. */
export function soluciones(corte: Corte = CORTE_INICIAL, piel = PIEL): readonly Corte[] {
  const patron = corte.findIndex(({ en }) => en === null);
  if (patron < 0) return [corte];
  const vistas = new Set<string>();
  const todas: Corte[] = [];
  for (let giro = 0; giro < 4; giro++) {
    for (let y = 0; y < piel.filas; y++) {
      for (let x = 0; x < piel.columnas; x++) {
        const puesto: Puesto = { en: [x, y], giro };
        if (!cabe(corte, patron, puesto, piel)) continue;
        // Una forma simétrica ocupa lo mismo con varios giros.
        const huella = casillas(patron, puesto, piel).map(String).sort().join(' ');
        if (vistas.has(huella)) continue;
        vistas.add(huella);
        todas.push(...soluciones(poner(corte, patron, puesto, piel), piel));
      }
    }
  }
  return todas;
}
