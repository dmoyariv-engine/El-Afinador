import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ladoTactil } from '../movil/tactil';

const COLOR = { fondo: 0x14100d, tubo: 0x8a6a34, boca: 0x2a1f14, brillo: 0xf2c45a };
const SUELO = 640;

/**
 * Pantalla provisional: cinco tubos que suenan y brillan al tocarlos. Solo sirve para comprobar
 * en un móvil real el toque, el sonido, el giro y las zonas seguras. Se borra con la primera
 * escena de la demo.
 */
export class PruebaTecnica extends Phaser.Scene {
  constructor() {
    super('PruebaTecnica');
  }

  create(): void {
    this.cameras.main.setBackgroundColor(COLOR.fondo);
    [523.25, 587.33, 659.25, 783.99, 880].forEach((frecuencia, i) => {
      this.crearTubo(240 + i * 200, 500 - i * 60, frecuencia);
    });
  }

  private crearTubo(x: number, alto: number, frecuencia: number): void {
    const ancho = 90;
    const tubo = this.add.rectangle(x, SUELO, ancho, alto, COLOR.tubo).setOrigin(0.5, 1);
    this.add.ellipse(x, SUELO - 90, 54, 26, COLOR.boca);

    const zona = this.add.zone(x, SUELO - alto / 2, ancho, alto).setInteractive();
    const ajustar = (): void => {
      const escala = this.scale.displaySize.width / this.scale.gameSize.width;
      if (escala <= 0) return;
      zona.setSize(ladoTactil(ancho, escala), ladoTactil(alto, escala));
    };
    ajustar();
    this.scale.on(Phaser.Scale.Events.RESIZE, ajustar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, ajustar);
    });

    // Suena al levantar el dedo: es cuando el navegador permite activar el audio.
    zona.on(Phaser.Input.Events.POINTER_UP, () => {
      sonido.nota(frecuencia);
      tubo.setFillStyle(COLOR.brillo);
      this.time.delayedCall(350, () => tubo.setFillStyle(COLOR.tubo));
    });
  }
}
