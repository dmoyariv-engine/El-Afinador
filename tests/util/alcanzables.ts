/** Todos los estados a los que se llega desde uno, con cualquier jugada. */
export function alcanzables<E>(
  inicio: E,
  siguientes: (estado: E) => readonly E[],
): readonly E[] {
  const vistos = new Map([[JSON.stringify(inicio), inicio]]);
  for (const estado of vistos.values()) {
    for (const otro of siguientes(estado)) {
      const clave = JSON.stringify(otro);
      if (!vistos.has(clave)) vistos.set(clave, otro);
    }
  }
  return [...vistos.values()];
}
