import type { IdCriatura } from './criaturas';

/** Lo que el afinador aprende a hacer. No se gasta ni se pierde. */
export const HABILIDADES = ['oreja', 'zancada', 'quieto', 'chispa', 'aguante', 'voz'] as const;
export type Habilidad = (typeof HABILIDADES)[number];

export const esHabilidad = (cual: string): cual is Habilidad =>
  (HABILIDADES as readonly string[]).includes(cual);

/** Cada criatura enseña una al afinarla, decida lo que se decida sobre ella. */
export const SE_APRENDE_DE: Record<Habilidad, IdCriatura> = {
  oreja: 'carcoma',
  zancada: 'zancuda',
  quieto: 'guardiana',
  chispa: 'polillas',
  aguante: 'bostezo',
  voz: 'trompeton',
};
