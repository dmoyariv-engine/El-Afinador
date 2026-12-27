import { camino } from './busqueda';
import { contrario, type Aliento } from './carros';

/**
 * El aljibe. Cuatro columnas de agua se comunican por tres llaves. Quien duerme debajo tira del agua
 * al inspirar y la empuja al espirar: por cada llave abierta pasa una medida, hacia la izquierda o
 * hacia la derecha. Hay que dejar las cuatro a la misma altura. Si la Aguadora tiene su cubo, lleva dos
 * medidas de donde sea a donde sea.
 */
export const LLENA = 6;
export const NIVELES_INICIALES: readonly number[] = [5, 0, 0, 3];

export interface EstadoColumnas {
  readonly niveles: readonly number[];
  /** Llaves abiertas: la llave i une las columnas i e i + 1. */
  readonly abiertas: readonly boolean[];
  /** Lo próximo que hará al darle una palmada. */
  readonly aliento: Aliento;
  /** Viajes que le quedan al cubo, y de qué columna es el agua que lleva dentro. */
  readonly viajes: number;
  readonly cubo: number | null;
}

/** Viajes que da la Aguadora antes de cansarse. */
export const VIAJES = 2;

export type AccionColumnas =
  | { readonly tipo: 'respirar' }
  | { readonly tipo: 'llave'; readonly llave: number }
  /** Llena el cubo en una columna, o lo vacía en ella si ya estaba lleno. */
  | { readonly tipo: 'cubo'; readonly columna: number };

export function iniciarColumnas(conCubo = false): EstadoColumnas {
  return {
    niveles: NIVELES_INICIALES,
    abiertas: NIVELES_INICIALES.slice(1).map(() => false),
    aliento: 'inspira',
    viajes: conCubo ? VIAJES : 0,
    cubo: null,
  };
}

/** De dónde a dónde pasa el agua en la próxima respiración. */
export function corrientes({
  niveles,
  abiertas,
  aliento,
}: EstadoColumnas): readonly (readonly [de: number, a: number])[] {
  return abiertas.flatMap((abierta, i) => {
    const [de, a] = aliento === 'inspira' ? [i + 1, i] : [i, i + 1];
    return abierta && niveles[de]! > 0 && niveles[a]! < LLENA ? [[de, a] as const] : [];
  });
}

export function igualadas({ niveles, cubo }: EstadoColumnas): boolean {
  return cubo === null && new Set(niveles).size === 1;
}

export function moverColumnas(estado: EstadoColumnas, accion: AccionColumnas): EstadoColumnas {
  if (accion.tipo === 'llave') {
    return {
      ...estado,
      abiertas: estado.abiertas.map((abierta, i) => (i === accion.llave ? !abierta : abierta)),
    };
  }
  const niveles = [...estado.niveles];
  if (accion.tipo === 'cubo') {
    const { columna } = accion;
    if (estado.cubo === null) {
      if (estado.viajes === 0 || niveles[columna] === 0) return estado;
      niveles[columna]!--;
      return { ...estado, niveles, cubo: columna };
    }
    if (niveles[columna] === LLENA) return estado;
    niveles[columna]!++;
    // Devolverla a su sitio no cuenta como viaje.
    const viajes = estado.viajes - (columna === estado.cubo ? 0 : 1);
    return { ...estado, niveles, viajes, cubo: null };
  }
  for (const [de, a] of corrientes(estado)) {
    niveles[de]!--;
    niveles[a]!++;
  }
  return { ...estado, niveles, aliento: contrario(estado.aliento) };
}

export function planColumnas(estado: EstadoColumnas): readonly AccionColumnas[] | null {
  return camino<EstadoColumnas, AccionColumnas>(estado, {
    acciones: ({ abiertas, niveles, viajes }) => [
      { tipo: 'respirar' },
      ...abiertas.map((_, llave) => ({ tipo: 'llave', llave }) as const),
      ...(viajes ? niveles.map((_, columna) => ({ tipo: 'cubo', columna }) as const) : []),
    ],
    aplicar: moverColumnas,
    resuelto: igualadas,
    clave: JSON.stringify,
  });
}
