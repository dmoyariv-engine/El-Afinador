import type { Guion } from '../Cine';

export const suelo: Guion = { fondos: ['fondo_pozo'], contar: async (cine) => cine.esperar(300) };
