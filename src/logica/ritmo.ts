import { camino } from './busqueda';

/**
 * Sala de los Entonadores. Tres hermanos mueven cada uno su fuelle al ritmo de una rueda, y el aire
 * de cada uno tarda más o menos en llegar según lo largo que sea su tubo. Para levantar la compuerta
 * las tres bocanadas tienen que llegar juntas: primero hay que darles el mismo ritmo, repartiendo bien
 * las ruedas, y después hacer que empiecen cada uno a su hora.
 */
export const HERMANOS = ['mediano', 'mayor', 'pequeno'] as const;

/** Lo que tarda cada uno en dar un golpe con la rueda más pequeña: el pequeño es el más rápido. */
const CALMA: readonly number[] = [2, 3, 1];
/** Tamaño de las ruedas. */
export const RUEDAS: readonly number[] = [2, 3, 6];
/** Golpes que pasan desde que cada uno aprieta hasta que su aire llega a la compuerta. */
export const TUBOS: readonly number[] = [3, 1, 4];
export const COMPAS = 6;

export interface EstadoRitmo {
  /** Rueda (índice de RUEDAS) que mueve a cada hermano. */
  readonly ruedas: readonly number[];
  /** Golpe del compás en el que empieza cada uno. */
  readonly entradas: readonly number[];
}

export type AccionRitmo =
  | { readonly tipo: 'cambiar'; readonly uno: number; readonly otro: number }
  /** Empieza un golpe más tarde. */
  | { readonly tipo: 'retrasar'; readonly hermano: number };

export const RITMO_INICIAL: EstadoRitmo = { ruedas: [2, 1, 0], entradas: [0, 3, 1] };

/** Cada cuántos golpes aprieta un hermano. */
export function periodo({ ruedas }: EstadoRitmo, hermano: number): number {
  return CALMA[hermano]! * RUEDAS[ruedas[hermano]!]!;
}

/** Si aprieta en este golpe. */
export function aprieta(estado: EstadoRitmo, hermano: number, golpe: number): boolean {
  const cada = periodo(estado, hermano);
  return (((golpe - estado.entradas[hermano]!) % cada) + cada) % cada === 0;
}

/** Golpe del compás en el que llega el aire de cada uno. */
export function llegadas(estado: EstadoRitmo): readonly number[] {
  return estado.entradas.map((entrada, i) => (entrada + TUBOS[i]!) % COMPAS);
}

export function mismoRitmo(estado: EstadoRitmo): boolean {
  return HERMANOS.every((_, i) => periodo(estado, i) === COMPAS);
}

export function acompasados(estado: EstadoRitmo): boolean {
  return mismoRitmo(estado) && new Set(llegadas(estado)).size === 1;
}

export function moverRitmo(estado: EstadoRitmo, accion: AccionRitmo): EstadoRitmo {
  if (accion.tipo === 'retrasar') {
    return {
      ...estado,
      entradas: estado.entradas.map((e, i) => (i === accion.hermano ? (e + 1) % COMPAS : e)),
    };
  }
  const { uno, otro } = accion;
  const ruedas = [...estado.ruedas];
  [ruedas[uno], ruedas[otro]] = [ruedas[otro]!, ruedas[uno]!];
  return { ...estado, ruedas };
}

export function planRitmo(estado: EstadoRitmo): readonly AccionRitmo[] | null {
  return camino<EstadoRitmo, AccionRitmo>(estado, {
    acciones: () => [
      ...([
        [0, 1],
        [0, 2],
        [1, 2],
      ] as const).map(([uno, otro]) => ({ tipo: 'cambiar', uno, otro }) as const),
      ...HERMANOS.map((_, hermano) => ({ tipo: 'retrasar', hermano }) as const),
    ],
    aplicar: moverRitmo,
    resuelto: acompasados,
    clave: JSON.stringify,
  });
}
