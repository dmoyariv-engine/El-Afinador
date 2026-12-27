import type * as Phaser from 'phaser';
import type { Signo } from '../datos/aventura';
import { DENSIDAD, pieza } from './piezas';

const RAYA = 15;

/** Signo de una campana con tantas rayas de tiza debajo como lugar ocupa en el orden. */
export function signoConOrden(
  scene: Phaser.Scene,
  x: number,
  y: number,
  signo: Signo,
  lugar: number,
): Phaser.GameObjects.Container {
  const rayas = Array.from({ length: lugar }, (_, i) =>
    pieza(scene, (i - (lugar - 1) / 2) * RAYA, 54, 'palote').setScale(0.85 / DENSIDAD),
  );
  return scene.add.container(x, y, [pieza(scene, 0, 0, `signo_${signo}`), ...rayas]);
}
