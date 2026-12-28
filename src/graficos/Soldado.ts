import * as Phaser from 'phaser';
import { DENSIDAD, pieza } from './piezas';

const HOMBRO = { x: 25, y: -88 };
const LLAVE = { x: 0, y: -122 };
/** Llevarse la mano al morrión. */
const SALUDO = -152;

/** Soldado de plomo de cuerda: los brazos y la llave de la espalda van aparte. Origen entre los pies. */
export class Soldado extends Phaser.GameObjects.Container {
  private readonly figura: Phaser.GameObjects.Container;
  private readonly llave: Phaser.GameObjects.Image;
  private readonly brazos: readonly Phaser.GameObjects.Image[];
  private paso: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number, escala = 1) {
    super(scene, x, y);
    this.llave = pieza(scene, LLAVE.x + 30, LLAVE.y + 50, 'llave_cuerda');
    this.brazos = [-1, 1].map((lado) =>
      pieza(scene, HOMBRO.x * lado, HOMBRO.y, 'soldado_brazo').setAngle(-6 * lado),
    );
    this.figura = scene.add.container(0, 0, [
      this.llave,
      pieza(scene, 0, 0, 'soldado'),
      ...this.brazos,
    ]);
    this.add(this.figura);
    this.setScale(escala);
    scene.add.existing(this);
    scene.tweens.add({
      targets: this.llave,
      scaleX: { from: 1 / DENSIDAD, to: -1 / DENSIDAD },
      duration: 900 + Math.random() * 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  /** Se cuadra y se lleva la mano al morrión. */
  saludar(ms = 700): void {
    const brazo = this.brazos[1]!;
    this.scene.tweens.killTweensOf(brazo);
    this.scene.tweens.add({ targets: brazo, angle: SALUDO, duration: 130, ease: 'Back.out' });
    this.scene.tweens.add({ targets: brazo, angle: -6, delay: ms, duration: 220 });
  }

  /** Un golpe de talón. */
  taconear(alto = 9): void {
    this.scene.tweens.add({
      targets: this.figura,
      y: -alto,
      duration: 80,
      yoyo: true,
      ease: 'Quad.out',
      onComplete: () => this.figura.setY(0),
    });
  }

  /** Dice que no con todo el cuerpo: no tiene cuello. */
  negar(): void {
    this.scene.tweens.add({
      targets: this.figura,
      angle: { from: -7, to: 7 },
      duration: 80,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.figura.setAngle(0),
    });
  }

  marchar(): void {
    if (this.paso) return;
    this.paso = this.scene.tweens.add({
      targets: this.figura,
      angle: { from: -5, to: 5 },
      y: { from: 0, to: -6 },
      duration: 130,
      yoyo: true,
      repeat: -1,
    });
  }

  parar(): void {
    this.paso?.stop();
    this.paso = null;
    this.figura.setAngle(0).setY(0);
  }
}
