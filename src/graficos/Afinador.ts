import * as Phaser from 'phaser';
import { pieza } from './piezas';

/** El protagonista: diminuto, con gorro y caja de herramientas. El origen está entre las botas. */
export class Afinador extends Phaser.GameObjects.Container {
  private readonly figura: Phaser.GameObjects.Container;
  private readonly brazo: Phaser.GameObjects.Image;
  private readonly piernas: readonly Phaser.GameObjects.Image[];
  private readonly caja: Phaser.GameObjects.Container;
  private readonly diapason: Phaser.GameObjects.Image;
  private pasos: readonly Phaser.Tweens.Tween[] = [];

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const cabeza = pieza(scene, 0, -85, 'afinador_cabeza');
    const bufanda = pieza(scene, -10, -74, 'afinador_bufanda');
    this.brazo = pieza(scene, 13, -66, 'afinador_brazo');
    this.piernas = [pieza(scene, -6, -26, 'afinador_pierna'), pieza(scene, 10, -26, 'afinador_pierna')];
    this.diapason = pieza(scene, -18, -36, 'diapason').setAngle(-14).setVisible(false);
    this.caja = scene.add.container(-62, 0, [this.diapason, pieza(scene, 0, 0, 'caja')]);
    this.figura = scene.add.container(0, 0, [
      ...this.piernas,
      bufanda,
      pieza(scene, 0, 0, 'afinador_cuerpo'),
      cabeza,
      this.brazo,
    ]);
    this.add([
      pieza(scene, -20, 1, 'sombra').setScale(0.3, 0.45),
      this.caja,
      this.figura,
    ]);
    scene.add.existing(this);

    const vaiven = { duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' };
    scene.tweens.add({ ...vaiven, targets: cabeza, y: -83, angle: 2.5 });
    scene.tweens.add({ ...vaiven, targets: bufanda, angle: { from: -7, to: 9 }, duration: 620 });
    scene.tweens.add({ ...vaiven, targets: this.brazo, angle: 3, duration: 1100 });
  }

  /** Enseña el diapasón asomando de la caja de herramientas. */
  llevarDiapason(): this {
    this.diapason.setVisible(true);
    return this;
  }

  /** Lugar de la caja en la escena, para guardar en ella lo que se recoge. */
  get sitioCaja(): { x: number; y: number } {
    return { x: this.x - 80 * this.scaleX, y: this.y - 60 * this.scaleY };
  }

  mirarA(x: number): void {
    if (Math.abs(x - this.x) < 1) return;
    this.scaleX = Math.abs(this.scaleX) * (x < this.x ? -1 : 1);
  }

  /** Da pasos cortos y arrastra la caja a saltitos. */
  andar(): void {
    if (this.pasos.length) return;
    const paso = { duration: 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' };
    const [atras, delante] = this.piernas;
    this.pasos = [
      this.scene.tweens.add({ ...paso, targets: atras, angle: { from: -30, to: 30 } }),
      this.scene.tweens.add({ ...paso, targets: delante, angle: { from: 30, to: -30 } }),
      this.scene.tweens.add({ ...paso, targets: this.figura, y: -5, angle: 4 }),
      this.scene.tweens.add({ ...paso, targets: this.caja, y: -6, angle: 7, delay: 60 }),
    ];
  }

  parar(): void {
    for (const paso of this.pasos) paso.stop();
    this.pasos = [];
    for (const parte of [...this.piernas, this.caja]) parte.setAngle(0);
    this.caja.y = 0;
    this.figura.setAngle(0).setY(0);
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
