import type * as Phaser from 'phaser';
import { hecho, type Partida } from '../logica/partida';
import { lampara, polvo } from './escenario';
import { pieza } from './piezas';

export interface DecoradoPuente {
  readonly tablero: Phaser.GameObjects.Image;
  /** Cierra el paso a la cámara hasta que se abre con la manivela. */
  readonly reja: Phaser.GameObjects.Image | null;
}

/** Escenario del puente. Lo comparten la exploración y el combate 2. */
export function montarPuente(scene: Phaser.Scene, partida: Partida): DecoradoPuente {
  pieza(scene, 0, 0, 'fondo_puente');
  const reja = hecho(partida, 'puerta') ? null : pieza(scene, 1208, 500, 'reja');
  if (reja) pieza(scene, 1208, 396, 'cajetin');
  // Sin Zancuda no hay quien sujete el tablero levadizo.
  const tablero = pieza(scene, 936, 506, 'puente').setAngle(partida.zancuda === 'seQueda' ? 0 : -82);
  const luz = partida.carcoma === 'seQueda';
  for (const [x, techo] of [
    [430, 0],
    [1000, 20],
  ] as const) {
    lampara(scene, x, techo, luz);
  }
  polvo(scene);
  return { tablero, reja };
}
