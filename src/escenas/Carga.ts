import * as Phaser from 'phaser';
import { prepararLetra } from '../graficos/letra';
import { ALTO, ANCHO, cargarGrupos, COLOR, encuadrar } from '../graficos/piezas';

const ANCHO_BARRA = 320;

/** Descarga las imágenes con una barra de progreso y abre el inicio. */
export class Carga extends Phaser.Scene {
  constructor() {
    super('Carga');
  }

  preload(): void {
    encuadrar(this);
    const x = (ANCHO - ANCHO_BARRA) / 2;
    this.add.rectangle(x, ALTO / 2, ANCHO_BARRA, 8, 0x3a2c1c).setOrigin(0, 0.5);
    const barra = this.add.rectangle(x, ALTO / 2, 1, 8, COLOR.luz).setOrigin(0, 0.5);
    this.load.on(Phaser.Loader.Events.PROGRESS, (parte: number) => {
      barra.setSize(Math.max(1, ANCHO_BARRA * parte), 8);
    });
    cargarGrupos(this, ['menu']);
  }

  create(): void {
    void prepararLetra().then(() => this.scene.start('Inicio'));
  }
}
