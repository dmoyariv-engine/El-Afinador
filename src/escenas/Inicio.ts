import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { montarEscenario, SUELO } from '../graficos/escenario';
import { medallasFinales } from '../graficos/medallas';
import { encuadrar, pieza } from '../graficos/piezas';
import { afinacion, nuevaPartida, type Partida } from '../logica/partida';
import { cargarPartida, finalesVistos, guardarSilencio } from '../movil/guardado';
import { ESCENA, type Llegada } from './Exploracion';

/** Menú: seguir la partida guardada o empezar otra. */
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
    const guardada = cargarPartida();
    const jugar = (partida: Partida): void => {
      sonido.efecto('boton');
      this.scene.start(ESCENA[partida.pantalla], { partida } satisfies Llegada);
    };
    new Boton(this, 640, 400, {
      icono: 'jugar',
      lado: 200,
      alPulsar: () => jugar(guardada ?? nuevaPartida()),
    });
    // La partida guardada no se pierde hasta que la nueva avanza.
    if (guardada) {
      new Boton(this, 860, 420, { icono: 'repetir', alPulsar: () => jugar(nuevaPartida()) });
    }
    const boton = new Boton(this, 1206, 74, {
      icono: sonido.silenciado ? 'mudo' : 'sonido',
      lado: 124,
      escala: 0.78,
      alPulsar: () => {
        sonido.silenciar(!sonido.silenciado);
        guardarSilencio(sonido.silenciado);
        boton.cambiarIcono(sonido.silenciado ? 'mudo' : 'sonido');
        sonido.efecto('boton');
      },
    });
    if (finalesVistos().length) medallasFinales(this, 640, 640, 0.9);
    sonido.musica(guardada ? afinacion(guardada) : finalesVistos().length ? 1 : 0);
    this.cameras.main.fadeIn(250, 20, 16, 13);
  }
}
