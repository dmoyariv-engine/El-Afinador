import type { IdCriatura } from './criaturas';

/** Criaturas que pueden viajar con el afinador, según lo que se decida. */
export const COMPANEROS = ['carcoma', 'zancuda', 'guardiana', 'polillas', 'trompeton'] as const;
export type IdCompanero = (typeof COMPANEROS)[number];

export const esCompanero = (cual: string): cual is IdCompanero =>
  (COMPANEROS as readonly string[]).includes(cual);

/** Para qué se llama a un compañero en un combate. */
export type Oficio = 'tapa' | 'lleva' | 'gira' | 'llena' | 'alumbra';

/** A quién sirve de algo llevar a cada combate, y qué hace allí. */
export const OFICIOS: Record<IdCriatura, { readonly [C in IdCompanero]?: Oficio }> = {
  carcoma: {},
  zancuda: { carcoma: 'tapa' },
  guardiana: { carcoma: 'tapa', zancuda: 'lleva' },
  polillas: { carcoma: 'tapa', zancuda: 'lleva', guardiana: 'alumbra' },
  bostezo: { carcoma: 'tapa', zancuda: 'lleva', guardiana: 'llena', polillas: 'gira' },
  trompeton: { carcoma: 'tapa', zancuda: 'lleva', guardiana: 'gira', polillas: 'gira' },
};
/** Con cuántos se entra a la vez: con más, sobran botones y faltan decisiones. */
export const CABEN_EN_DUELO = 2;
