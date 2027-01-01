import type * as Phaser from 'phaser';
import { ANCHO, borde, DENSIDAD, pieza } from './piezas';

/** Lo que ocupa la mano a un lado de lo que señala. */
const HUECO = 130;

/** Guante que enseña dónde tocar, dando golpecitos. */
export class Mano {
  readonly imagen: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene) {
    this.imagen = pieza(scene, 0, 0, 'mano').setVisible(false).setDepth(1);
  }

  /** Va de un sitio a otro, una y otra vez: enseña que hay que moverse, no que tocar. */
  llevar(
    desde: { readonly x: number; readonly y: number },
    hasta: { readonly x: number; readonly y: number },
  ): void {
    const { imagen } = this;
    const { tweens } = this.scene;
    tweens.killTweensOf(imagen);
    imagen
      .setVisible(true)
      .setScale(1 / DENSIDAD)
      .setPosition(desde.x + 38, desde.y - 38);
    tweens.add({
      targets: imagen,
      x: hasta.x + 38,
      y: hasta.y - 38,
      duration: 750,
      hold: 350,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  señalar(boton: { readonly x: number; readonly y: number } | null): void {
    this.scene.tweens.killTweensOf(this.imagen);
    this.imagen.setVisible(boton !== null);
    if (!boton) return;
    // Apunta al borde del botón para no tapar el icono; pegada al borde de la pantalla, desde el otro lado.
    const lado = boton.x + HUECO > borde(this.scene) + ANCHO ? -1 : 1;
    this.imagen.setScale(lado / DENSIDAD, 1 / DENSIDAD);
    this.imagen.setPosition(boton.x + 62 * lado, boton.y - 62);
    this.scene.tweens.add({
      targets: this.imagen,
      x: boton.x + 38 * lado,
      y: boton.y - 38,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }
}
