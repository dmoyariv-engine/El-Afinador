import * as Phaser from 'phaser';
import { ladoTactil } from '../movil/tactil';
import { ANCHO } from './piezas';

/** Zona que responde al dedo. Crece en pantallas pequeñas para no bajar de 48 px CSS. */
export function zonaTactil(
  scene: Phaser.Scene,
  x: number,
  y: number,
  ancho: number,
  alto = ancho,
): Phaser.GameObjects.Zone {
  const zona = scene.add.zone(x, y, ancho, alto).setInteractive();
  const ajustar = (): void => {
    const escala = scene.scale.displaySize.width / ANCHO;
    if (escala > 0) zona.setSize(ladoTactil(ancho, escala), ladoTactil(alto, escala));
  };
  ajustar();
  scene.scale.on(Phaser.Scale.Events.RESIZE, ajustar);
  // Al cerrar la escena también se destruyen sus zonas.
  zona.once(Phaser.GameObjects.Events.DESTROY, () => {
    scene.scale.off(Phaser.Scale.Events.RESIZE, ajustar);
  });
  return zona;
}
