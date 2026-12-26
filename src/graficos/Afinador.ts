import * as Phaser from 'phaser';
import { COLOR } from './paleta';

/** El protagonista: diminuto, con sombrero y caja de herramientas. El origen está en los pies. */
export class Afinador extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    const g = scene.add.graphics();
    g.fillStyle(COLOR.tinta, 0.45).fillEllipse(0, 2, 76, 12);
    g.fillStyle(0x6b4a2b).fillRoundedRect(-52, -30, 34, 28, 4);
    g.lineStyle(4, COLOR.luz).strokeRoundedRect(-43, -38, 16, 10, 4);
    g.fillStyle(COLOR.tinta).fillRect(-10, -14, 8, 14).fillRect(4, -14, 8, 14);
    g.fillStyle(0x4f7a6a).fillRoundedRect(-15, -48, 31, 38, 10);
    g.fillStyle(COLOR.crema).fillCircle(1, -58, 15);
    g.fillStyle(COLOR.tinta).fillCircle(6, -58, 2.5).fillCircle(12, -58, 2.5);
    g.fillStyle(0x8a3f2b).fillRect(-18, -71, 38, 6).fillRoundedRect(-11, -90, 24, 21, 4);
    this.add(g);
    scene.add.existing(this);
    scene.tweens.add({ targets: g, scaleY: 0.96, duration: 700, yoyo: true, repeat: -1 });
  }

  actuar(): void {
    this.scene.tweens.add({
      targets: this,
      y: this.y - 46,
      duration: 130,
      yoyo: true,
      ease: 'Quad.out',
    });
  }

  recibirGolpe(): void {
    this.scene.tweens.add({
      targets: this,
      angle: -28,
      x: this.x - 34,
      duration: 140,
      yoyo: true,
    });
  }

  caer(): void {
    this.scene.tweens.add({ targets: this, angle: -90, duration: 500, ease: 'Bounce.out' });
  }
}
