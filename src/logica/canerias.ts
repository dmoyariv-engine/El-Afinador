/**
 * Sótano. El vapor entra por la izquierda y sigue los tubos hasta que encuentra una salida o una junta
 * abierta por la que se escapa. Cada toque gira un tramo un cuarto de vuelta. Hay dos salidas, y a la
 * que se llegue se queda el calor.
 */
export type Tramo = 'recta' | 'codo';
export type Salida = 'casas' | 'organo';

export interface Caneria {
  readonly tramo: Tramo;
  /** Cuartos de vuelta, de 0 a 3. */
  readonly giro: number;
}

export interface Red {
  readonly filas: number;
  readonly columnas: number;
  /** Por filas, de izquierda a derecha. */
  readonly tramos: readonly Caneria[];
  readonly entrada: number;
  readonly salidas: Readonly<Record<Salida, number>>;
  /** Tramo oxidado: no gira hasta que se engrasa. */
  readonly oxidado: number;
}

/** Lados: 0 arriba, 1 derecha, 2 abajo, 3 izquierda. */
const BOCAS: Record<Tramo, readonly [number, number]> = { recta: [0, 2], codo: [0, 1] };
const PASO = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
] as const;

export interface Recorrido {
  /** Tramos por los que pasa el vapor, en orden. */
  readonly tramos: readonly number[];
  readonly salida: Salida | null;
  /** Por dónde se escapa, si no llega a ninguna salida. */
  readonly fuga: { readonly fila: number; readonly columna: number; readonly lado: number } | null;
}

export function recorrido(red: Red): Recorrido {
  const tramos: number[] = [];
  let fila = red.entrada;
  let columna = 0;
  let viene = 3;
  for (;;) {
    const indice = fila * red.columnas + columna;
    const actual = red.tramos[indice]!;
    const bocas = BOCAS[actual.tramo].map((lado) => (lado + actual.giro) % 4);
    // La junta no encaja, o el vapor vuelve sobre sí mismo.
    if (!bocas.includes(viene) || tramos.includes(indice)) {
      return { tramos, salida: null, fuga: { fila, columna, lado: viene } };
    }
    tramos.push(indice);
    const sale = bocas[0] === viene ? bocas[1]! : bocas[0]!;
    const [df, dc] = PASO[sale]!;
    const antes = { fila, columna, lado: sale };
    fila += df;
    columna += dc;
    if (columna === red.columnas) {
      const salida = (Object.keys(red.salidas) as Salida[]).find((s) => red.salidas[s] === fila);
      return { tramos, salida: salida ?? null, fuga: salida ? null : antes };
    }
    if (fila < 0 || fila >= red.filas || columna < 0) return { tramos, salida: null, fuga: antes };
    viene = (sale + 2) % 4;
  }
}

export function girarTramo(red: Red, indice: number): Red {
  return {
    ...red,
    tramos: red.tramos.map((tramo, i) =>
      i === indice ? { ...tramo, giro: (tramo.giro + 1) % 4 } : tramo,
    ),
  };
}

const c = (giro: number): Caneria => ({ tramo: 'codo', giro });
const r = (giro: number): Caneria => ({ tramo: 'recta', giro });

export const RED_INICIAL: Red = {
  filas: 3,
  columnas: 5,
  entrada: 1,
  salidas: { casas: 0, organo: 2 },
  oxidado: 6,
  // prettier-ignore
  tramos: [
    c(1), r(0), c(3), c(0), c(2),
    r(0), r(0), c(1), c(3), c(0),
    c(2), r(1), c(2), c(1), c(3),
  ],
};

/** Tramos que hay que tocar, uno por cuarto de vuelta, para llevar el vapor a una salida. */
export function planCanerias(red: Red, a: Salida): readonly number[] | null {
  let mejor: readonly number[] | null = null;
  const seguir = (
    fila: number,
    columna: number,
    viene: number,
    pasados: readonly number[],
    toques: readonly number[],
  ): void => {
    if (mejor && toques.length >= mejor.length) return;
    if (columna === red.columnas) {
      if (fila === red.salidas[a]) mejor = toques;
      return;
    }
    const indice = fila * red.columnas + columna;
    if (fila < 0 || fila >= red.filas || columna < 0 || pasados.includes(indice)) return;
    const { tramo, giro } = red.tramos[indice]!;
    for (let vueltas = 0; vueltas < 4; vueltas++) {
      const bocas = BOCAS[tramo].map((lado) => (lado + giro + vueltas) % 4);
      if (!bocas.includes(viene)) continue;
      const sale = bocas[0] === viene ? bocas[1]! : bocas[0]!;
      const [df, dc] = PASO[sale]!;
      seguir(
        fila + df,
        columna + dc,
        (sale + 2) % 4,
        [...pasados, indice],
        [...toques, ...Array<number>(vueltas).fill(indice)],
      );
    }
  };
  seguir(red.entrada, 0, 3, [], []);
  return mejor;
}
