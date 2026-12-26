import { RESPUESTA_CORRECTA } from '../datos/gestos';
import {
  gestoVisible,
  pistas,
  posicionActual,
  puedeEscuchar,
  type Accion,
  type EstadoCombate,
} from './combate';

/**
 * Qué señalar a quien juega por primera vez. En la primera vuelta enseña a escuchar y a responder;
 * en el turno siguiente, a responder sin escuchar. Después devuelve null: ya sigue solo.
 */
export function sugerencia(estado: EstadoCombate): Accion | null {
  if (estado.resultado !== 'enCurso' || estado.turno > estado.patron.length) return null;
  const gesto = gestoVisible(estado) ?? pistas(estado)[posicionActual(estado)];
  if (gesto) return { tipo: 'responder', respuesta: RESPUESTA_CORRECTA[gesto] };
  return puedeEscuchar(estado) ? { tipo: 'escuchar' } : null;
}
