import type { Guion } from '../Cine';

export const descenso: Guion = { fondos: ['fondo_pozo'], contar: async (cine) => cine.esperar(300) };
