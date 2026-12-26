import type * as Phaser from 'phaser';
import type { Partida } from '../logica/partida';
import { lampara, polvo } from './escenario';
import { pieza } from './piezas';

/** Escenario del puente. Lo comparten la exploración y el combate 2. Devuelve el tablero levadizo. */
export function montarPuente(scene: Phaser.Scene, partida: Partida): Phaser.GameObjects.Image {
  pieza(scene, 0, 0, 'fondo_puente');
  const tablero = pieza(scene, 936, 506, 'puente').setAngle(partida.zancuda ? 0 : -82);
  const luz = partida.carcoma === 'seQueda';
  for (const [x, techo] of [
    [430, 0],
    [1000, 20],
  ] as const) {
    lampara(scene, x, techo, luz);
  }
  polvo(scene);
  return tablero;
}
