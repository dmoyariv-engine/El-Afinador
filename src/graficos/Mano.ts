import type * as Phaser from 'phaser';
import { pieza } from './piezas';

/** Guante que enseña dónde tocar, dando golpecitos. */
export class Mano {
  private readonly imagen: Phaser.GameObjects.Image;

  constructor(private readonly scene: Phaser.Scene) {
    this.imagen = pieza(scene, 0, 0, 'mano').setVisible(false).setDepth(1);
  }

  señalar(boton: { readonly x: number; readonly y: number } | null): void {
    this.scene.tweens.killTweensOf(this.imagen);
    this.imagen.setVisible(boton !== null);
    if (!boton) return;
    // Apunta al borde del botón para no tapar el icono.
    this.imagen.setPosition(boton.x + 62, boton.y - 62);
    this.scene.tweens.add({
      targets: this.imagen,
      x: boton.x + 38,
      y: boton.y - 38,
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }
}
