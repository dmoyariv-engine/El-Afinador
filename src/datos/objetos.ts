import type { Hecho } from './aventura';
import type { Herramienta } from './herramientas';

/** Cosas que se encuentran en una zona y se gastan en otra. */
export const OBJETOS = ['aceitera', 'ascua', 'manivela', 'huevo'] as const;
export type Objeto = (typeof OBJETOS)[number];

/** Lo que cabe en la caja y se puede llevar en la mano. */
export type Util = Herramienta | Objeto;

/** Hecho en el que se gasta cada objeto. El que lo consigue se llama igual que él. */
export const SE_GASTA_EN: Record<Objeto, Hecho> = {
  aceitera: 'palanca',
  ascua: 'caldera',
  manivela: 'puerta',
  huevo: 'consuelo',
};
