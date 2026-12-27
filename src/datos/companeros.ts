/** Criaturas que pueden viajar con el afinador, según lo que se decida. */
export const COMPANEROS = ['carcoma', 'zancuda', 'guardiana', 'polillas'] as const;
export type IdCompanero = (typeof COMPANEROS)[number];

export const esCompanero = (cual: string): cual is IdCompanero =>
  (COMPANEROS as readonly string[]).includes(cual);
