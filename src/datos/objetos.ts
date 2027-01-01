import type { Hecho } from './aventura';
import type { IdCompanero } from './companeros';
import type { Habilidad } from './habilidades';
import type { Herramienta } from './herramientas';

/** Cosas que se encuentran en una zona y se gastan en otra. */
export const OBJETOS = [
  'aceitera',
  'ascua',
  'manivela',
  'huevo',
  'tapon',
  'farol',
  'patron',
  'parche',
  'retal',
  'rueda',
  'corneta',
  'molde',
  'lengueta',
  'plomada',
  'tulipa',
] as const;
/**
 * Lo que no hace falta para nada, pero abre otra manera de resolver un puzle. No son hechos: se guardan
 * aparte, y cada uno sale solo con una decisión o una habilidad.
 */
export const HALLAZGOS = ['aceite', 'hierro', 'pano', 'vela', 'morrion'] as const;
export type Hallazgo = (typeof HALLAZGOS)[number];
export type Objeto = (typeof OBJETOS)[number] | Hallazgo;

/** Lo que cabe en la caja y se puede llevar en la mano. */
export type Util = Herramienta | Objeto;
/** Todo lo que se puede elegir en la caja: también lo que sabe hacer y a quién lleva con él. */
export type Recurso = Util | Habilidad | IdCompanero;

/** Hecho en el que se gasta cada objeto. El que lo consigue se llama igual que él. */
export const SE_GASTA_EN: Record<Objeto, Hecho> = {
  aceitera: 'junta',
  ascua: 'caldera',
  manivela: 'puerta',
  huevo: 'consuelo',
  tapon: 'fuga',
  farol: 'horno',
  patron: 'parche',
  parche: 'fuelles',
  retal: 'remiendo',
  rueda: 'eje',
  corneta: 'desfile',
  molde: 'colada',
  lengueta: 'metales',
  plomada: 'compas',
  tulipa: 'cobijo',
  aceite: 'cuerda',
  hierro: 'carros',
  pano: 'parche',
  vela: 'galerias',
  morrion: 'desfile',
};
