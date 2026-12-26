export const HERRAMIENTAS = ['diapason', 'fuelle'] as const;
export type Herramienta = (typeof HERRAMIENTAS)[number];
