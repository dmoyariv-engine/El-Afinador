import { camino } from './busqueda';

/**
 * Galería. Tres tubos comparten el aire: cada cuarto de vuelta de una válvula le quita una onda a su
 * tubo y se la pasa al siguiente. El último la suelta fuera. Un tubo está afinado cuando no le queda
 * ninguna; con cuatro da la vuelta entera y vuelve a cero.
 */
export type Aire = readonly number[];

const VUELTA = 4;
/** Ondas de cada tubo, en el orden en que se pasan el aire. */
export const AIRE_INICIAL: Aire = [2, 1, 2];

export function girar(aire: Aire, tubo: number): Aire {
  return aire.map((ondas, i) => {
    if (i === tubo) return (ondas + VUELTA - 1) % VUELTA;
    return i === tubo + 1 ? (ondas + 1) % VUELTA : ondas;
  });
}

export function afinado(aire: Aire): boolean {
  return aire.every((ondas) => ondas === 0);
}

export function planAire(aire: Aire): readonly number[] | null {
  return camino<Aire, number>(aire, {
    acciones: () => aire.map((_, i) => i),
    aplicar: girar,
    resuelto: afinado,
    clave: String,
  });
}
