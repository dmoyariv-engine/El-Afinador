/** Lo que queda por hacer, en orden. La demo es lineal: cada etapa acaba con un solo hecho. */
export const ETAPAS = ['tela', 'tubos', 'cajon', 'carcoma', 'decision', 'galeria'] as const;
export type Etapa = (typeof ETAPAS)[number];

export const PANTALLAS = ['llegada', 'taller'] as const;
export type Pantalla = (typeof PANTALLAS)[number];

/** Dónde ocurre cada etapa. */
export const PANTALLA_DE: Record<Etapa, Pantalla> = {
  tela: 'llegada',
  tubos: 'llegada',
  cajon: 'taller',
  carcoma: 'taller',
  decision: 'taller',
  galeria: 'taller',
};

export const DESTINOS = ['seQueda', 'acompana'] as const;
export type Destino = (typeof DESTINOS)[number];

export type Tubo = 'corto' | 'mediano' | 'largo';

/** Puzle 1: orden en que el pájaro señala los tubos del portón. */
export const ORDEN_TUBOS: readonly Tubo[] = ['mediano', 'corto', 'largo'];

/** Dibujos que pueden salir en la viñeta de pista. */
export type Dibujo = 'tela' | 'pajaro' | Tubo | 'cajon' | 'carcoma' | 'salida';

/** Pistas de cada etapa, de menos a más clara. */
export const PISTAS: Record<Etapa, readonly (readonly Dibujo[])[]> = {
  tela: [['tela']],
  tubos: [['pajaro'], ORDEN_TUBOS],
  cajon: [['cajon']],
  carcoma: [['carcoma']],
  decision: [['carcoma']],
  galeria: [['salida']],
};
