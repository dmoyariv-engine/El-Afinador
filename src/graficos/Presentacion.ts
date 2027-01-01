import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { IdCriatura } from '../datos/criaturas';
import { PRESENTACION, ROTULO } from '../datos/textos';
import { escribir, TINTAS } from './letra';
import { ALTO, ANCHO } from './piezas';
import { zonaTactil } from './zona';

const ENCIMA = 20;
const PLACA = { y: 500, ancho: 1010, alto: 356, fondo: 0x20150c, borde: 0x6b4a2a };
/** Para que el toque que ha traído hasta aquí no la cierre sin leerla. */
const SE_PUEDE_CERRAR_TRAS = 500;

/** Antes de cada combate: quién es, qué le ha pasado y qué hay que hacer. Se cierra al tocar. */
export async function presentar(scene: Phaser.Scene, criatura: IdCriatura): Promise<void> {
  const { nombre, quien, meta } = PRESENTACION[criatura];
  const sombra = scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.5);
  const y = (enPantalla: number): number => enPantalla - PLACA.y;
  const seguir = escribir(scene, 0, y(644), ROTULO.empezar, { tamano: 30, color: TINTAS.luz });
  const ficha = scene.add.container(ANCHO / 2, PLACA.y, [
    scene.add
      .rectangle(0, 0, PLACA.ancho, PLACA.alto, PLACA.fondo, 0.95)
      .setStrokeStyle(4, PLACA.borde),
    escribir(scene, 0, y(366), nombre, { tamano: 54, color: TINTAS.luz }),
    escribir(scene, 0, y(426), quien, { tamano: 31, ancho: PLACA.ancho - 50 }),
    escribir(scene, 0, y(502), ROTULO.hacer, { tamano: 27, color: TINTAS.gana }),
    escribir(scene, 0, y(552), meta, { tamano: 34, ancho: PLACA.ancho - 50 }),
    seguir,
  ]);
  for (const cosa of [sombra, ficha]) cosa.setDepth(ENCIMA);
  scene.tweens.add({ targets: sombra, alpha: { from: 0, to: 1 }, duration: 300 });
  scene.tweens.add({
    targets: ficha,
    alpha: { from: 0, to: 1 },
    y: { from: PLACA.y + 40, to: PLACA.y },
    duration: 360,
    ease: 'Back.out',
  });
  const zona = zonaTactil(scene, ANCHO / 2, ALTO / 2, ANCHO, ALTO).setDepth(ENCIMA + 1);
  await new Promise<void>((listo) => scene.time.delayedCall(SE_PUEDE_CERRAR_TRAS, listo));
  scene.tweens.add({ targets: seguir, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
  await new Promise<void>((listo) => zona.once(Phaser.Input.Events.POINTER_UP, () => listo()));
  sonido.efecto('boton');
  zona.destroy();
  scene.tweens.killTweensOf(seguir);
  scene.tweens.add({
    targets: [sombra, ficha],
    alpha: 0,
    duration: 220,
    onComplete: () => {
      sombra.destroy();
      ficha.destroy();
    },
  });
}
