import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, pieza } from './piezas';

const ALETEO_MS = 95;
const SUAVIDAD = 420;

interface Polilla {
  readonly imagen: Phaser.GameObjects.Image;
  readonly fase: number;
  readonly brio: number;
  readonly radio: number;
}

/** Nube de polillas que revolotea alrededor de un punto. Siempre van a la última luz que se enciende. */
export class Polillas extends Phaser.GameObjects.Container {
  private readonly todas: readonly Polilla[];
  private tiempo = 0;
  private casa: Phaser.GameObjects.Image | null = null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    cuantas = 7,
    private anchura = 62,
    tamano = 0.34,
  ) {
    super(scene, x, y);
    this.todas = Array.from({ length: cuantas }, (_, i) => {
      const imagen = pieza(scene, 0, 0, i % 2 ? 'polilla_a' : 'polilla_b');
      imagen.setScale((tamano * (0.75 + ((i * 37) % 50) / 100)) / DENSIDAD);
      this.add(imagen);
      return {
        imagen,
        fase: i * 2.4,
        brio: 0.8 + ((i * 53) % 60) / 100,
        radio: 0.35 + ((i * 71) % 65) / 100,
      };
    });
    scene.add.existing(this);
    this.actualizar(0);
  }

  actualizar(delta: number): void {
    this.tiempo += delta;
    const t = this.tiempo / 1000;
    this.todas.forEach(({ imagen, fase, brio, radio }, i) => {
      const lejos = this.anchura * radio;
      imagen.setPosition(
        Math.cos(t * 2.1 * brio + fase) * lejos + Math.sin(t * 5.3 + fase) * 7,
        Math.sin(t * 2.7 * brio + fase * 1.7) * lejos * 0.7 + Math.cos(t * 6.1 + fase) * 6,
      );
      imagen.setAngle(Math.sin(t * 3 + fase) * 26);
      const abierta = Math.floor((this.tiempo + i * 41) / ALETEO_MS) % 2;
      cambiarPieza(imagen, abierta ? 'polilla_a' : 'polilla_b');
    });
  }

  /** Sigue a alguien con algo de retraso. */
  rondar(x: number, y: number, delta: number): void {
    const parte = 1 - Math.exp(-delta / SUAVIDAD);
    this.x += (x - this.x) * parte;
    this.y += (y - this.y) * parte;
    this.actualizar(delta);
  }

  /** Cuántas se ven. */
  mostrar(cuantas: number): this {
    this.todas.forEach(({ imagen }, i) => imagen.setVisible(i < cuantas));
    return this;
  }

  /** Con la tulipa de cristal tienen una casa que va con ellas. */
  cobijar(): this {
    this.casa ??= pieza(this.scene, 0, 0, 'tulipa')
      .setScale(0.62 / DENSIDAD)
      .setAngle(180);
    this.addAt(this.casa, 0);
    return this;
  }

  /** Se aprietan alrededor de algo o se dispersan. */
  ensanchar(anchura: number, ms = 300): void {
    this.scene.tweens.addCounter({
      from: this.anchura,
      to: anchura,
      duration: ms,
      onUpdate: (tween) => (this.anchura = tween.getValue() ?? anchura),
    });
  }

  /** Vuelan todas a otro sitio, en arco. */
  volar(x: number, y: number, ms: number): Promise<void> {
    this.scene.tweens.add({ targets: this, x, duration: ms, ease: 'Sine.inOut' });
    this.scene.tweens.add({ targets: this, y, duration: ms, ease: 'Quad.inOut' });
    return new Promise((seguir) => this.scene.time.delayedCall(ms + 20, seguir));
  }
}
