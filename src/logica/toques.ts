/**
 * Los toques del patio. Una corneta tiene tres pistones, y cada uno que se aprieta baja la nota: el
 * primero, dos peldaños; el segundo, uno; el tercero, tres. El centinela da un toque y hay que contestar
 * con el contrario: donde él sube, se baja otro tanto.
 */
export const PISTONES = [2, 1, 3] as const;
export type Pistones = readonly [boolean, boolean, boolean];
export const SIN_APRETAR: Pistones = [false, false, false];
/** Peldaños que baja la corneta con todo apretado. */
export const HONDO = 6;

/** Cuánto baja la nota. */
export const nota = (pistones: Pistones): number =>
  PISTONES.reduce((suma, peldanos, i) => suma + (pistones[i] ? peldanos : 0), 0);

export const contestacion = (toque: number): number => HONDO - toque;

/** Los toques del centinela, cada vez más largos. */
export const TOQUES: readonly (readonly number[])[] = [
  [0, 5],
  [4, 1, 6],
  [2, 6, 0, 3],
];
/** Lo que se dicen todo el rato los dos soldados de la muralla: ahí está la regla. */
export const SALUDO: readonly (readonly [llama: number, contesta: number])[] = [
  [1, 5],
  [6, 0],
  [2, 4],
];

export interface EstadoToques {
  readonly ronda: number;
  /** Notas ya contestadas en esta ronda. */
  readonly dadas: number;
}

export const TOQUES_INICIALES: EstadoToques = { ronda: 0, dadas: 0 };

export const contestados = ({ ronda }: EstadoToques): boolean => ronda >= TOQUES.length;

export interface PasoToques {
  readonly estado: EstadoToques;
  readonly efecto: 'bien' | 'ronda' | 'pasa' | 'mal';
}

export function tocarCorneta(estado: EstadoToques, pistones: Pistones): PasoToques {
  const toque = TOQUES[estado.ronda];
  if (!toque) return { estado, efecto: 'pasa' };
  if (nota(pistones) !== contestacion(toque[estado.dadas]!)) {
    // Se empieza otra vez la ronda, no el diálogo entero.
    return { estado: { ...estado, dadas: 0 }, efecto: 'mal' };
  }
  const dadas = estado.dadas + 1;
  if (dadas < toque.length) return { estado: { ...estado, dadas }, efecto: 'bien' };
  const siguiente = { ronda: estado.ronda + 1, dadas: 0 };
  return { estado: siguiente, efecto: contestados(siguiente) ? 'pasa' : 'ronda' };
}

/** Pistones que dan la nota que toca ahora: los contrarios de los del centinela. */
export function pistonesPara(estado: EstadoToques): Pistones | null {
  const toque = TOQUES[estado.ronda];
  if (!toque) return null;
  const buscada = contestacion(toque[estado.dadas]!);
  for (let i = 0; i < 8; i++) {
    const pistones: Pistones = [(i & 1) > 0, (i & 2) > 0, (i & 4) > 0];
    if (nota(pistones) === buscada) return pistones;
  }
  return null;
}
