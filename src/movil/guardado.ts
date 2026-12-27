import { guardar, leer, type Partida } from '../logica/partida';

const CLAVE = 'el-afinador.partida';
const CLAVE_RECUERDOS = 'el-afinador.recuerdos';

/** En navegación privada o sin espacio no se puede guardar: se juega igual, sin conservar nada. */
export function escribir(clave: string, valor: string | null): void {
  try {
    if (valor === null) localStorage.removeItem(clave);
    else localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento no hay nada más que hacer.
  }
}

export function leerClave(clave: string): string | null {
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

/** Cinemáticas que se pueden volver a ver desde el menú. */
export const RECUERDOS = [
  'origen',
  'despertar',
  'marcha',
  'ojo',
  'descenso',
  'siesta',
  'suelo',
] as const;
export type Recuerdo = (typeof RECUERDOS)[number];

export function recuerdosVistos(): readonly Recuerdo[] {
  const vistos = (leerClave(CLAVE_RECUERDOS) ?? '').split(',');
  return RECUERDOS.filter((recuerdo) => vistos.includes(recuerdo));
}

export function anotarRecuerdo(recuerdo: Recuerdo): void {
  escribir(CLAVE_RECUERDOS, [...new Set([...recuerdosVistos(), recuerdo])].join());
}
