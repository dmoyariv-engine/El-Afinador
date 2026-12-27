/** Busca el camino más corto en un combate o un puzle: sirve para dar pistas y para probar que se puede ganar. */
export interface Busqueda<E, A> {
  readonly acciones: (estado: E) => readonly A[];
  readonly aplicar: (estado: E, accion: A) => E;
  readonly resuelto: (estado: E) => boolean;
  /** Dos estados con la misma clave tienen el mismo futuro. */
  readonly clave: (estado: E) => string;
  /** Descarta los pasos que no se quieren en la solución. */
  readonly vale?: (antes: E, despues: E) => boolean;
}

/** Acciones hasta resolverlo, o null si no se puede. */
export function camino<E, A>(
  inicio: E,
  { acciones, aplicar, resuelto, clave, vale = () => true }: Busqueda<E, A>,
): readonly A[] | null {
  if (resuelto(inicio)) return [];
  interface Nodo {
    readonly estado: E;
    readonly accion: A | null;
    readonly padre: Nodo | null;
  }
  const vistos = new Set([clave(inicio)]);
  const cola: Nodo[] = [{ estado: inicio, accion: null, padre: null }];
  // La cola crece mientras se recorre.
  for (const nodo of cola) {
    for (const accion of acciones(nodo.estado)) {
      const estado = aplicar(nodo.estado, accion);
      if (!vale(nodo.estado, estado)) continue;
      const marca = clave(estado);
      if (vistos.has(marca)) continue;
      vistos.add(marca);
      const siguiente: Nodo = { estado, accion, padre: nodo };
      if (resuelto(estado)) {
        const pasos: A[] = [];
        // El nodo inicial es el único sin padre y no lleva acción.
        for (let n = siguiente; n.padre; n = n.padre) pasos.unshift(n.accion as A);
        return pasos;
      }
      cola.push(siguiente);
    }
  }
  return null;
}
