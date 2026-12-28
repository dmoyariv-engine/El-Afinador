import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { DECISIONES, type Decision, type Opcion } from '../datos/aventura';
import { Boton } from './Boton';
import { ALTO, ANCHO, borde, DENSIDAD, pieza, traerGrupo, type NombrePieza } from './piezas';
import { zonaTactil } from './zona';

/** Una viñeta por opción: enseña lo que pasará, sin texto. */
export async function elegir<D extends Decision>(
  scene: Phaser.Scene,
  decision: D,
): Promise<Opcion<D>> {
  await traerGrupo(scene, 'decisiones');
  const opciones: readonly Opcion<D>[] = DECISIONES[decision];
  const paso = opciones.length > 2 ? 412 : 536;
  const tamano = opciones.length > 2 ? 0.94 : 1.15;
  const lugar = (i: number): number =>
    borde(scene) + ANCHO / 2 + (i - (opciones.length - 1) / 2) * paso;

  const sombra = oscurecer(scene);
  const vinetas = opciones.map((opcion, i) => {
    const nombre = `vineta_${decision}_${opcion}` as NombrePieza;
    const vineta = pieza(scene, lugar(i), 360, nombre).setScale(0);
    scene.tweens.add({
      targets: vineta,
      scale: tamano / DENSIDAD,
      delay: 250 + i * 180,
      duration: 420,
      ease: 'Back.out',
    });
    return vineta;
  });
  // No se elige hasta ver todas: la decisión no se puede deshacer.
  await new Promise<void>((seguir) => scene.time.delayedCall(1200, seguir));
  const elegida = await new Promise<number>((resolver) => {
    const zonas = opciones.map((_, i) =>
      zonaTactil(scene, lugar(i), 360, paso - 40, 350).once(Phaser.Input.Events.POINTER_UP, () => {
        for (const zona of zonas) zona.destroy();
        resolver(i);
      }),
    );
  });
  sonido.efecto('acierto');
  vinetas.forEach((vineta, i) => {
    scene.tweens.add({
      targets: vineta,
      alpha: 0,
      scale: (i === elegida ? 1.5 : 0.8) / DENSIDAD,
      delay: i === elegida ? 350 : 0,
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
  return opciones[elegida]!;
}

/** Enseña en grande lo que va a pasar y pide un sí o un no: lo que viene no se puede deshacer. */
export async function confirmar(scene: Phaser.Scene, vineta: NombrePieza): Promise<boolean> {
  await traerGrupo(scene, 'decisiones');
  const centro = borde(scene) + ANCHO / 2;
  const sombra = oscurecer(scene).setInteractive();
  const imagen = pieza(scene, centro, 292, vineta).setScale(0);
  scene.tweens.add({
    targets: imagen,
    scale: 1.3 / DENSIDAD,
    duration: 380,
    ease: 'Back.out',
  });
  await new Promise<void>((seguir) => scene.time.delayedCall(400, seguir));
  const botones: Boton[] = [];
  const si = await new Promise<boolean>((resolver) => {
    for (const [lado, icono] of [
      [-1, 'cerrar'],
      [1, 'si'],
    ] as const) {
      botones.push(
        new Boton(scene, centro + lado * 130, 618, {
          icono,
          alPulsar: () => resolver(icono === 'si'),
        }),
      );
    }
  });
  sonido.efecto(si ? 'acierto' : 'boton');
  for (const boton of botones) boton.destroy();
  scene.tweens.add({
    targets: [sombra, imagen],
    alpha: 0,
    duration: 260,
    onComplete: () => {
      sombra.destroy();
      imagen.destroy();
    },
  });
  return si;
}

export function oscurecer(scene: Phaser.Scene): Phaser.GameObjects.Rectangle {
  const sombra = scene.add
    .rectangle(borde(scene) + ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.72)
    .setAlpha(0);
  scene.tweens.add({ targets: sombra, alpha: 1, duration: 300 });
  return sombra;
}
