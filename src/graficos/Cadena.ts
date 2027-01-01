import type * as Phaser from 'phaser';
import { DENSIDAD, pieza } from './piezas';

/** Eslabones que se ven al final de la cadena, en píxeles de la imagen. */
const ESLABONES = 118;
/** Cuelga un poco por delante del afinador y a la altura a la que llega su mano. */
const AL_LADO = 42;
const ALTURA = 98;
/** De dónde se coge: el borde de abajo de la anilla. */
const BORDE = 16;

/** Una cadena con su anilla, para tirar de ella. */
export class Cadena {
  readonly imagen: Phaser.GameObjects.Image;
  readonly x: number;
  readonly y: number;

  constructor(
    private readonly scene: Phaser.Scene,
    sitio: number,
    suelo: number,
    desde: number,
  ) {
    this.x = sitio + AL_LADO;
    this.y = suelo - ALTURA;
    const largo = Math.max(0, this.y - 40 - desde);
    scene.add.rectangle(this.x, desde, 3, largo, 0x2a1b0e).setOrigin(0.5, 0);
    this.imagen = pieza(scene, this.x, this.y, 'cadena');
    const { width, height } = this.imagen;
    this.imagen.setCrop(0, height - ESLABONES, width, ESLABONES);
  }

  /** Por donde la coge la mano. */
  get asa(): { readonly x: number; readonly y: number } {
    return { x: this.x, y: this.y + BORDE };
  }

  /** Late mientras se puede tirar de ella. */
  latir(late: boolean): void {
    this.scene.tweens.killTweensOf(this.imagen);
    this.imagen.setScale(1 / DENSIDAD).setY(this.y);
    if (!late) return;
    this.scene.tweens.add({
      targets: this.imagen,
      scale: 1.25 / DENSIDAD,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  bajar(): void {
    this.scene.tweens.add({ targets: this.imagen, y: this.y + 20, duration: 110, yoyo: true });
  }
}
