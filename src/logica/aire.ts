import { camino } from './busqueda';

/**
 * Galería. Tres tubos de distinto tamaño comparten el aire en corro. Abrir la válvula de uno sopla su aire
 * al siguiente hasta vaciarse o hasta que al otro no le cabe más. Suenan al unísono cuando los tres tienen
 * las mismas ondas: hasta la marca que dejó la Maestra en cada uno.
 */
export type Aire = readonly number[];

/** Ondas que caben en cada tubo, en el orden en que se pasan el aire. */
export const CABEN: Aire = [4, 3, 2];
export const AIRE_INICIAL: Aire = [4, 0, 2];
export const UNISONO = 2;

export const siguienteDe = (tubo: number): number => (tubo + 1) % CABEN.length;

/** Ondas que pasarían al siguiente al abrir la válvula. */
export function pasan(aire: Aire, tubo: number): number {
  const a = siguienteDe(tubo);
  return Math.min(aire[tubo]!, CABEN[a]! - aire[a]!);
}

export function abrirValvula(aire: Aire, tubo: number): Aire {
  const cuantas = pasan(aire, tubo);
  const a = siguienteDe(tubo);
  return aire.map((ondas, i) => {
    if (i === tubo) return ondas - cuantas;
    return i === a ? ondas + cuantas : ondas;
  });
}

export function afinado(aire: Aire): boolean {
  return aire.every((ondas) => ondas === UNISONO);
}

export function planAire(aire: Aire): readonly number[] | null {
  return camino<Aire, number>(aire, {
    acciones: () => aire.map((_, i) => i),
    aplicar: abrirValvula,
    resuelto: afinado,
    clave: String,
  });
}
