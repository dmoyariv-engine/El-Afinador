import { camino } from './busqueda';

/**
 * Palomar. Pío se ha metido por los agujeros de la torre con el diapasón en el pico. Los agujeros están
 * unidos por tubos: cada vez que el afinador hace algo, Pío sale por el tubo que queda más a la derecha
 * del que ha traído. No entra en un agujero tapado. Hay que llevarlo hasta el agujero de abajo, donde el
 * afinador espera con el gorro abierto.
 */
export interface DatosPalomar {
  /** Agujeros unidos a cada uno, en el orden de las agujas del reloj. */
  readonly tubos: readonly (readonly number[])[];
  readonly pio: number;
  /** De dónde viene. */
  readonly viene: number;
  readonly tapas: number;
  /** El agujero junto al que espera el afinador. No se puede tapar. */
  readonly gorro: number;
}

export interface EstadoPalomar {
  readonly pio: number;
  readonly viene: number;
  readonly tapados: readonly number[];
  readonly tapas: number;
}

export type AccionPalomar =
  /** Pone una tapa, o la quita si ya estaba. */
  | { readonly tipo: 'tapa'; readonly en: number }
  /** Da una palmada: Pío echa a volar y nada más. */
  | { readonly tipo: 'palmada' }
  /** Quieto como una estatua: Pío se fía y se queda donde está. */
  | { readonly tipo: 'quieto'; readonly en: number };

/** Nueve agujeros en tres filas de tres, contados como se lee. */
export const PALOMAR: DatosPalomar = {
  tubos: [
    [1, 4, 3],
    [2, 4, 0],
    [4, 1],
    [0, 7, 6],
    [0, 1, 2, 7],
    [8, 7],
    [3, 7],
    [3, 4, 5, 8, 6],
    [5, 7],
  ],
  pio: 6,
  viene: 3,
  tapas: 1,
  gorro: 8,
};

export const iniciarPalomar = (tapasDeMas = 0, datos = PALOMAR): EstadoPalomar => ({
  pio: datos.pio,
  viene: datos.viene,
  tapados: [],
  tapas: datos.tapas + tapasDeMas,
});

/** Por dónde saldrá Pío ahora, o null si no tiene por dónde. */
export function huida(estado: EstadoPalomar, datos = PALOMAR): number | null {
  const { pio, viene, tapados } = estado;
  if (pio === datos.gorro) return null;
  const tubos = datos.tubos[pio]!;
  const desde = tubos.indexOf(viene);
  // Da la vuelta por donde ha venido solo si no le queda otra.
  for (let i = 1; i <= tubos.length; i++) {
    const a = tubos[(desde + i) % tubos.length]!;
    if (!tapados.includes(a)) return a;
  }
  return null;
}

export const atrapado = ({ pio }: EstadoPalomar, datos = PALOMAR): boolean => pio === datos.gorro;

export const libres = ({ tapas, tapados }: EstadoPalomar): number => tapas - tapados.length;

export function puedeTapar(estado: EstadoPalomar, en: number, datos = PALOMAR): boolean {
  if (estado.tapados.includes(en)) return true;
  return en !== estado.pio && en !== datos.gorro && libres(estado) > 0;
}

const alternarTapa = (estado: EstadoPalomar, en: number): EstadoPalomar => ({
  ...estado,
  tapados: estado.tapados.includes(en)
    ? estado.tapados.filter((otro) => otro !== en)
    : [...estado.tapados, en].sort((a, b) => a - b),
});

export function moverPalomar(
  estado: EstadoPalomar,
  accion: AccionPalomar,
  datos = PALOMAR,
): EstadoPalomar {
  if (atrapado(estado, datos)) return estado;
  if (accion.tipo !== 'palmada' && !puedeTapar(estado, accion.en, datos)) return estado;
  const nuevo = accion.tipo === 'palmada' ? estado : alternarTapa(estado, accion.en);
  const a = huida(nuevo, datos);
  if (a === null || accion.tipo === 'quieto') return nuevo;
  return { ...nuevo, pio: a, viene: nuevo.pio };
}

/** Pasos para llevarlo hasta el gorro. */
export function planPalomar(
  estado: EstadoPalomar,
  datos = PALOMAR,
  conQuieto = false,
): readonly AccionPalomar[] | null {
  const agujeros = datos.tubos.map((_, i) => i);
  return camino<EstadoPalomar, AccionPalomar>(estado, {
    acciones: (e) => [
      ...agujeros
        .filter((en) => puedeTapar(e, en, datos))
        .flatMap((en) => [
          { tipo: 'tapa', en } as const,
          ...(conQuieto ? [{ tipo: 'quieto', en } as const] : []),
        ]),
      { tipo: 'palmada' },
    ],
    aplicar: (e, accion) => moverPalomar(e, accion, datos),
    resuelto: (e) => atrapado(e, datos),
    clave: ({ pio, viene, tapados }) => [pio, viene, tapados].join('|'),
  });
}
