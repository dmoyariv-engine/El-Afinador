/** Gestos de las criaturas y la respuesta que afina cada uno. */
export const RESPUESTA_CORRECTA = {
  inflarse: 'golpear',
  aflojarse: 'tensar',
  chirriar: 'silenciar',
  embestir: 'usarEscenario',
} as const;

export type Gesto = keyof typeof RESPUESTA_CORRECTA;
export type Respuesta = (typeof RESPUESTA_CORRECTA)[Gesto];
