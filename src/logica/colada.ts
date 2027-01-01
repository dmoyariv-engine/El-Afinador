import { camino } from './busqueda';

/**
 * Fundición. Se vuelcan cazos de cobre o de estaño por dos canales. En cada cruce hay una paleta que manda
 * el metal a un lado, y después de pasar cambia al otro. La lengüeta sale de tres capas, una encima de
 * otra: si al molde llega la que no toca, se echa a perder y hay que vaciarlo. Quien ayude puede sujetar
 * una paleta para que no cambie.
 */
export type Metal = 'cobre' | 'estano';
export const METALES = ['cobre', 'estano'] as const;
export const CAPAS: readonly Metal[] = ['cobre', 'estano', 'cobre'];

/** A dónde da cada lado de una paleta: a otra paleta, al molde o al cubo de las sobras. */
export type Salida = number | 'molde' | 'cubo';

export interface DatosColada {
  readonly paletas: readonly { readonly izquierda: Salida; readonly derecha: Salida }[];
  /** Paleta en la que cae cada metal. */
  readonly bocas: Readonly<Record<Metal, number>>;
  /** Cuáles mandan a la derecha al empezar. */
  readonly inicio: readonly boolean[];
}

export const COLADA: DatosColada = {
  paletas: [
    { izquierda: 2, derecha: 3 },
    { izquierda: 3, derecha: 4 },
    { izquierda: 'cubo', derecha: 5 },
    { izquierda: 5, derecha: 6 },
    { izquierda: 6, derecha: 'cubo' },
    { izquierda: 'cubo', derecha: 'molde' },
    { izquierda: 'molde', derecha: 'cubo' },
  ],
  bocas: { cobre: 0, estano: 1 },
  inicio: [true, true, false, false, false, false, true],
};

export interface EstadoColada {
  /** Paletas que mandan a la derecha. */
  readonly derecha: readonly boolean[];
  readonly capas: number;
  /** Paleta sujeta: el metal pasa y ella no cambia. */
  readonly sujeta: number | null;
}

export type AccionColada =
  | { readonly tipo: 'volcar'; readonly metal: Metal }
  | { readonly tipo: 'sujetar'; readonly paleta: number | null };

export interface PasoColada {
  readonly estado: EstadoColada;
  /** Paletas por las que ha bajado, de arriba abajo. */
  readonly recorrido: readonly number[];
  readonly acaba: 'molde' | 'cubo' | null;
  readonly echada: 'capa' | 'estropeada' | null;
}

export const iniciarColada = (datos = COLADA): EstadoColada => ({
  derecha: datos.inicio,
  capas: 0,
  sujeta: null,
});

export const fundida = ({ capas }: EstadoColada): boolean => capas === CAPAS.length;

export function moverColada(
  estado: EstadoColada,
  accion: AccionColada,
  datos = COLADA,
): PasoColada {
  const nada: PasoColada = { estado, recorrido: [], acaba: null, echada: null };
  if (fundida(estado)) return nada;
  if (accion.tipo === 'sujetar') {
    return { ...nada, estado: { ...estado, sujeta: accion.paleta } };
  }
  const derecha = [...estado.derecha];
  const recorrido: number[] = [];
  let aqui: Salida = datos.bocas[accion.metal];
  while (typeof aqui === 'number') {
    recorrido.push(aqui);
    const paleta: DatosColada['paletas'][number] = datos.paletas[aqui]!;
    const lado: boolean = derecha[aqui]!;
    if (aqui !== estado.sujeta) derecha[aqui] = !lado;
    aqui = lado ? paleta.derecha : paleta.izquierda;
  }
  const buena = aqui === 'molde' && CAPAS[estado.capas] === accion.metal;
  return {
    estado: {
      ...estado,
      derecha,
      capas: aqui === 'cubo' ? estado.capas : buena ? estado.capas + 1 : 0,
    },
    recorrido,
    acaba: aqui,
    echada: aqui === 'cubo' ? null : buena ? 'capa' : 'estropeada',
  };
}

export function planColada(
  estado: EstadoColada,
  sujetando = false,
  datos = COLADA,
): readonly AccionColada[] | null {
  const volcar = METALES.map((metal) => ({ tipo: 'volcar', metal }) as const);
  const sujetar = [...datos.paletas.map((_, i) => i), null].map(
    (paleta) => ({ tipo: 'sujetar', paleta }) as const,
  );
  return camino<EstadoColada, AccionColada>(estado, {
    acciones: () => (sujetando ? [...volcar, ...sujetar] : volcar),
    aplicar: (e, accion) => moverColada(e, accion, datos).estado,
    resuelto: fundida,
    clave: ({ derecha, capas, sujeta }) => [derecha.map(Number).join(''), capas, sujeta].join('|'),
  });
}
