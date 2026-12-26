/** Lo que queda por hacer, en orden. La demo es lineal: cada etapa acaba con un solo hecho. */
export const ETAPAS = [
  'tela',
  'tubos',
  'cajon',
  'carcoma',
  'decision',
  'galeria',
  'valvulas',
  'jaula',
  'balanza',
  'zancuda',
  'decisionZancuda',
  'camara',
] as const;
export type Etapa = (typeof ETAPAS)[number];

/** En orden de recorrido, de izquierda a derecha. El puente es la parte alta de la pasarela. */
export const PANTALLAS = ['llegada', 'taller', 'galeria', 'pasarela', 'puente'] as const;
export type Pantalla = (typeof PANTALLAS)[number];

/** Dónde ocurre cada etapa. */
export const PANTALLA_DE: Record<Etapa, Pantalla> = {
  tela: 'llegada',
  tubos: 'llegada',
  cajon: 'taller',
  carcoma: 'taller',
  decision: 'taller',
  galeria: 'galeria',
  valvulas: 'galeria',
  jaula: 'galeria',
  balanza: 'pasarela',
  zancuda: 'puente',
  decisionZancuda: 'puente',
  camara: 'puente',
};

/** Etapa que hay que superar para poder entrar en cada pantalla. */
export const LLAVE_DE: Record<Pantalla, Etapa | null> = {
  llegada: null,
  taller: 'tubos',
  galeria: 'decision',
  pasarela: 'jaula',
  puente: 'balanza',
};

export const DESTINOS = ['seQueda', 'acompana'] as const;
export type Destino = (typeof DESTINOS)[number];

export type Tubo = 'corto' | 'mediano' | 'largo';

/** Puzle 1: orden en que el pájaro señala los tubos del portón. */
export const ORDEN_TUBOS: readonly Tubo[] = ['mediano', 'corto', 'largo'];

/** Puzle 2: ondas con que vibra cada tubo de la galería. En los que no responden vive alguien. */
export const ONDAS_GALERIA: readonly number[] = [2, 0, 3, 1, 0];
/** Válvulas de menos a más ondas: cuarto, primero y tercero. */
export const ORDEN_VALVULAS: readonly number[] = [3, 0, 2];

/** Dibujos que pueden salir en la viñeta de pista. */
export type Dibujo =
  | 'tela'
  | 'pajaro'
  | Tubo
  | 'cajon'
  | 'carcoma'
  | 'zancuda'
  | 'salida'
  | 'vuelta'
  | 'diapason'
  | 'fuelle'
  | 'valvula'
  | 'ondas1'
  | 'ondas2'
  | 'ondas3'
  | 'jaula'
  | 'barril'
  | 'plato';

/** Pistas de cada etapa, de menos a más clara. */
export const PISTAS: Record<Etapa, readonly (readonly Dibujo[])[]> = {
  tela: [['tela']],
  tubos: [['pajaro'], ORDEN_TUBOS],
  cajon: [['cajon']],
  carcoma: [['carcoma']],
  decision: [['carcoma']],
  galeria: [['diapason']],
  valvulas: [['valvula'], ['ondas1', 'ondas2', 'ondas3']],
  jaula: [['jaula']],
  balanza: [['fuelle', 'barril']],
  zancuda: [['zancuda']],
  decisionZancuda: [['zancuda']],
  camara: [['salida']],
};
