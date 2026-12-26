import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from './piezas';

export type Ficha = 'temple' | 'cadena' | 'accion' | 'escucha';

const PASO: Record<Ficha, number> = { temple: 44, cadena: 92, accion: 38, escucha: 28 };
/** Las que se encienden tienen luz propia; el temple son clavijas que se rompen. */
const BRILLO: Record<Ficha, number> = { temple: 0, cadena: 70, accion: 34, escucha: 20 };

interface Pieza {
  readonly imagen: Phaser.GameObjects.Image;
  readonly luz: Phaser.GameObjects.Image | null;
}

/** Fila de fichas centrada en su posición: las que quedan, encendidas; el resto, apagadas. */
export class Marcador {
  private readonly fichas: readonly Pieza[];
  private valor: number | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number,
    private readonly ficha: Ficha,
    total: number,
  ) {
    const alturaLuz = ficha === 'cadena' ? 30 : 0;
    this.fichas = Array.from({ length: total }, (_, i) => {
      const px = x + (i - (total - 1) / 2) * PASO[ficha];
      const imagen = pieza(scene, px, y, `${ficha}_no`);
      const radio = BRILLO[ficha];
      const luz = radio ? resplandor(scene, px, y + alturaLuz, radio).setAlpha(0) : null;
      return { imagen, luz };
    });
  }

  poner(valor: number): void {
    const antes = this.valor;
    if (valor === antes) return;
    this.valor = valor;
    this.fichas.forEach(({ imagen, luz }, i) => {
      const encendida = i < valor;
      if (antes !== null && encendida === i < antes) return;
      cambiarPieza(imagen, `${this.ficha}_${encendida ? 'si' : 'no'}`);
      luz?.setAlpha(encendida ? 0.55 : 0);
      if (antes !== null) this.mover(imagen);
    });
  }

  ocultar(): void {
    for (const { imagen, luz } of this.fichas) {
      imagen.setVisible(false);
      luz?.setVisible(false);
    }
  }

  private mover(imagen: Phaser.GameObjects.Image): void {
    this.scene.tweens.killTweensOf(imagen);
    imagen.setScale(1 / DENSIDAD);
    if (this.ficha === 'cadena' || this.ficha === 'temple') {
      // Cuelgan de un gancho: se balancean hasta pararse.
      imagen.setAngle(24);
      this.scene.tweens.add({ targets: imagen, angle: 0, duration: 900, ease: 'Elastic.out' });
    } else {
      imagen.setScale(1.35 / DENSIDAD);
      this.scene.tweens.add({ targets: imagen, scale: 1 / DENSIDAD, duration: 260 });
    }
  }
}
