import { camino } from './busqueda';

/**
 * La tuba de la banda, atascada. Con el fuelle se empuja el atasco, pero solo pasa por un pistón apretado,
 * y si hay otro apretado el aire se escapa por él. Los pistones están duros: cada uno arrastra a los de al
 * lado, que suben si estaban abajo y bajan si estaban arriba.
 */
export interface EstadoTuba {
  /** Verdadero si está apretado. */
  readonly pistones: readonly [boolean, boolean, boolean];
  /** Pistón en el que está parado el atasco; con 3 ya ha salido. */
  readonly atasco: number;
}

export type AccionTuba =
  { readonly tipo: 'piston'; readonly cual: number } | { readonly tipo: 'soplar' };

export interface PasoTuba {
  readonly estado: EstadoTuba;
  /** Con qué pistones se escapa el aire, si se escapa. */
  readonly fugas: readonly number[];
  readonly avanza: boolean;
}

export const TUBA_INICIAL: EstadoTuba = { pistones: [false, false, false], atasco: 0 };

/** Los que se mueven al tocar uno. */
const arrastra = (cual: number, otro: number): boolean => Math.abs(cual - otro) <= 1;

export const destapada = ({ atasco }: EstadoTuba): boolean => atasco >= 3;

export function moverTuba(estado: EstadoTuba, accion: AccionTuba): PasoTuba {
  const { pistones, atasco } = estado;
  if (destapada(estado)) return { estado, fugas: [], avanza: false };
  if (accion.tipo === 'piston') {
    const nuevos = pistones.map((bajo, i) =>
      arrastra(accion.cual, i) ? !bajo : bajo,
    ) as unknown as EstadoTuba['pistones'];
    return { estado: { ...estado, pistones: nuevos }, fugas: [], avanza: false };
  }
  const fugas = [0, 1, 2].filter((i) => i !== atasco && pistones[i]);
  const avanza = pistones[atasco]! && !fugas.length;
  return { estado: avanza ? { ...estado, atasco: atasco + 1 } : estado, fugas, avanza };
}

export function planTuba(estado: EstadoTuba): readonly AccionTuba[] | null {
  return camino<EstadoTuba, AccionTuba>(estado, {
    acciones: () => [
      { tipo: 'soplar' },
      ...[0, 1, 2].map((cual) => ({ tipo: 'piston', cual }) as const),
    ],
    aplicar: (e, accion) => moverTuba(e, accion).estado,
    resuelto: destapada,
    clave: ({ pistones, atasco }) => `${pistones.map(Number).join('')}|${atasco}`,
  });
}
