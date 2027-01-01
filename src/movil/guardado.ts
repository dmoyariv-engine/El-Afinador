import type { Recurso } from '../datos/objetos';
import { guardar, leer, rescatar, type Partida } from '../logica/partida';

const CLAVE = 'el-afinador.partida';
/** La última que se pudo leer, o la que había antes de empezar otra. */
const CLAVE_COPIA = 'el-afinador.copia';
const CLAVE_RECUERDOS = 'el-afinador.recuerdos';
const CLAVE_CAJA = 'el-afinador.caja';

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

/** Una partida que no se entiende del todo no se tira: se salva lo que se pueda, de ella o de su copia. */
export function cargarPartida(): Partida | null {
  const texto = leerClave(CLAVE);
  const partida = leer(texto);
  if (partida) {
    escribir(CLAVE_COPIA, texto);
    return partida;
  }
  const copia = leerClave(CLAVE_COPIA);
  return texto ? (rescatar(texto) ?? leer(copia) ?? rescatar(copia)) : null;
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
  'fuera',
  'heraldo',
  'puentes',
] as const;
export type Recuerdo = (typeof RECUERDOS)[number];

export function recuerdosVistos(): readonly Recuerdo[] {
  const vistos = (leerClave(CLAVE_RECUERDOS) ?? '').split(',');
  return RECUERDOS.filter((recuerdo) => vistos.includes(recuerdo));
}

export function anotarRecuerdo(recuerdo: Recuerdo): void {
  escribir(CLAVE_RECUERDOS, [...new Set([...recuerdosVistos(), recuerdo])].join());
}

/** Lo que ya se ha visto dentro de la caja de herramientas: lo demás llama la atención hasta que se abre. */
export const vistoEnLaCaja = (): readonly Recurso[] =>
  (leerClave(CLAVE_CAJA) ?? '').split(',') as readonly Recurso[];

export const anotarEnLaCaja = (vistos: readonly Recurso[]): void =>
  escribir(CLAVE_CAJA, vistos.join());
