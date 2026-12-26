import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';
import type { PoseDeCombate } from './poses';

interface Postura {
  readonly cuerpo: NombrePieza;
  readonly pupilas: readonly (readonly [x: number, y: number])[];
  readonly temblor: readonly [amplitud: number, velocidad: number];
  /** Respiración: parte del tamaño y velocidad. */
  readonly respiracion: readonly [number, number];
}

const POSTURAS: Record<PoseDeCombate, Postura> = {
  oculto: {
    cuerpo: 'gcuerpo_oculto',
    pupilas: [
      [-25, -130],
      [25, -130],
    ],
    temblor: [2.5, 9],
    respiracion: [0.02, 3],
  },
  inflarse: {
    cuerpo: 'gcuerpo_inflarse',
    pupilas: [
      [-28, -157],
      [28, -157],
    ],
    temblor: [0, 0],
    respiracion: [0.035, 7],
  },
  aflojarse: {
    cuerpo: 'gcuerpo_aflojarse',
    pupilas: [],
    temblor: [0, 0],
    respiracion: [0.06, 2],
  },
  chirriar: {
    cuerpo: 'gcuerpo_chirriar',
    pupilas: [
      [-22, -238],
      [22, -238],
    ],
    temblor: [4, 70],
    respiracion: [0.015, 20],
  },
  embestir: {
    cuerpo: 'gcuerpo_embestir',
    pupilas: [
      [-124, -106],
      [-82, -92],
    ],
    temblor: [7, 16],
    respiracion: [0.03, 12],
  },
  afinada: {
    cuerpo: 'gcuerpo_afinada',
    pupilas: [],
    temblor: [0, 0],
    respiracion: [0.025, 2],
  },
};

const NUBES = 6;

/** Lechuza hecha con una campana vieja: guarda el registro y un nido. El origen está entre las patas. */
export class Guardiana extends Phaser.GameObjects.Container {
  private readonly tronco: Phaser.GameObjects.Container;
  private readonly cuerpo: Phaser.GameObjects.Image;
  private readonly pupilas: readonly Phaser.GameObjects.Image[];
  private readonly chirridos: Phaser.GameObjects.Image;
  private readonly nubes: readonly Phaser.GameObjects.Image[];
  private tiempo = 0;
  private antes: number;
  private polvo: number;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private nombre: PoseDeCombate = 'oculto',
  ) {
    super(scene, x, y);
    this.antes = x;
    this.polvo = nombre === 'oculto' ? 1 : 0;
    this.cuerpo = pieza(scene, 0, 0, POSTURAS[nombre].cuerpo);
    this.pupilas = [pieza(scene, 0, 0, 'pupila'), pieza(scene, 0, 0, 'pupila')];
    this.chirridos = pieza(scene, 0, -230, 'chirridos').setScale(0.72 / DENSIDAD).setAlpha(0);
    this.tronco = scene.add.container(0, 0, [this.cuerpo, ...this.pupilas, this.chirridos]);
    this.nubes = Array.from({ length: NUBES }, () => pieza(scene, 0, 0, 'nube'));
    this.add([
      pieza(scene, 0, 2, 'sombra').setScale(0.7 / DENSIDAD, 0.7 / DENSIDAD),
      this.tronco,
      ...this.nubes,
    ]);
    this.actualizar(0);
    scene.add.existing(this);
  }

  mostrar(nombre: PoseDeCombate): void {
    if (nombre === this.nombre) return;
    this.nombre = nombre;
    this.scene.tweens.killTweensOf(this.cuerpo);
    cambiarPieza(this.cuerpo, POSTURAS[nombre].cuerpo).setScale(1.25 / DENSIDAD, 0.6 / DENSIDAD);
    this.scene.tweens.add({
      targets: this.cuerpo,
      scale: 1 / DENSIDAD,
      duration: 480,
      ease: 'Elastic.out',
    });
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    const t = this.tiempo;
    const { pupilas, temblor, respiracion } = POSTURAS[this.nombre];
    const aire = Math.sin(t * respiracion[1]) * respiracion[0];
    // Si se la mueve, avanza a saltitos.
    const andando = Math.abs(this.x - this.antes) > 0.2;
    this.antes = this.x;
    this.tronco
      .setPosition(
        Math.sin(t * temblor[1]) * temblor[0],
        andando ? -Math.abs(Math.sin(t * 11)) * 26 : 0,
      )
      .setScale(1 - aire, 1 + aire)
      .setRotation(andando ? Math.sin(t * 11) * 0.08 : 0);
    this.chirridos.setAlpha(this.nombre === 'chirriar' && Math.sin(t * 26) > -0.2 ? 1 : 0);
    const parpadeo = t % 3.4 < 0.12;
    this.pupilas.forEach((pupila, i) => {
      const lugar = pupilas[i];
      pupila.setVisible(!!lugar && !parpadeo);
      if (lugar) pupila.setPosition(lugar[0] + Math.sin(t * 1.3) * 3, lugar[1]);
    });

    this.polvo += ((this.nombre === 'oculto' ? 1 : 0) - this.polvo) * (1 - Math.exp(-delta / 110));
    this.nubes.forEach((nube, i) => {
      const angulo = (i / NUBES) * Math.PI * 2 + t * 0.8;
      nube
        .setPosition(Math.cos(angulo) * 118, -58 + Math.sin(angulo) * 34)
        .setScale((0.9 + 0.2 * Math.sin(t * 2.6 + i * 1.7)) / DENSIDAD)
        .setAlpha(this.polvo * 0.92)
        .setVisible(this.polvo > 0.02);
    });
  }
}
