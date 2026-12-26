/** Puzle 4: tres palancas mueven las agujas de tres manómetros. Todas deben quedar en verde. */
export type Aguja = 0 | 1 | 2;
export type Agujas = readonly [Aguja, Aguja, Aguja];

export const VERDE: Aguja = 1;
export const AGUJAS_INICIALES: Agujas = [2, 1, 2];

/** Manómetros a los que da presión cada palanca. La tercera está oxidada hasta que se engrasa. */
export const PALANCAS: readonly (readonly number[])[] = [[0, 1], [1, 2], [0]];
export const PALANCA_OXIDADA = 2;

/** Sube un punto cada aguja conectada. Si se pasa de la raya, salta el silbato y vuelve abajo. */
export function moverPalanca(agujas: Agujas, palanca: number): Agujas {
  const movidas = agujas.map((aguja, i) =>
    PALANCAS[palanca]!.includes(i) ? (aguja + 1) % 3 : aguja,
  );
  return movidas as unknown as Agujas;
}

export function enVerde(agujas: Agujas): boolean {
  return agujas.every((aguja) => aguja === VERDE);
}
