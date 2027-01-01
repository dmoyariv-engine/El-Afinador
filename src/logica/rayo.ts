import type { Punto } from '../datos/criaturas';

/** Lo que va en línea recta por un tablero de casillas y rebota: la luz de la torre y el grito de Trompetón. */
export const DIRECCIONES = {
  arriba: [0, -1],
  derecha: [1, 0],
  abajo: [0, 1],
  izquierda: [-1, 0],
} as const;
export type Direccion = keyof typeof DIRECCIONES;

/** Una plancha está siempre en diagonal: sube hacia la derecha, como una barra, o baja, como una contrabarra. */
export type Giro = 'sube' | 'baja';

const REBOTE: Record<Giro, Record<Direccion, Direccion>> = {
  sube: { arriba: 'derecha', derecha: 'arriba', abajo: 'izquierda', izquierda: 'abajo' },
  baja: { arriba: 'izquierda', izquierda: 'arriba', abajo: 'derecha', derecha: 'abajo' },
};

export const rebotar = (direccion: Direccion, giro: Giro): Direccion => REBOTE[giro][direccion];

export const girada = (giro: Giro): Giro => (giro === 'sube' ? 'baja' : 'sube');

export const avanzar = ([x, y]: Punto, direccion: Direccion): Punto => {
  const [dx, dy] = DIRECCIONES[direccion];
  return [x + dx, y + dy];
};

export const mismo = (a: Punto, b: Punto): boolean => a[0] === b[0] && a[1] === b[1];
