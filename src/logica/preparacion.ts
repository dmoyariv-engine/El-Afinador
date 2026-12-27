import type { IdCompanero } from '../datos/companeros';
import type { Habilidad } from '../datos/habilidades';
import type { Herramienta } from '../datos/herramientas';

/** Con qué se llega a un combate. Todos se pueden ganar sin nada de esto. */
export interface Preparacion {
  readonly herramientas?: readonly Herramienta[];
  /** Una vez por cada vez que aparecen. */
  readonly companeros?: readonly IdCompanero[];
  readonly habilidades?: readonly Habilidad[];
  readonly templeExtra?: number;
}

/** Turnos que Carcoma aguanta plantada en un sitio. */
export const TURNOS_PLANTADA = 3;

/** Carcoma, sentada en un sitio del tablero: mientras dure, allí no pasa nada malo. */
export interface Plantada {
  readonly sitio: number;
  readonly turnos: number;
}

export const plantar = (sitio: number): Plantada => ({ sitio, turnos: TURNOS_PLANTADA });

/** Lo que queda de ella al terminar un turno. */
export const cansar = (plantada: Plantada | null): Plantada | null =>
  plantada && plantada.turnos > 1 ? { ...plantada, turnos: plantada.turnos - 1 } : null;

/** Quita de una lista una sola vez lo que se acaba de usar. */
export function gastarUno<T>(lista: readonly T[], cual: T): readonly T[] {
  const sitio = lista.indexOf(cual);
  return sitio < 0 ? lista : lista.filter((_, i) => i !== sitio);
}

/** Hasta cuántos sitios llega con una acción. */
export const alcance = (habilidades: readonly Habilidad[]): number =>
  habilidades.includes('zancada') ? 2 : 1;
