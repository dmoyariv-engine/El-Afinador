import type * as Phaser from 'phaser';
import { COLOR } from './paleta';

export type Ficha = 'temple' | 'cadena' | 'accion' | 'escucha';

interface Aspecto {
  readonly paso: number;
  readonly color: number;
  readonly dibujar: (g: Phaser.GameObjects.Graphics, x: number) => void;
}

const FICHAS: Record<Ficha, Aspecto> = {
  // Clavijas de afinar.
  temple: {
    paso: 46,
    color: COLOR.temple,
    dibujar: (g, x) => g.fillEllipse(x, -10, 34, 26).fillRect(x - 5, 0, 10, 24),
  },
  // Eslabones.
  cadena: {
    paso: 74,
    color: COLOR.luz,
    dibujar: (g, x) => g.fillRoundedRect(x - 32, -16, 64, 32, 16),
  },
  accion: {
    paso: 40,
    color: COLOR.crema,
    dibujar: (g, x) =>
      g
        .fillTriangle(x - 14, 0, x + 14, 0, x, -16)
        .fillTriangle(x - 14, 0, x + 14, 0, x, 16),
  },
  escucha: {
    paso: 26,
    color: COLOR.crema,
    dibujar: (g, x) => g.fillCircle(x, 0, 8),
  },
};

/** Fila de fichas centrada en su posición: las que quedan, encendidas; el resto, apagadas. */
export class Marcador {
  private readonly g: Phaser.GameObjects.Graphics;
  private valor: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly ficha: Ficha,
    private readonly total: number,
  ) {
    this.g = scene.add.graphics({ x, y });
  }

  poner(valor: number): void {
    if (valor === this.valor) return;
    const primera = this.valor === null;
    this.valor = valor;
    const { paso, color, dibujar } = FICHAS[this.ficha];
    this.g.clear();
    for (let i = 0; i < this.total; i++) {
      this.g.fillStyle(i < valor ? color : COLOR.apagado);
      dibujar(this.g, (i - (this.total - 1) / 2) * paso);
    }
    if (primera) return;
    this.scene.tweens.killTweensOf(this.g);
    this.g.setScale(1.2);
    this.scene.tweens.add({ targets: this.g, scale: 1, duration: 260, ease: 'Back.out' });
  }

  ocultar(): void {
    this.g.setVisible(false);
  }
}
