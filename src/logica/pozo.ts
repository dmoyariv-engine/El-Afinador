import { camino } from './busqueda';

/**
 * El pozo del viento. Se baja en una cesta colgada de una cuerda, y las polillas se la comen. Siempre
 * vuelan a la última lámpara que se aviva, y la cesta solo baja hasta donde hay luz. El aceite no da
 * para más de dos lámparas a la vez: al avivar otra, se apaga la más antigua. Con más aceite no se apagan,
 * la Guardiana puede alumbrar un piso sin que vayan hacia ella, y si por el pozo baja aire, arriba no hay
 * polilla que cruce de una pared a la otra.
 */
export interface Lampara {
  readonly lado: 'izquierda' | 'derecha';
  readonly nivel: number;
}

/** Una por nivel. La del nivel 0 está junto al torno. */
export const LAMPARAS: readonly Lampara[] = [
  { lado: 'izquierda', nivel: 0 },
  { lado: 'derecha', nivel: 1 },
  { lado: 'izquierda', nivel: 2 },
  { lado: 'derecha', nivel: 3 },
];
export const FONDO = LAMPARAS.length - 1;
const ENCENDIDAS = 2;
/** Hasta qué altura del vuelo las aparta de la cuerda el aire de arriba. */
const BRISA = 1.5;

export interface AyudasPozo {
  /** El nido se quedó en su tubo, y el aire que ya no pasa por él baja por aquí. */
  readonly brisa: boolean;
  /** Pisos que puede alumbrar la Guardiana en cada bajada. */
  readonly farol: number;
}

export interface EstadoPozo {
  /** Nivel de la cesta: 0 arriba, FONDO abajo. */
  readonly cesta: number;
  /** Lámparas encendidas, de la más antigua a la última que se avivó. Las polillas están en esa. */
  readonly encendidas: readonly number[];
  /** Las que se han llenado de aceite: ya no se apagan. */
  readonly llenas: readonly number[];
  /** Pisos que aún puede alumbrar la Guardiana, y si está alumbrando el de abajo. */
  readonly farol: number;
  readonly alumbrado: boolean;
  readonly ayudas: AyudasPozo;
}

export type AccionPozo =
  | { readonly tipo: 'avivar'; readonly lampara: number; readonly aceite?: boolean }
  | { readonly tipo: 'farol' }
  | { readonly tipo: 'bajar' };

/** 'comida': las polillas se han topado con la cuerda y todo vuelve a empezar. 'oscuro': no hay luz abajo. */
export type EfectoPozo = 'avivada' | 'alumbra' | 'baja' | 'llega' | 'oscuro' | 'comida' | 'nada';

export const SIN_AYUDAS: AyudasPozo = { brisa: false, farol: 0 };

export function iniciarPozo(ayudas = SIN_AYUDAS): EstadoPozo {
  return {
    cesta: 0,
    encendidas: [0],
    llenas: [],
    farol: ayudas.farol,
    alumbrado: false,
    ayudas,
  };
}

export function polillasEn({ encendidas }: EstadoPozo): number {
  return encendidas.at(-1)!;
}

/** Si vuelan de una pared a la otra pasan por el centro, donde está la cuerda. */
function tropiezan({ cesta, ayudas }: EstadoPozo, desde: number, hasta: number): boolean {
  const [a, b] = [LAMPARAS[desde]!, LAMPARAS[hasta]!];
  const altura = (a.nivel + b.nivel) / 2;
  return a.lado !== b.lado && altura <= cesta && !(ayudas.brisa && altura <= BRISA);
}

export function moverPozo(
  estado: EstadoPozo,
  accion: AccionPozo,
): { readonly estado: EstadoPozo; readonly efecto: EfectoPozo } {
  const { cesta, encendidas, alumbrado } = estado;
  const comida = { estado: iniciarPozo(estado.ayudas), efecto: 'comida' } as const;
  if (accion.tipo === 'avivar') {
    const { lampara } = accion;
    const antes = polillasEn(estado);
    const llenas =
      accion.aceite && !estado.llenas.includes(lampara)
        ? [...estado.llenas, lampara]
        : estado.llenas;
    if (lampara === antes) {
      return { estado: { ...estado, llenas }, efecto: 'nada' };
    }
    if (tropiezan(estado, antes, lampara)) return comida;
    const nuevas = [...encendidas.filter((l) => l !== lampara), lampara];
    // Se apaga la más antigua de las que no se han llenado.
    const cortas = nuevas.filter((l) => !llenas.includes(l));
    const apagada = cortas.length > ENCENDIDAS ? cortas[0] : undefined;
    return {
      estado: { ...estado, llenas, encendidas: nuevas.filter((l) => l !== apagada) },
      efecto: 'avivada',
    };
  }
  if (accion.tipo === 'farol') {
    if (alumbrado || estado.farol === 0 || cesta === FONDO) return { estado, efecto: 'nada' };
    return { estado: { ...estado, farol: estado.farol - 1, alumbrado: true }, efecto: 'alumbra' };
  }
  const abajo = cesta + 1;
  if (cesta === FONDO) return { estado, efecto: 'nada' };
  if (!alumbrado && !encendidas.some((l) => LAMPARAS[l]!.nivel === abajo)) {
    return { estado, efecto: 'oscuro' };
  }
  if (LAMPARAS[polillasEn(estado)]!.nivel === abajo) return comida;
  return {
    estado: { ...estado, cesta: abajo, alumbrado: false },
    efecto: abajo === FONDO ? 'llega' : 'baja',
  };
}

/** Con `aceite`, cuenta con que se llena cada lámpara que se aviva. */
export function planPozo(estado: EstadoPozo, aceite = false): readonly AccionPozo[] | null {
  return camino<EstadoPozo, AccionPozo>(estado, {
    acciones: () => [
      ...LAMPARAS.map((_, lampara) => ({ tipo: 'avivar', lampara, aceite }) as const),
      { tipo: 'farol' },
      { tipo: 'bajar' },
    ],
    aplicar: (e, accion) => moverPozo(e, accion).estado,
    resuelto: ({ cesta }) => cesta === FONDO,
    clave: JSON.stringify,
  });
}
