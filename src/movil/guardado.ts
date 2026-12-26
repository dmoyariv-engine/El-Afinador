import { guardar, leer, type Partida } from '../logica/partida';

const CLAVE = 'el-afinador.partida';

/** En navegación privada o sin espacio no se puede guardar: se juega igual, sin conservar la partida. */
export function guardarPartida(partida: Partida): void {
  try {
    localStorage.setItem(CLAVE, guardar(partida));
  } catch {
    // Sin almacenamiento no hay nada más que hacer.
  }
}

export function cargarPartida(): Partida | null {
  try {
    return leer(localStorage.getItem(CLAVE));
  } catch {
    return null;
  }
}
