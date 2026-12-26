import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Destino } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import { ALTO, ANCHO, DENSIDAD, pieza } from './piezas';
import { zonaTactil } from './zona';

const OPCIONES: readonly { readonly destino: Destino; readonly x: number }[] = [
  { destino: 'seQueda', x: 372 },
  { destino: 'acompana', x: 908 },
];

/** Dos viñetas: la criatura se queda en el barrio o se marcha con el afinador. */
export async function elegirDestino(scene: Phaser.Scene, criatura: IdCriatura): Promise<Destino> {
  const sombra = scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.72).setAlpha(0);
  scene.tweens.add({ targets: sombra, alpha: 1, duration: 300 });
  const vinetas = OPCIONES.map(({ destino, x }, i) => {
    const vineta = pieza(scene, x, 360, `vineta_${criatura}_${destino}`).setScale(0);
    scene.tweens.add({
      targets: vineta,
      scale: 1.15 / DENSIDAD,
      delay: 250 + i * 180,
      duration: 420,
      ease: 'Back.out',
    });
    return vineta;
  });
  // No se elige hasta ver las dos: la decisión no se puede deshacer.
  await new Promise<void>((seguir) => scene.time.delayedCall(1000, seguir));
  const elegido = await tocarOpcion(scene);
  sonido.efecto('acierto');
  vinetas.forEach((vineta, i) => {
    const elegida = OPCIONES[i]!.destino === elegido;
    scene.tweens.add({
      targets: vineta,
      alpha: 0,
      scale: (elegida ? 1.5 : 0.8) / DENSIDAD,
      delay: elegida ? 350 : 0,
      duration: 350,
      onComplete: () => vineta.destroy(),
    });
  });
  scene.tweens.add({
    targets: sombra,
    alpha: 0,
    delay: 350,
    duration: 400,
    onComplete: () => sombra.destroy(),
  });
  return elegido;
}

function tocarOpcion(scene: Phaser.Scene): Promise<Destino> {
  return new Promise((resolver) => {
    const zonas = OPCIONES.map(({ destino, x }) =>
      zonaTactil(scene, x, 360, 440, 350).once(Phaser.Input.Events.POINTER_UP, () => {
        for (const zona of zonas) zona.destroy();
        resolver(destino);
      }),
    );
  });
}
