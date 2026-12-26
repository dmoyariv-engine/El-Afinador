import * as Phaser from 'phaser';
import { pieza } from './piezas';

/** El protagonista: diminuto, con gorro y caja de herramientas. El origen está entre las botas. */
export class Afinador extends Phaser.GameObjects.Container {
  private readonly figura: Phaser.GameObjects.Container;
  private readonly brazo: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const cabeza = pieza(scene, 0, -85, 'afinador_cabeza');
    const bufanda = pieza(scene, -10, -74, 'afinador_bufanda');
    this.brazo = pieza(scene, 13, -66, 'afinador_brazo');
    this.figura = scene.add.container(0, 0, [
      bufanda,
      pieza(scene, 0, 0, 'afinador_cuerpo'),
      cabeza,
      this.brazo,
    ]);
    this.add([
      pieza(scene, -20, 1, 'sombra').setScale(0.3, 0.45),
      pieza(scene, -62, 0, 'caja'),
      this.figura,
    ]);
    scene.add.existing(this);

    const vaiven = { duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' };
    scene.tweens.add({ ...vaiven, targets: cabeza, y: -83, angle: 2.5 });
    scene.tweens.add({ ...vaiven, targets: bufanda, angle: { from: -7, to: 9 }, duration: 620 });
    scene.tweens.add({ ...vaiven, targets: this.brazo, angle: 3, duration: 1100 });
  }

  /** Salta y usa la herramienta. */
  actuar(): void {
    this.scene.tweens.add({
      targets: this.figura,
      y: -34,
      x: 16,
      duration: 130,
      yoyo: true,
      ease: 'Quad.out',
    });
    this.scene.tweens.add({
      targets: this.figura,
      angle: { from: -10, to: 16 },
      duration: 150,
      yoyo: true,
      onComplete: () => this.figura.setAngle(0),
    });
  }

  recibirGolpe(): void {
    this.scene.tweens.add({
      targets: this.figura,
      angle: -28,
      x: -30,
      duration: 140,
      yoyo: true,
    });
  }

  caer(): void {
    this.scene.tweens.add({ targets: this.figura, angle: -90, duration: 500, ease: 'Bounce.out' });
  }
}
