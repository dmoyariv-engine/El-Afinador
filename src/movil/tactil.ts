export const LADO_TACTIL_CSS = 48;

/**
 * Lado de una zona táctil en unidades de juego. Crece cuando la pantalla es pequeña para que
 * nunca mida menos de 48 px CSS.
 * @param lado Lado deseado en unidades de juego.
 * @param escala Píxeles CSS que ocupa una unidad de juego.
 */
export function ladoTactil(lado: number, escala: number): number {
  return Math.max(lado, Math.ceil(LADO_TACTIL_CSS / escala));
}
