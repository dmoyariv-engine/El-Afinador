import * as Phaser from 'phaser';
import { COLOR } from './paleta';
import { POSES, type NombrePose } from './poses';

const PUNTOS = 90;
const NUBES = 9;

/** Criatura vectorial: pasa de una pose a otra deformando el contorno. */
export class Criatura extends Phaser.GameObjects.Container {
  private readonly cuerpo: Phaser.GameObjects.Graphics;
  private readonly polvo: Phaser.GameObjects.Graphics;
  private readonly contorno = Array.from({ length: PUNTOS }, () => new Phaser.Math.Vector2());
  private readonly dibujo = Array.from({ length: PUNTOS }, () => new Phaser.Math.Vector2());
  private readonly ojos = new Phaser.Math.Vector2();
  private readonly rgb = { r: 0, g: 0, b: 0 };
  private apertura = 0;
  private bocaAncho = 0;
  private bocaAlto = 0;
  private opacidadPolvo = 1;
  private pose: NombrePose = 'oculto';
  private tiempo = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.cuerpo = scene.add.graphics();
    this.polvo = scene.add.graphics();
    this.add([this.cuerpo, this.polvo]);
    this.acercar(1);
    scene.add.existing(this);
  }

  mostrar(pose: NombrePose): void {
    this.pose = pose;
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    this.acercar(1 - Math.exp(-delta / 80));
    this.dibujarCuerpo();
    this.dibujarPolvo();
  }

  /** Acerca la forma actual a la de la pose. Con 1 la copia entera. */
  private acercar(parte: number): void {
    const pose = POSES[this.pose];
    const hacia = (actual: number, destino: number): number => actual + (destino - actual) * parte;

    this.contorno.forEach((punto, i) => {
      const destino = pose.contorno((i / PUNTOS) * Math.PI * 2);
      punto.set(hacia(punto.x, destino.x), hacia(punto.y, destino.y));
    });
    this.ojos.set(hacia(this.ojos.x, pose.ojos.x), hacia(this.ojos.y, pose.ojos.y));
    this.apertura = hacia(this.apertura, pose.apertura);
    this.bocaAncho = hacia(this.bocaAncho, pose.boca.ancho);
    this.bocaAlto = hacia(this.bocaAlto, pose.boca.alto);
    this.opacidadPolvo = hacia(this.opacidadPolvo, this.pose === 'oculto' ? 1 : 0);

    const destino = Phaser.Display.Color.IntegerToRGB(pose.color);
    this.rgb.r = hacia(this.rgb.r, destino.r);
    this.rgb.g = hacia(this.rgb.g, destino.g);
    this.rgb.b = hacia(this.rgb.b, destino.b);
  }

  private dibujarCuerpo(): void {
    const t = this.tiempo;
    const g = this.cuerpo.clear();
    let dx = 0;
    if (this.pose === 'chirriar') dx = Math.sin(t * 70) * 5;
    if (this.pose === 'oculto') dx = Math.sin(t * 9) * 4;
    const respiracion = 1 + Math.sin(t * (this.pose === 'inflarse' ? 7 : 2.5)) * 0.025;

    let arriba = 120;
    this.contorno.forEach((punto, i) => {
      // Respira desde el suelo, para que no flote.
      const y = 120 - (120 - punto.y) * respiracion;
      this.dibujo[i]!.set(punto.x * respiracion + dx, y);
      arriba = Math.min(arriba, y);
    });

    g.fillStyle(COLOR.tinta, 0.45).fillEllipse(0, 124, 330, 34);

    // Tubos de órgano que le crecen en la cabeza.
    [34, 54, 42].forEach((largo, i) => {
      const alto = largo + Math.sin(t * 3 + i) * 3;
      const x = this.ojos.x + dx + (i - 1) * 30;
      g.fillStyle(COLOR.laton).fillRect(x - 9, arriba - alto, 18, alto + 80);
      g.fillStyle(COLOR.tinta).fillEllipse(x, arriba - alto, 18, 8);
    });

    const color = Phaser.Display.Color.GetColor(this.rgb.r, this.rgb.g, this.rgb.b);
    g.fillStyle(color).fillPoints(this.dibujo, true);
    g.lineStyle(7, COLOR.tinta).strokePoints(this.dibujo, true, true);

    const ox = this.ojos.x + dx;
    const oy = this.ojos.y;
    for (const lado of [-1, 1]) {
      const x = ox + lado * 32;
      g.fillStyle(COLOR.crema).fillEllipse(x, oy, 42, Math.max(6, 46 * this.apertura));
      g.fillStyle(COLOR.tinta).fillEllipse(x - 5, oy, 15, Math.max(6, 20 * this.apertura));
    }
    g.fillStyle(COLOR.tinta).fillEllipse(ox, oy + 58, this.bocaAncho, this.bocaAlto);
  }

  /** Nube que rodea a la criatura mientras su gesto es un secreto. */
  private dibujarPolvo(): void {
    const g = this.polvo.clear();
    if (this.opacidadPolvo < 0.02) return;
    g.fillStyle(COLOR.polvo, 0.55 * this.opacidadPolvo);
    for (let i = 0; i < NUBES; i++) {
      const angulo = (i / NUBES) * Math.PI * 2 + this.tiempo * 0.9;
      const radio = 34 + 12 * Math.sin(this.tiempo * 3 + i * 1.7);
      g.fillCircle(Math.cos(angulo) * 135, 45 + Math.sin(angulo) * 62, radio);
    }
  }
}
