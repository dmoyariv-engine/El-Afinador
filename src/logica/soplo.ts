import { camino } from './busqueda';

/**
 * Calle de los Corchos. Los ronquidos de Carcoma bajan por una tubería con tres rejillas abiertas;
 * tapándolas todas, el aire llega hasta la cesta y la sube al balcón. Hay dos corchos para tres
 * rejillas: la de en medio solo la puede tapar el pie de una farola que da pasitos cuando se la golpea.
 */
export const REJILLAS = 3;
/** Rejilla que queda debajo de la farola en su sitio de en medio. */
export const REJILLA_FAROLA = 1;
const PASOS_FAROLA = 3;

export interface EstadoSoplo {
  /** Corchos que lleva el afinador. */
  readonly corchos: number;
  readonly tapadas: readonly boolean[];
  /** Sitio en el que pisa la farola: 0, 1 o 2. */
  readonly farola: number;
}

export type AccionSoplo =
  /** Pone un corcho en la rejilla o lo recupera. */
  { readonly tipo: 'corcho'; readonly rejilla: number } | { readonly tipo: 'farola' };

export const SOPLO_INICIAL: EstadoSoplo = { corchos: 2, tapadas: [false, false, false], farola: 0 };
export const SOPLO_RESUELTO: EstadoSoplo = { corchos: 0, tapadas: [true, false, true], farola: 1 };

export function cerrada({ tapadas, farola }: EstadoSoplo, rejilla: number): boolean {
  return tapadas[rejilla]! || (rejilla === REJILLA_FAROLA && farola === 1);
}

/** Cuántas rejillas aguantan el soplido: de eso depende lo que sube la cesta. */
export function fuerza(estado: EstadoSoplo): number {
  return estado.tapadas.filter((_, i) => cerrada(estado, i)).length;
}

export function moverSoplo(estado: EstadoSoplo, accion: AccionSoplo): EstadoSoplo {
  if (accion.tipo === 'farola') {
    const farola = (estado.farola + 1) % PASOS_FAROLA;
    // Al pisar una rejilla con corcho, el corcho sale disparado.
    return farola === 1 && estado.tapadas[REJILLA_FAROLA]
      ? { ...poner(estado, REJILLA_FAROLA, false), farola }
      : { ...estado, farola };
  }
  const { rejilla } = accion;
  if (rejilla === REJILLA_FAROLA && estado.farola === 1) return estado;
  if (estado.tapadas[rejilla]) return poner(estado, rejilla, false);
  return estado.corchos > 0 ? poner(estado, rejilla, true) : estado;
}

function poner(estado: EstadoSoplo, rejilla: number, si: boolean): EstadoSoplo {
  return {
    ...estado,
    corchos: estado.corchos + (si ? -1 : 1),
    tapadas: estado.tapadas.map((tapada, i) => (i === rejilla ? si : tapada)),
  };
}

export function planSoplo(estado: EstadoSoplo): readonly AccionSoplo[] | null {
  return camino<EstadoSoplo, AccionSoplo>(estado, {
    acciones: () => [
      ...Array.from({ length: REJILLAS }, (_, rejilla) => ({ tipo: 'corcho', rejilla }) as const),
      { tipo: 'farola' },
    ],
    aplicar: moverSoplo,
    resuelto: (e) => fuerza(e) === REJILLAS,
    clave: (e) => JSON.stringify([e.tapadas, e.farola]),
  });
}
