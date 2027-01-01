import type * as Phaser from 'phaser';
import { hecho, type Partida } from '../logica/partida';
import { lampara, polvo } from './escenario';
import { DENSIDAD, pieza, resplandor } from './piezas';

export interface Taller {
  readonly cajones: readonly Phaser.GameObjects.Image[];
  /** Tapa la parte de arriba del mural, menos la punta que le falta. */
  readonly telaMural: Phaser.GameObjects.Image;
  /** Enciende la fragua y las lámparas. */
  encender(duracion: number): void;
}

/** El cajón del medio guarda el diapasón. */
export const CAJON_DIAPASON = 1;
/** En el de abajo, la aceitera. */
export const CAJON_ACEITERA = 2;
const TELA_MURAL = { x: 782, y: 112 };

/** Escenario del taller. Lo comparten la exploración y el combate 1. */
export function montarTaller(scene: Phaser.Scene, partida: Partida): Taller {
  pieza(scene, 0, 0, 'fondo_taller');
  const telaMural = pieza(scene, TELA_MURAL.x, TELA_MURAL.y, 'mural_tela');
  const cajones = [0, 1, 2].map((i) => pieza(scene, 310, 343 + i * 60, 'cajon'));
  if (hecho(partida, 'cajon')) abrirCajon(cajones[CAJON_DIAPASON]!);
  if (hecho(partida, 'aceitera')) abrirCajon(cajones[CAJON_ACEITERA]!);

  const llama = pieza(scene, 1010, 482, 'fuego');
  const brasas = resplandor(scene, 1010, 450, 210, 0xff9a3c).setAlpha(0.7);
  const fragua = scene.add.container(0, 0, [llama, brasas]).setAlpha(0);
  scene.tweens.add({
    targets: llama,
    scaleY: { from: 0.86 / DENSIDAD, to: 1.12 / DENSIDAD },
    duration: 170,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.inOut',
  });
  const luces = [lampara(scene, 450, 8, false), lampara(scene, 926, 0, false)];
  polvo(scene);

  const encender = (duracion: number): void => {
    scene.tweens.add({ targets: [fragua, ...luces], alpha: 1, duration: duracion });
  };
  if (partida.carcoma === 'seQueda') encender(0);
  return { cajones, telaMural, encender };
}

export function abrirCajon(cajon: Phaser.GameObjects.Image): void {
  cajon.setScale(1.08 / DENSIDAD).setY(cajon.y + 12);
}
