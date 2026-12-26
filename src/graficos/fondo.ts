import type * as Phaser from 'phaser';
import { COLOR } from './paleta';
import { puntos } from './puntos';

export const SUELO = 500;

/** Interior del órgano: tubos al fondo, luz filtrada y polvo en el aire. */
export function dibujarFondo(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  g.fillStyle(COLOR.pared).fillRect(0, 0, 1280, 720);
  for (let i = 0; i < 13; i++) {
    const x = i * 100 + 40;
    const boca = 250 + Math.abs(6 - i) * 26;
    g.fillStyle(COLOR.tubo).fillRect(x - 38, 0, 76, SUELO);
    g.fillStyle(COLOR.tuboBorde, 0.6).fillRect(x - 30, 0, 9, SUELO);
    g.fillStyle(COLOR.fondo).fillEllipse(x, boca, 46, 22);
  }
  g.fillStyle(COLOR.suelo).fillRect(0, SUELO - 20, 1280, 240);
  g.lineStyle(3, COLOR.fondo, 0.6);
  for (const y of [SUELO + 24, SUELO + 84, SUELO + 154]) g.lineBetween(0, y, 1280, y);

  const luz = scene.add.graphics();
  luz.fillStyle(COLOR.luz, 0.09);
  luz.fillPoints(puntos([520, 0], [760, 0], [1010, 540], [420, 540]), true);
  scene.tweens.add({
    targets: luz,
    alpha: 0.55,
    duration: 2600,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.inOut',
  });

  for (let i = 0; i < 14; i++) {
    const x = (i * 397) % 1280;
    const y = 120 + ((i * 173) % 360);
    const mota = scene.add.circle(x, y, 2 + (i % 3), COLOR.luz, 0.35);
    scene.tweens.add({
      targets: mota,
      x: x + 50,
      y: y - 70,
      alpha: 0,
      duration: 4000 + i * 350,
      repeat: -1,
    });
  }
}
