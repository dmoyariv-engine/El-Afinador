import type * as Phaser from 'phaser';
import { FINALES, type Final } from '../logica/partida';
import { finalesVistos } from '../movil/guardado';
import { DENSIDAD, pieza } from './piezas';

const PASO = 112;

/** Un medallón por final: los que faltan por ver están tapados. */
export function medallasFinales(
  scene: Phaser.Scene,
  x: number,
  y: number,
  escala: number,
  reciente: Final | null = null,
): Phaser.GameObjects.Container {
  const vistos = finalesVistos();
  const medallas = FINALES.map((final, i) => {
    const visto = vistos.includes(final);
    const medalla = pieza(scene, (i - 1) * PASO, 0, visto ? `final_${final}` : 'pista_oculta');
    if (final === reciente) {
      medalla.setScale(0);
      scene.tweens.add({
        targets: medalla,
        scale: 1.2 / DENSIDAD,
        delay: 600,
        duration: 600,
        ease: 'Back.out',
      });
    }
    return medalla;
  });
  return scene.add.container(x, y, medallas).setScale(escala);
}
