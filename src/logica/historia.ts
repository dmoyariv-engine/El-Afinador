import { DECISIONES, type Decision, type Hecho, type Opcion } from '../datos/aventura';
import { FAVORES, METAS, MISIONES, SABIDO, SIN_METAS, textoDe } from '../datos/textos';
import { hecho, lugarDe, pendientes, toca, type Partida } from './partida';

export interface Metas {
  /** A qué se va. No cambia hasta acabarlo: lo último que se ha empezado o, si no hay nada a medias, lo primero. */
  readonly ahora: string;
  /** Lo que se puede hacer donde está, si es otra cosa. */
  readonly aqui: string | null;
  /** Lo demás que ya está abierto, en sitios que conoce. */
  readonly tambien: readonly string[];
  /** Lo que no hace falta, pero alguien ha pedido. */
  readonly favores: readonly string[];
}

/** Cuándo se hizo lo último de una meta: -1 si no está empezada. */
const empezada = ({ hechos }: Partida, cosas: readonly string[]): number =>
  Math.max(...cosas.map((cual) => (hechos as readonly string[]).indexOf(cual)));

export function metas(partida: Partida): Metas {
  const faltan = pendientes(partida);
  const conocida = (cual: Hecho | Decision): boolean =>
    partida.visitadas.includes(lugarDe(partida, cual));
  const abiertas = METAS.map(({ texto, cosas }) => ({
    texto,
    quedan: cosas.filter((cual) => faltan.includes(cual)),
    desde: empezada(partida, cosas),
  })).filter(({ quedan }) => quedan.length > 0);
  const ahora = abiertas.reduce<(typeof abiertas)[number] | undefined>(
    (mejor, meta) => (mejor && mejor.desde >= meta.desde ? mejor : meta),
    undefined,
  );
  const aqui = abiertas.filter(({ quedan }) =>
    quedan.some((cual) => lugarDe(partida, cual) === partida.pantalla),
  );
  return {
    ahora: ahora?.texto ?? SIN_METAS,
    aqui: ahora && aqui.length && !aqui.includes(ahora) ? aqui[0]!.texto : null,
    tambien: abiertas
      .filter((meta) => meta !== ahora && meta.quedan.some(conocida))
      .map(({ texto }) => texto),
    favores: FAVORES.filter(({ cosas }) =>
      cosas.some((cual) => toca(partida, cual) && conocida(cual)),
    ).map(({ texto }) => texto),
  };
}

const cumplido = (partida: Partida, cual: Hecho | null): boolean =>
  cual === null || hecho(partida, cual);

/** Por qué se sigue adelante. */
export const mision = (partida: Partida): string =>
  MISIONES.filter(({ tras }) => cumplido(partida, tras)).at(-1)!.texto;

/** Lo que se sabe de la historia hasta ahora, por orden. */
export const sabido = (partida: Partida): readonly string[] =>
  SABIDO.filter(
    ({ tras, hasta }) => cumplido(partida, tras) && !(hasta && hecho(partida, hasta)),
  ).map(({ texto }) => texto);

export interface Decidido {
  readonly decision: Decision;
  readonly opcion: Opcion;
  readonly texto: string;
}

/** Lo que se ha decidido y en qué ha quedado. */
export const decidido = (partida: Partida): readonly Decidido[] =>
  (Object.keys(DECISIONES) as Decision[]).flatMap((decision) => {
    const opcion = partida[decision];
    return opcion ? [{ decision, opcion, texto: textoDe(decision, opcion).queda }] : [];
  });
