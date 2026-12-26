import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { dibujarFondo, SUELO } from '../graficos/fondo';
import { COLOR } from '../graficos/paleta';

/** Menú provisional de la fase 1: lleva al combate 1 y recibe al jugador tras ganar o perder. */
export class Inicio extends Phaser.Scene {
  constructor() {
    super('Inicio');
  }

  create(): void {
    dibujarFondo(this);
    this.add
      .text(640, 190, 'El Afinador', {
        fontFamily: 'Georgia, "Noto Serif", serif',
        fontSize: '104px',
        color: '#f4e6c8',
        stroke: '#14100d',
        strokeThickness: 12,
      })
      .setOrigin(0.5);
    new Afinador(this, 400, SUELO).setScale(1.6);
    new Boton(this, 640, 420, {
      icono: 'jugar',
      color: COLOR.luz,
      lado: 180,
      alPulsar: () => {
        sonido.efecto('boton');
        this.scene.start('Combate');
      },
    });
    this.cameras.main.fadeIn(250, 20, 16, 13);
  }
}
