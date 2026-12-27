import type * as Phaser from 'phaser';
import { hecho, type Partida } from '../logica/partida';
import { lampara, polvo } from './escenario';
import { DENSIDAD, particulas, pieza, resplandor } from './piezas';

export interface DecoradoCamara {
  readonly registro: Phaser.GameObjects.Image;
  readonly tela: Phaser.GameObjects.Image;
  readonly nido: Phaser.GameObjects.Container;
}

export const REGISTRO = { x: 320, y: 390 };
export const NIDO = { x: 1010, y: 404 };

/** Nido con sus polluelos, que se asoman por turnos. El que faltaba solo está si se devolvió el huevo. */
export function montarNido(
  scene: Phaser.Scene,
  x: number,
  y: number,
  partida: Partida,
): Phaser.GameObjects.Container {
  const sitios = hecho(partida, 'consuelo') ? [-34, -11, 12, 35] : [-26, 2, 30];
  const polluelos = sitios.map((px, i) => {
    const polluelo = pieza(scene, px, -16, 'polluelo');
    scene.tweens.add({
      targets: polluelo,
      y: -28,
      duration: 260,
      yoyo: true,
      delay: i * 330,
      repeat: -1,
      repeatDelay: 900 + i * 240,
      ease: 'Sine.inOut',
    });
    return polluelo;
  });
  return scene.add.container(x, y, [...polluelos, pieza(scene, 0, 0, 'nido')]);
}

/** Escenario de la cámara. Lo comparten la exploración y el combate 3. */
export function montarCamara(scene: Phaser.Scene, partida: Partida): DecoradoCamara {
  pieza(scene, 0, 0, 'fondo_camara');
  for (const x of [500, 860]) lampara(scene, x, -40, partida.carcoma === 'seQueda');
  const nido = montarNido(scene, NIDO.x, NIDO.y, partida);
  const registro = pieza(scene, REGISTRO.x, REGISTRO.y, 'registro');
  const tela = pieza(scene, REGISTRO.x - 6, REGISTRO.y + 10, 'tela_registro');
  if (partida.vapor === 'organo') {
    // Los tubos ya respiran.
    resplandor(scene, NIDO.x, 330, 150).setAlpha(0.35);
    particulas(scene, 0, 0, 'vapor', {
      x: { min: 420, max: 900 },
      y: 300,
      lifespan: 2600,
      frequency: 420,
      speedY: { min: -46, max: -28 },
      scale: { start: 0.4 / DENSIDAD, end: 1.5 / DENSIDAD },
      alpha: { start: 0.45, end: 0 },
    });
  }
  polvo(scene);
  return { registro, tela, nido };
}
