import type * as Phaser from 'phaser';
import { ajustes, vibrar } from '../movil/ajustes';

/** Sacude la cámara y el móvil, según los ajustes. */
export function sacudir(scene: Phaser.Scene, ms: number, fuerza: number): void {
  vibrar(Math.min(ms * 0.3, 90));
  if (!ajustes().menosMovimiento) scene.cameras.main.shake(ms, fuerza);
}
