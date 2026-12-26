import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { montarEscenario, SUELO } from '../graficos/escenario';
import { encuadrar, pieza } from '../graficos/piezas';

/** Menú provisional de la fase 1: lleva al combate 1 y recibe al jugador tras ganar o perder. */
export class Inicio extends Phaser.Scene {
  constructor() {
    super('Inicio');
  }

  create(): void {
    encuadrar(this);
    montarEscenario(this);
    // El rótulo cuelga del techo y se balancea desde allí.
    const rotulo = this.add.container(640, 0, [pieza(this, 0, 168, 'rotulo')]);
    this.tweens.add({
      targets: rotulo,
      angle: { from: -0.8, to: 0.8 },
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    new Afinador(this, 400, SUELO).setScale(1.5);
    new Boton(this, 640, 400, {
      icono: 'jugar',
      lado: 200,
      alPulsar: () => {
        sonido.efecto('boton');
        this.scene.start('Combate');
      },
    });
    this.cameras.main.fadeIn(250, 20, 16, 13);
  }
}
