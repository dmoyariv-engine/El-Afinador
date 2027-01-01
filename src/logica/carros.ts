import { camino } from './busqueda';

/**
 * Plaza de los Fuelles. El suelo es la barriga de alguien que duerme: cuando inspira se inclina hacia
 * un lado y cuando espira, hacia el otro. Dos carros ruedan cuesta abajo hasta topar con una cuña, con
 * el otro carro o con el final de los raíles. Hay que dejar uno encima de cada losa. Carcoma puede frenar
 * un carro, y la cuña de hierro se clava en cualquier junta, no solo en las grietas.
 */
export interface DatosCarros {
  /** Sitios de la vía. */
  readonly sitios: number;
  readonly carros: readonly number[];
  /** Sitios con una losa que se hunde. */
  readonly losas: readonly number[];
  /** Grietas donde entra una cuña: la grieta g está entre el sitio g y el g + 1. */
  readonly grietas: readonly number[];
  readonly cunas: number;
}

export const PLAZA: DatosCarros = {
  sitios: 7,
  carros: [3, 4],
  losas: [1, 4],
  grietas: [1, 4, 5],
  cunas: 2,
};

export interface AyudasCarros {
  readonly carcoma: boolean;
  readonly hierro: boolean;
}

export interface EstadoCarros {
  readonly datos: DatosCarros;
  readonly ayudas: AyudasCarros;
  readonly carros: readonly number[];
  /** Grietas con una cuña puesta. */
  readonly puestas: readonly number[];
  /** Lo próximo que hará al darle una palmada. */
  readonly aliento: Aliento;
  /** Carro que sujeta Carcoma: no rueda. */
  readonly frenado: number | null;
  /** Junta en la que está clavada la cuña de hierro. */
  readonly hierro: number | null;
}

/** Al inspirar los carros ruedan hacia la izquierda; al espirar, hacia la derecha. */
export type Aliento = 'inspira' | 'espira';
export type AccionCarros =
  | { readonly tipo: 'respirar' }
  /** Pone una cuña en la grieta o la recupera. */
  | { readonly tipo: 'cuna'; readonly grieta: number }
  /** Carcoma sujeta un carro, o lo suelta si ya era ese. */
  | { readonly tipo: 'frenar'; readonly carro: number }
  /** Clava la cuña de hierro en una junta, o la arranca si ya estaba allí. */
  | { readonly tipo: 'hierro'; readonly junta: number };

export const contrario = (aliento: Aliento): Aliento =>
  aliento === 'inspira' ? 'espira' : 'inspira';

export function iniciarCarros(
  ayudas: AyudasCarros = { carcoma: false, hierro: false },
  datos = PLAZA,
): EstadoCarros {
  return {
    datos,
    ayudas,
    carros: datos.carros,
    puestas: [],
    aliento: 'inspira',
    frenado: null,
    hierro: null,
  };
}

/** Entre un sitio de la vía y el siguiente. */
export const juntas = ({ sitios }: DatosCarros): readonly number[] =>
  Array.from({ length: sitios - 1 }, (_, i) => i);

export function cunasLibres({ datos, puestas }: EstadoCarros): number {
  return datos.cunas - puestas.length;
}

/** Todas las losas están pisadas. */
export function pisadas({ datos, carros }: EstadoCarros): boolean {
  return datos.losas.every((losa) => carros.includes(losa));
}

export function moverCarros(estado: EstadoCarros, accion: AccionCarros): EstadoCarros {
  const { datos, carros, puestas, aliento } = estado;
  if (accion.tipo === 'cuna') {
    const { grieta } = accion;
    if (grieta === estado.hierro) return estado;
    if (puestas.includes(grieta)) {
      return { ...estado, puestas: puestas.filter((g) => g !== grieta) };
    }
    return datos.grietas.includes(grieta) && cunasLibres(estado) > 0
      ? { ...estado, puestas: [...puestas, grieta].sort((a, b) => a - b) }
      : estado;
  }
  if (accion.tipo === 'frenar') {
    if (!estado.ayudas.carcoma) return estado;
    return { ...estado, frenado: estado.frenado === accion.carro ? null : accion.carro };
  }
  if (accion.tipo === 'hierro') {
    const { junta } = accion;
    if (!estado.ayudas.hierro || puestas.includes(junta)) return estado;
    return { ...estado, hierro: estado.hierro === junta ? null : junta };
  }
  const paso = aliento === 'inspira' ? -1 : 1;
  const nuevos = [...carros];
  // Primero rueda el que va delante: el otro puede toparse con él.
  const orden = carros.map((_, i) => i).sort((a, b) => (carros[b]! - carros[a]!) * paso);
  for (const i of orden) {
    if (i === estado.frenado) continue;
    for (;;) {
      const en = nuevos[i]!;
      const a = en + paso;
      if (a < 0 || a >= datos.sitios || nuevos.includes(a)) break;
      const junta = Math.min(en, a);
      if (puestas.includes(junta) || estado.hierro === junta) break;
      nuevos[i] = a;
    }
  }
  return { ...estado, carros: nuevos, aliento: contrario(aliento) };
}

export function planCarros(estado: EstadoCarros): readonly AccionCarros[] | null {
  return camino<EstadoCarros, AccionCarros>(estado, {
    acciones: ({ datos, ayudas }) => [
      { tipo: 'respirar' },
      ...datos.grietas.map((grieta) => ({ tipo: 'cuna', grieta }) as const),
      ...(ayudas.carcoma
        ? datos.carros.map((_, carro) => ({ tipo: 'frenar', carro }) as const)
        : []),
      ...(ayudas.hierro ? juntas(datos).map((junta) => ({ tipo: 'hierro', junta }) as const) : []),
    ],
    aplicar: moverCarros,
    resuelto: pisadas,
    clave: (e) => JSON.stringify([e.carros, e.puestas, e.aliento, e.frenado, e.hierro]),
  });
}
