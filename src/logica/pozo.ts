import { camino } from './busqueda';

/**
 * El pozo del viento. Se baja en una cesta colgada de una cuerda, y las polillas se la comen. Siempre
 * vuelan a la última lámpara que se aviva, y la cesta solo baja hasta donde hay luz. El aceite no da
 * para más de dos lámparas a la vez: al avivar otra, se apaga la más antigua.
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

export interface EstadoPozo {
  /** Nivel de la cesta: 0 arriba, FONDO abajo. */
  readonly cesta: number;
  /** Lámparas encendidas, de la más antigua a la última que se avivó. Las polillas están en esa. */
  readonly encendidas: readonly number[];
}

export type AccionPozo =
  | { readonly tipo: 'avivar'; readonly lampara: number }
  | { readonly tipo: 'bajar' };

/** 'comida': las polillas se han topado con la cuerda y todo vuelve a empezar. 'oscuro': no hay luz abajo. */
export type EfectoPozo = 'avivada' | 'baja' | 'llega' | 'oscuro' | 'comida' | 'nada';

export const POZO_INICIAL: EstadoPozo = { cesta: 0, encendidas: [0] };

export function polillasEn({ encendidas }: EstadoPozo): number {
  return encendidas.at(-1)!;
}

/** Si vuelan de una pared a la otra pasan por el centro, donde está la cuerda. */
function tropiezan(cesta: number, desde: number, hasta: number): boolean {
  const [a, b] = [LAMPARAS[desde]!, LAMPARAS[hasta]!];
  return a.lado !== b.lado && (a.nivel + b.nivel) / 2 <= cesta;
}

export function moverPozo(
  estado: EstadoPozo,
  accion: AccionPozo,
): { readonly estado: EstadoPozo; readonly efecto: EfectoPozo } {
  const { cesta, encendidas } = estado;
  const comida = { estado: POZO_INICIAL, efecto: 'comida' } as const;
  if (accion.tipo === 'avivar') {
    const { lampara } = accion;
    const antes = polillasEn(estado);
    if (lampara === antes) return { estado, efecto: 'nada' };
    if (tropiezan(cesta, antes, lampara)) return comida;
    const nuevas = [...encendidas.filter((l) => l !== lampara), lampara].slice(-ENCENDIDAS);
    return { estado: { cesta, encendidas: nuevas }, efecto: 'avivada' };
  }
  const abajo = cesta + 1;
  if (cesta === FONDO) return { estado, efecto: 'nada' };
  if (!encendidas.some((l) => LAMPARAS[l]!.nivel === abajo)) return { estado, efecto: 'oscuro' };
  if (LAMPARAS[polillasEn(estado)]!.nivel === abajo) return comida;
  return { estado: { cesta: abajo, encendidas }, efecto: abajo === FONDO ? 'llega' : 'baja' };
}

export function planPozo(estado: EstadoPozo): readonly AccionPozo[] | null {
  return camino<EstadoPozo, AccionPozo>(estado, {
    acciones: () => [
      ...LAMPARAS.map((_, lampara) => ({ tipo: 'avivar', lampara }) as const),
      { tipo: 'bajar' },
    ],
    aplicar: (e, accion) => moverPozo(e, accion).estado,
    resuelto: ({ cesta }) => cesta === FONDO,
    clave: JSON.stringify,
  });
}
