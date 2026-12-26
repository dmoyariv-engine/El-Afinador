import * as Phaser from 'phaser';
import { ladoTactil } from '../movil/tactil';
import { dibujarIcono, type Icono } from './iconos';
import { COLOR } from './paleta';

interface Opciones {
  readonly icono: Icono;
  readonly color: number;
  readonly lado?: number;
  readonly alPulsar: () => void;
}

/** Botón táctil con icono. Actúa al levantar el dedo dentro de él. */
export class Boton extends Phaser.GameObjects.Container {
  private activo = true;

  constructor(scene: Phaser.Scene, x: number, y: number, opciones: Opciones) {
    super(scene, x, y);
    const lado = opciones.lado ?? 140;
    const fondo = scene.add.graphics();
    fondo.fillStyle(COLOR.boton).fillRoundedRect(-lado / 2, -lado / 2, lado, lado, 26);
    fondo.lineStyle(7, opciones.color).strokeRoundedRect(-lado / 2, -lado / 2, lado, lado, 26);
    const icono = scene.add.graphics().setScale(lado / 130);
    dibujarIcono(icono, opciones.icono);
    this.add([fondo, icono]);
    scene.add.existing(this);

    const zona = scene.add.zone(x, y, lado, lado).setInteractive();
    const ajustar = (): void => {
      const escala = scene.scale.displaySize.width / scene.scale.gameSize.width;
      if (escala > 0) zona.setSize(ladoTactil(lado, escala), ladoTactil(lado, escala));
    };
    ajustar();
    scene.scale.on(Phaser.Scale.Events.RESIZE, ajustar);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      scene.scale.off(Phaser.Scale.Events.RESIZE, ajustar);
    });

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
    this.setAlpha(activo ? 1 : 0.35);
  }
}
