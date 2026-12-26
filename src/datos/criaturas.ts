import type { Gesto } from './gestos';
import type { Herramienta } from './herramientas';

export type IdCriatura = 'carcoma' | 'zancuda' | 'guardiana';

export interface DatosCriatura {
  readonly id: IdCriatura;
  /** Gestos que repite en bucle, uno por turno. */
  readonly patron: readonly Gesto[];
  /** Herramientas que lleva el afinador en ese combate. */
  readonly herramientas: readonly Herramienta[];
  /** Cadena con la que el patrón se da la vuelta. */
  readonly invierteEn: number | null;
}

/** El combate 1 enseña lo básico: el diapasón se acaba de encontrar y aún no se usa. */
export const CARCOMA: DatosCriatura = {
  id: 'carcoma',
  patron: ['inflarse', 'aflojarse', 'chirriar'],
  herramientas: [],
  invierteEn: null,
};

export const ZANCUDA: DatosCriatura = {
  id: 'zancuda',
  patron: ['embestir', 'inflarse', 'chirriar', 'aflojarse'],
  herramientas: ['diapason', 'fuelle'],
  invierteEn: null,
};

export const GUARDIANA: DatosCriatura = {
  id: 'guardiana',
  patron: ['inflarse', 'chirriar', 'embestir', 'aflojarse'],
  herramientas: ['diapason', 'fuelle'],
  invierteEn: 2,
};

export const CRIATURAS: readonly DatosCriatura[] = [CARCOMA, ZANCUDA, GUARDIANA];
