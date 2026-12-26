import * as Phaser from 'phaser';

/** Convierte pares [x, y] en los vectores que piden los polígonos de Phaser. */
export function puntos(...pares: readonly (readonly [number, number])[]): Phaser.Math.Vector2[] {
  return pares.map(([x, y]) => new Phaser.Math.Vector2(x, y));
}
