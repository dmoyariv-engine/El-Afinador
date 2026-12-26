import * as Phaser from 'phaser';
import type { Respuesta } from '../datos/gestos';
import { pieza } from './piezas';
import { zonaTactil } from './zona';

export type Icono = Respuesta | 'escuchar' | 'jugar' | 'repetir';

interface Opciones {
  readonly icono: Icono;
  readonly lado?: number;
  readonly alPulsar: () => void;
}

/** Botón táctil redondo. Actúa al levantar el dedo dentro de él. */
export class Boton extends Phaser.GameObjects.Container {
  private readonly placa: Phaser.GameObjects.Image;
  private activo = true;

  constructor(scene: Phaser.Scene, x: number, y: number, opciones: Opciones) {
    super(scene, x, y);
    const lado = opciones.lado ?? 140;
    this.placa = pieza(scene, 0, 0, `boton_${opciones.icono}`);
    this.add(this.placa);
    scene.add.existing(this);

    const zona = zonaTactil(scene, x, y, lado);
    let apoyado = false;
    const soltar = (): void => {
      apoyado = false;
      this.setScale(1);
    };
    zona.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (!this.activo) return;
      apoyado = true;
      this.setScale(0.9);
    });
    zona.on(Phaser.Input.Events.POINTER_OUT, soltar);
    zona.on(Phaser.Input.Events.POINTER_UP, () => {
      const pulsado = apoyado && this.activo;
      soltar();
      if (pulsado) opciones.alPulsar();
    });
  }

  activar(activo: boolean): void {
    this.activo = activo;
    // Se apaga como una pieza sin luz; así no se transparenta el suelo.
    this.placa.setTint(activo ? 0xffffff : 0x5c5248);
  }
}
