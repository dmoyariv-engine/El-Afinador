/** Puzle de repetir un orden. Fallar no castiga: solo se empieza de nuevo. */
export interface Paso {
  readonly aciertos: number;
  readonly resultado: 'sigue' | 'fallo' | 'resuelto';
}

export function tocarEnOrden<T>(orden: readonly T[], aciertos: number, tocado: T): Paso {
  if (orden[aciertos] !== tocado) return { aciertos: 0, resultado: 'fallo' };
  const nuevos = aciertos + 1;
  return { aciertos: nuevos, resultado: nuevos === orden.length ? 'resuelto' : 'sigue' };
}
