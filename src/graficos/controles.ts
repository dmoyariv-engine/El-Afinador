import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { VOLUMEN_MAXIMO } from '../movil/ajustes';
import { Boton } from './Boton';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';

const PASO = 52;

/** Volumen: un botón a cada lado y una bombilla por nivel. */
export class Volumen {
  private readonly luces: readonly Phaser.GameObjects.Image[];

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private valor: number,
    private readonly alCambiar: (valor: number) => void,
  ) {
    this.luces = Array.from({ length: VOLUMEN_MAXIMO }, (_, i) =>
      pieza(scene, x + (i - (VOLUMEN_MAXIMO - 1) / 2) * PASO, y + 4, 'accion_no').setScale(
        1.5 / DENSIDAD,
      ),
    );
    const lados = [
      [-1, 'menos'],
      [1, 'mas'],
    ] as const;
    for (const [lado, icono] of lados) {
      new Boton(scene, x + lado * 190, y, {
        icono,
        lado: 90,
        escala: 0.58,
        alPulsar: () => this.mover(lado),
      });
    }
    this.pintar();
  }

  private mover(cuanto: number): void {
    const nuevo = Math.min(VOLUMEN_MAXIMO, Math.max(0, this.valor + cuanto));
    if (nuevo === this.valor) return;
    this.valor = nuevo;
    this.pintar();
    this.alCambiar(nuevo);
  }

  private pintar(): void {
    this.luces.forEach((luz, i) => cambiarPieza(luz, i < this.valor ? 'accion_si' : 'accion_no'));
  }
}

/** Sí o no. */
export class Interruptor {
  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private puesto: boolean,
    alCambiar: (puesto: boolean) => void,
  ) {
    const boton = new Boton(scene, x, y, {
      icono: puesto ? 'si' : 'cerrar',
      lado: 96,
      escala: 0.62,
      alPulsar: () => {
        this.puesto = !this.puesto;
        boton.cambiarIcono(this.puesto ? 'si' : 'cerrar');
        letrero(this.puesto);
        sonido.efecto('boton');
        alCambiar(this.puesto);
      },
    });
    const rotulo = pieza(scene, x + 64, y, 'texto_si');
    const letrero = (si: boolean): void => {
      cambiarPieza(rotulo, (si ? 'texto_si' : 'texto_no') as NombrePieza);
    };
    letrero(puesto);
  }
}
