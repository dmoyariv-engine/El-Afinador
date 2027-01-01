import { DECISIONES, type Decision, type Hecho, type Opcion } from '../datos/aventura';
import { FAVORES, METAS, MISIONES, SABIDO, SIN_METAS, textoDe } from '../datos/textos';
import { hecho, lugarDe, pendientes, toca, type Partida } from './partida';

export interface Metas {
  /** A qué se va ahora: lo que se pueda hacer donde está; si no, lo que esté a medias; si no, lo primero. */
  readonly ahora: string;
  /** Lo demás que ya está abierto, en sitios que conoce. */
  readonly tambien: readonly string[];
  /** Lo que no hace falta, pero alguien ha pedido. */
  readonly favores: readonly string[];
}

/** Varias criaturas dan nombre a dos cosas: haberlas afinado y lo que se decidió después. */
const hecha = (partida: Partida, cual: Hecho | Decision): boolean =>
  (partida.hechos as readonly string[]).includes(cual) || !!partida[cual as Decision];

export function metas(partida: Partida): Metas {
  const faltan = pendientes(partida);
  const aqui = (cual: Hecho | Decision): boolean => lugarDe(partida, cual) === partida.pantalla;
  const conocida = (cual: Hecho | Decision): boolean =>
    partida.visitadas.includes(lugarDe(partida, cual));
  const abiertas = METAS.map(({ texto, cosas }) => ({
    texto,
    quedan: cosas.filter((cual) => faltan.includes(cual)),
    empezada: cosas.some((cual) => hecha(partida, cual)),
  })).filter(({ quedan }) => quedan.length > 0);
  const ahora =
    abiertas.find(({ quedan }) => quedan.some(aqui)) ??
    abiertas.find(({ empezada }) => empezada) ??
    abiertas[0];
  return {
    ahora: ahora?.texto ?? SIN_METAS,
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
