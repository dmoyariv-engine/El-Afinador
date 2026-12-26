import type { Herramienta } from './herramientas';
import type { Objeto } from './objetos';

/** Lo que puede ocurrir una sola vez. El orden no obliga a nada: mandan los requisitos de logica/partida. */
export const HECHOS = [
  'tela',
  'tubos',
  'cajon',
  'carcoma',
  'aceitera',
  'ascua',
  'galeria',
  'valvulas',
  'jaula',
  'caldera',
  'palanca',
  'presion',
  'campanas',
  'manivela',
  'huevo',
  'balanza',
  'zancuda',
  'puerta',
  'consuelo',
  'guardiana',
  'final',
] as const;
export type Hecho = (typeof HECHOS)[number];

export const PANTALLAS = [
  'llegada',
  'taller',
  'galeria',
  'sotano',
  'desvan',
  'pasarela',
  'puente',
  'camara',
] as const;
export type Pantalla = (typeof PANTALLAS)[number];

export const DECISIONES = {
  /** Se queda en la fragua del barrio o viaja con el afinador. */
  carcoma: ['seQueda', 'acompana'],
  zancuda: ['seQueda', 'acompana'],
  /** A dónde va el vapor de la caldera. */
  vapor: ['casas', 'organo'],
  /** Dónde queda el nido: en una campana, con el afinador, o en su tubo y el órgano callado. */
  nido: ['campana', 'viaje', 'tubo'],
} as const;
export type Decision = keyof typeof DECISIONES;
export type Opcion<D extends Decision = Decision> = (typeof DECISIONES)[D][number];
export type Destino = Opcion<'carcoma'>;

/** Dónde ocurre cada cosa. */
export const LUGAR_DE: Record<Hecho | Decision, Pantalla> = {
  tela: 'llegada',
  tubos: 'llegada',
  cajon: 'taller',
  carcoma: 'taller',
  aceitera: 'taller',
  ascua: 'taller',
  galeria: 'galeria',
  valvulas: 'galeria',
  jaula: 'galeria',
  caldera: 'sotano',
  palanca: 'sotano',
  presion: 'sotano',
  vapor: 'sotano',
  campanas: 'desvan',
  manivela: 'desvan',
  huevo: 'desvan',
  balanza: 'pasarela',
  zancuda: 'puente',
  puerta: 'puente',
  consuelo: 'camara',
  guardiana: 'camara',
  nido: 'camara',
  final: 'camara',
};

export type Rumbo = 'izquierda' | 'derecha' | 'arriba' | 'abajo';

/** Pasos del mapa, vistos desde la primera pantalla. La vuelta es el rumbo contrario. */
export const PASOS = [
  ['llegada', 'derecha', 'taller'],
  ['taller', 'derecha', 'galeria'],
  ['galeria', 'abajo', 'sotano'],
  ['galeria', 'arriba', 'desvan'],
  ['sotano', 'arriba', 'desvan'],
  ['galeria', 'derecha', 'pasarela'],
  ['pasarela', 'arriba', 'puente'],
  ['puente', 'derecha', 'camara'],
  ['desvan', 'arriba', 'camara'],
] as const satisfies readonly (readonly [Pantalla, Rumbo, Pantalla])[];

export type Tubo = 'corto' | 'mediano' | 'largo';

/** Puzle 1: orden en que el pájaro señala los tubos del portón. */
export const ORDEN_TUBOS: readonly Tubo[] = ['mediano', 'corto', 'largo'];

/** Puzle 2: ondas con que vibra cada tubo de la galería. En los que no responden vive alguien. */
export const ONDAS_GALERIA: readonly number[] = [2, 0, 3, 1, 0];
/** Válvulas de menos a más ondas: cuarto, primero y tercero. */
export const ORDEN_VALVULAS: readonly number[] = [3, 0, 2];

/** Puzle 5: cada campana del desván lleva un signo. El orden está pintado en el mural del taller. */
export const SIGNOS = ['sol', 'luna', 'gota', 'estrella'] as const;
export type Signo = (typeof SIGNOS)[number];
export const ORDEN_CAMPANAS: readonly Signo[] = ['luna', 'gota', 'sol', 'estrella'];

/** Dibujos que pueden salir en la viñeta de pista. */
export type Dibujo =
  | 'tela'
  | 'pajaro'
  | Tubo
  | 'cajon'
  | 'carcoma'
  | 'zancuda'
  | 'guardiana'
  | Rumbo
  | Herramienta
  | Objeto
  | Signo
  | 'valvula'
  | 'ondas1'
  | 'ondas2'
  | 'ondas3'
  | 'jaula'
  | 'barril'
  | 'plato'
  | 'fuego'
  | 'palanca'
  | 'manometro'
  | 'campana'
  | 'mural'
  | 'reja'
  | 'nido'
  | 'tirador';

/** Pistas de cada cosa, de menos a más clara. */
export const PISTAS: Record<Hecho | Decision, readonly (readonly Dibujo[])[]> = {
  tela: [['tela']],
  tubos: [['pajaro'], ORDEN_TUBOS],
  cajon: [['cajon']],
  carcoma: [['carcoma']],
  aceitera: [['cajon']],
  ascua: [['fuego']],
  galeria: [['diapason']],
  valvulas: [['valvula'], ['ondas1', 'ondas2', 'ondas3']],
  jaula: [['jaula']],
  caldera: [['fuego']],
  palanca: [['aceitera', 'palanca']],
  presion: [['palanca', 'manometro']],
  vapor: [['manometro']],
  campanas: [['mural', 'campana'], ORDEN_CAMPANAS],
  manivela: [['manivela']],
  huevo: [['fuelle', 'nido']],
  balanza: [['fuelle', 'barril']],
  zancuda: [['zancuda']],
  puerta: [['manivela', 'reja']],
  consuelo: [['huevo', 'guardiana']],
  guardiana: [['guardiana']],
  nido: [['nido']],
  final: [['tirador']],
};
