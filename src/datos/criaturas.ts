import type { Gesto } from './gestos';

export interface DatosCriatura {
  readonly id: string;
  /** Gestos que repite en bucle, uno por turno. */
  readonly patron: readonly Gesto[];
}

export const CARCOMA: DatosCriatura = {
  id: 'carcoma',
  patron: ['inflarse', 'aflojarse', 'chirriar'],
};

export const CRIATURAS: readonly DatosCriatura[] = [CARCOMA];
