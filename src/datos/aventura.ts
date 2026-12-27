import type { Habilidad } from './habilidades';
import type { Herramienta } from './herramientas';
import type { Objeto } from './objetos';

/** Lo que puede ocurrir una sola vez. El orden no obliga a nada: mandan los requisitos de logica/partida. */
export const HECHOS = [
  'tela',
  'fieltro',
  'tubos',
  'corchos',
  'cesta',
  'cajon',
  'carcoma',
  'aceitera',
  'ascua',
  'farola',
  'galeria',
  'valvulas',
  'jaula',
  'caldera',
  'junta',
  'presion',
  'campanas',
  'manivela',
  'huevo',
  'balanza',
  'zancuda',
  'puerta',
  'consuelo',
  'guardiana',
  'registro',
  // Segundo barrio: Los Fuelles.
  'cuerda',
  'carros',
  'tapon',
  'cortina',
  'farol',
  'llama',
  'patron',
  'parche',
  'retal',
  'remiendo',
  'fuelles',
  'rueda',
  'eje',
  'ritmo',
  'galerias',
  'polillas',
  'fuga',
  'nivel',
  'boca',
  'bostezo',
  'aliento',
] as const;
export type Hecho = (typeof HECHOS)[number];

export const PANTALLAS = [
  'llegada',
  'calle',
  'taller',
  'galeria',
  'sotano',
  'tejados',
  'desvan',
  'pasarela',
  'puente',
  'camara',
  'pozo',
  'plaza',
  'curtiduria',
  'entonadores',
  'mina',
  'columnas',
  'garganta',
] as const;
export type Pantalla = (typeof PANTALLAS)[number];

/** Con qué se cierra cada barrio, y qué pantallas son suyas. */
export const BARRIOS: readonly {
  readonly cierre: Hecho;
  readonly pantallas: readonly Pantalla[];
}[] = [
  { cierre: 'registro', pantallas: PANTALLAS.slice(0, 10) },
  { cierre: 'aliento', pantallas: PANTALLAS.slice(10) },
];

export const DECISIONES = {
  /** Se queda en la fragua del barrio o viaja con el afinador. */
  carcoma: ['seQueda', 'acompana'],
  zancuda: ['seQueda', 'acompana'],
  /** A dónde va el vapor de la caldera. */
  vapor: ['casas', 'organo'],
  /** Dónde queda el nido: en una campana, con el afinador, o en su tubo, que se queda mudo. */
  nido: ['campana', 'viaje', 'tubo'],
  /** Se quedan en el faro y alumbran el barrio, o van con el afinador y le alumbran a él. */
  polillas: ['seQueda', 'acompana'],
  /** Es el pulmón del órgano, con el barrio a la espalda, o se marcha y deja un hueco en la plaza. */
  bostezo: ['pulmon', 'libre'],
} as const;
export type Decision = keyof typeof DECISIONES;
export type Opcion<D extends Decision = Decision> = (typeof DECISIONES)[D][number];
export type Destino = Opcion<'carcoma'>;

/** Dónde ocurre cada cosa. */
export const LUGAR_DE: Record<Hecho | Decision, Pantalla> = {
  tela: 'llegada',
  fieltro: 'llegada',
  tubos: 'llegada',
  corchos: 'calle',
  cesta: 'calle',
  cajon: 'taller',
  carcoma: 'taller',
  aceitera: 'taller',
  ascua: 'taller',
  farola: 'tejados',
  galeria: 'galeria',
  valvulas: 'galeria',
  jaula: 'galeria',
  caldera: 'sotano',
  junta: 'sotano',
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
  registro: 'camara',
  cuerda: 'pozo',
  carros: 'plaza',
  tapon: 'plaza',
  cortina: 'curtiduria',
  farol: 'curtiduria',
  llama: 'sotano',
  patron: 'entonadores',
  parche: 'curtiduria',
  retal: 'curtiduria',
  remiendo: 'taller',
  fuelles: 'entonadores',
  rueda: 'mina',
  eje: 'entonadores',
  ritmo: 'entonadores',
  galerias: 'mina',
  polillas: 'mina',
  fuga: 'columnas',
  nivel: 'columnas',
  boca: 'garganta',
  bostezo: 'garganta',
  aliento: 'plaza',
};

export type Rumbo = 'izquierda' | 'derecha' | 'arriba' | 'abajo';

/** Pasos del mapa, vistos desde la primera pantalla. La vuelta es el rumbo contrario. */
export const PASOS = [
  ['llegada', 'derecha', 'calle'],
  ['calle', 'derecha', 'taller'],
  ['calle', 'arriba', 'tejados'],
  ['taller', 'derecha', 'galeria'],
  ['galeria', 'abajo', 'sotano'],
  ['galeria', 'arriba', 'desvan'],
  ['sotano', 'arriba', 'desvan'],
  ['tejados', 'derecha', 'desvan'],
  ['galeria', 'derecha', 'pasarela'],
  ['pasarela', 'arriba', 'puente'],
  ['puente', 'derecha', 'camara'],
  ['desvan', 'arriba', 'camara'],
  ['camara', 'abajo', 'pozo'],
  ['pozo', 'abajo', 'plaza'],
  ['plaza', 'izquierda', 'curtiduria'],
  ['plaza', 'derecha', 'entonadores'],
  ['plaza', 'abajo', 'mina'],
  ['sotano', 'derecha', 'mina'],
  ['entonadores', 'abajo', 'columnas'],
  ['columnas', 'izquierda', 'garganta'],
  ['mina', 'derecha', 'garganta'],
] as const satisfies readonly (readonly [Pantalla, Rumbo, Pantalla])[];

export type Tubo = 'corto' | 'mediano' | 'largo';

/** La boca: orden en que el pájaro señala los tubos del portón. El largo está mudo hasta que se destapa. */
export const ORDEN_TUBOS: readonly Tubo[] = ['mediano', 'largo', 'corto', 'largo'];

/**
 * Galería: tubo en el que está cada uno de los tres que comparten el aire, en el orden en que se lo
 * pasan. En los otros dos vive alguien.
 */
export const TUBOS_CON_AIRE: readonly number[] = [3, 0, 2];
export const TUBOS_GALERIA = 5;

/** Desván: cada campana lleva un signo. */
export const SIGNOS = ['sol', 'luna', 'gota', 'estrella'] as const;
export type Signo = (typeof SIGNOS)[number];
/** Los primeros están pintados en el mural del taller; los demás, a oscuras, en los tejados. */
export const ORDEN_CAMPANAS: readonly Signo[] = ['luna', 'gota', 'sol', 'luna', 'estrella'];
export const SIGNOS_EN_MURAL = 2;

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
  | Habilidad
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
  | 'fieltro'
  | 'corcho'
  | 'rejilla'
  | 'cesta'
  | 'farola'
  | 'torre'
  | 'pesa'
  | 'cano'
  | 'reja'
  | 'nido'
  | 'tirador'
  | 'polillas'
  | 'bostezo'
  | 'lampara'
  | 'cuerda'
  | 'carro'
  | 'cuna'
  | 'cuero'
  | 'cubo';

/** Pistas de cada cosa, de menos a más clara. */
export const PISTAS: Record<Hecho | Decision, readonly (readonly Dibujo[])[]> = {
  tela: [['tela']],
  fieltro: [['largo'], ['fieltro', 'largo']],
  tubos: [['pajaro'], ORDEN_TUBOS],
  corchos: [['corcho']],
  cesta: [
    ['rejilla', 'cesta'],
    ['corcho', 'rejilla'],
    ['farola', 'rejilla'],
  ],
  cajon: [['cajon']],
  carcoma: [['carcoma']],
  aceitera: [['cajon']],
  ascua: [['fuego']],
  galeria: [['diapason']],
  farola: [['farola'], ['diapason', 'farola']],
  valvulas: [['valvula'], ['ondas3', 'ondas2', 'ondas1']],
  jaula: [['jaula']],
  caldera: [['fuego']],
  junta: [['aceitera', 'cano']],
  presion: [['cano'], ['cano', 'palanca']],
  vapor: [['manometro']],
  campanas: [['mural', 'campana'], ['torre', 'campana'], ORDEN_CAMPANAS],
  manivela: [['manivela']],
  huevo: [['fuelle', 'nido']],
  balanza: [
    ['fuelle', 'barril'],
    ['pesa', 'plato'],
  ],
  zancuda: [['zancuda']],
  puerta: [['manivela', 'reja']],
  consuelo: [['huevo', 'guardiana']],
  guardiana: [['guardiana']],
  nido: [['nido']],
  registro: [['tirador']],
  cuerda: [
    ['polillas', 'lampara'],
    ['lampara', 'cuerda'],
  ],
  carros: [['carro'], ['cuna', 'carro']],
  tapon: [['carro', 'corcho']],
  cortina: [['polillas', 'lampara']],
  farol: [['farol']],
  llama: [['farol', 'fuego']],
  patron: [['patron']],
  parche: [['patron', 'cuero']],
  retal: [['cuero']],
  remiendo: [['retal', 'carcoma']],
  fuelles: [['parche', 'fuelle']],
  rueda: [['farol', 'vela'], ['rueda']],
  eje: [['rueda']],
  ritmo: [
    ['rueda', 'ondas1'],
    ['ondas1', 'ondas1', 'ondas1'],
  ],
  galerias: [
    ['farol', 'vela'],
    ['vela', 'lampara'],
  ],
  polillas: [['polillas']],
  fuga: [['tapon', 'cano']],
  nivel: [['valvula', 'cano']],
  boca: [['ondas3', 'bostezo']],
  bostezo: [['bostezo']],
  aliento: [['palanca']],
};
