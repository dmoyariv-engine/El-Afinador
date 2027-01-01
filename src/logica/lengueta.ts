import { camino } from './busqueda';

/**
 * Afinar la lengüeta recién fundida. Rascando cerca de la punta la nota sube mucho; en medio, algo; y en
 * la base, baja. Se compara con el diapasón: cuantas más crestas de diferencia, más lejos está. Si se
 * rasca demasiado queda como el papel, y hay que volver a darle un baño de metal.
 */
export const ZONAS = ['punta', 'medio', 'base'] as const;
export type Zona = (typeof ZONAS)[number];
/** Crestas que gana o pierde la nota al rascar en cada sitio. */
export const RASCA: Record<Zona, number> = { punta: 4, medio: 1, base: -3 };

export interface EstadoLengueta {
  /** Crestas de diferencia con el diapasón: negativo, demasiado grave. */
  readonly desvio: number;
  /** Lo que aún se puede rascar antes de que se quede en nada. */
  readonly grosor: number;
}

export const LENGUETA_INICIAL: EstadoLengueta = { desvio: -5, grosor: 5 };
/** Más allá no se puede tocar. */
export const LIMITE = 7;

export const afinada = ({ desvio }: EstadoLengueta): boolean => desvio === 0;

export interface PasoLengueta {
  readonly estado: EstadoLengueta;
  /** Se ha quedado en nada: vuelve a empezar. */
  readonly gastada: boolean;
}

export function rascar(estado: EstadoLengueta, zona: Zona): PasoLengueta {
  if (afinada(estado)) return { estado, gastada: false };
  const desvio = estado.desvio + RASCA[zona];
  const grosor = estado.grosor - 1;
  if (desvio !== 0 && (grosor === 0 || Math.abs(desvio) > LIMITE)) {
    return { estado: LENGUETA_INICIAL, gastada: true };
  }
  return { estado: { desvio, grosor }, gastada: false };
}

export const planLengueta = (estado: EstadoLengueta): readonly Zona[] | null =>
  camino<EstadoLengueta, Zona>(estado, {
    acciones: () => ZONAS,
    aplicar: (e, zona) => rascar(e, zona).estado,
    resuelto: afinada,
    clave: ({ desvio, grosor }) => `${desvio}|${grosor}`,
  });
