import { FINALES, guardar, leer, type Final, type Partida } from '../logica/partida';

const CLAVE = 'el-afinador.partida';
const CLAVE_FINALES = 'el-afinador.finales';
const CLAVE_SILENCIO = 'el-afinador.silencio';

/** En navegación privada o sin espacio no se puede guardar: se juega igual, sin conservar nada. */
function escribir(clave: string, valor: string | null): void {
  try {
    if (valor === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento no hay nada más que hacer.
  }
}

function leerClave(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

export function guardarPartida(partida: Partida): void {
  escribir(CLAVE, guardar(partida));
}

export function cargarPartida(): Partida | null {
  return leer(leerClave(CLAVE));
}

/** Finales que ya se han visto, en su orden. */
export function finalesVistos(): readonly Final[] {
  const vistos = (leerClave(CLAVE_FINALES) ?? '').split(',');
  return FINALES.filter((final) => vistos.includes(final));
}

/** Anota el final y borra la partida, que ya ha terminado. */
export function terminar(final: Final): void {
  escribir(CLAVE_FINALES, [...new Set([...finalesVistos(), final])].join());
  escribir(CLAVE, null);
}

export function guardarSilencio(si: boolean): void {
  escribir(CLAVE_SILENCIO, si ? 'si' : null);
}

export function hayQueCallar(): boolean {
  return leerClave(CLAVE_SILENCIO) === 'si';
}
