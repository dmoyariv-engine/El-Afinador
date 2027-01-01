import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Boton } from '../graficos/Boton';
import {
  ALTO,
  ANCHO,
  cargarFondos,
  cargarGrupos,
  DENSIDAD,
  encuadrar,
  pieza,
  type Grupo,
  type NombreFondo,
  type NombrePieza,
} from '../graficos/piezas';
import type { Partida } from '../logica/partida';
import { ajustes } from '../movil/ajustes';
import { anotarRecuerdo, type Recuerdo } from '../movil/guardado';
import { descenso } from './cines/descenso';
import { despertar } from './cines/despertar';
import { fuera } from './cines/fuera';
import { heraldo } from './cines/heraldo';
import { marcha } from './cines/marcha';
import { ojo } from './cines/ojo';
import { origen } from './cines/origen';
import { puentes } from './cines/puentes';
import { siesta } from './cines/siesta';
import { suelo } from './cines/suelo';

export interface Guion {
  /** Barrio del que son sus dibujos. */
  readonly grupo: Grupo;
  readonly fondos: readonly NombreFondo[];
  readonly contar: (cine: Cine) => Promise<void>;
}

export interface DatosCine {
  readonly recuerdo: Recuerdo;
  /** Partida en curso, si la historia depende de ella. */
  readonly partida: Partida | null;
  /** Escena que sigue y lo que recibe. */
  readonly luego: { readonly escena: string; readonly datos?: object };
}

const GUIONES: Record<Recuerdo, Guion> = {
  origen,
  despertar,
  marcha,
  ojo,
  descenso,
  siesta,
  suelo,
  fuera,
  heraldo,
  puentes,
};
const BANDA = 58;
const SOBRA = 80;

/** Cinemáticas: planos dibujados con las mismas piezas del juego, sin texto. Se pueden saltar. */
export class Cine extends Phaser.Scene {
  partida: Partida | null = null;
  private datos!: DatosCine;
  private capa!: Phaser.GameObjects.Container;
  private acabada = false;
  private vivos: { actualizar(delta: number): void }[] = [];

  constructor() {
    super('Cine');
  }

  init(datos: DatosCine): void {
    this.datos = datos;
    this.partida = datos.partida;
    this.acabada = false;
    this.vivos = [];
  }

  preload(): void {
    const { grupo, fondos } = GUIONES[this.datos.recuerdo];
    cargarGrupos(this, [grupo]);
    cargarFondos(this, fondos);
  }

  create(): void {
    encuadrar(this);
    this.capa = this.add.container(0, 0);
    // Franjas de cine: así se distingue de lo que se juega.
    for (const [y, origen] of [
      [BANDA, 1],
      [ALTO - BANDA, 0],
    ] as const) {
      // Sobresalen de la pantalla para que al temblar no asome nada.
      const banda = this.add
        .rectangle(ANCHO / 2, y, ANCHO + SOBRA, BANDA + SOBRA, 0x0d0805)
        .setOrigin(0.5, origen)
        .setDepth(8);
      this.tweens.add({ targets: banda, y: { from: origen ? 0 : ALTO, to: y }, duration: 500 });
    }
    new Boton(this, 1222, 58, {
      icono: 'saltar',
      lado: 104,
      escala: 0.6,
      alPulsar: () => this.terminar(),
    }).setDepth(9);
    sonido.silencio();
    sonido.ambiente(null);
    void GUIONES[this.datos.recuerdo].contar(this).then(() => this.terminar());
  }

  override update(_tiempo: number, delta: number): void {
    for (const vivo of this.vivos) vivo.actualizar(delta);
  }

  /** Si algo falla a mitad, se da por vista: la historia sigue. */
  recomenzar(): void {
    this.terminar();
  }

  private terminar(): void {
    if (this.acabada) return;
    this.acabada = true;
    anotarRecuerdo(this.datos.recuerdo);
    sonido.callar();
    this.cameras.main.fadeOut(500, 13, 8, 5);
    this.time.delayedCall(540, () => {
      const { escena, datos } = this.datos.luego;
      this.scene.start(escena, datos);
    });
  }

  /** Cambia de plano con un fundido. Lo que había se retira. */
  async plano(montar: (cine: Cine) => void, fundido = 500): Promise<void> {
    const vieja = this.capa;
    const hayAlgo = vieja.length > 0;
    if (hayAlgo) {
      this.cameras.main.fadeOut(fundido, 13, 8, 5);
      await this.esperar(fundido + 30);
    }
    vieja.destroy();
    this.vivos = [];
    this.capa = this.add.container(0, 0);
    this.children.sendToBack(this.capa);
    montar(this);
    this.cameras.main.fadeIn(fundido, 13, 8, 5);
  }

  /** Añade una pieza al plano. */
  poner(x: number, y: number, nombre: NombrePieza, escala = 1): Phaser.GameObjects.Image {
    const imagen = pieza(this, x, y, nombre).setScale(escala / DENSIDAD);
    this.capa.add(imagen);
    return imagen;
  }

  meter<T extends Phaser.GameObjects.GameObject>(objeto: T): T {
    this.capa.add(objeto);
    return objeto;
  }

  /** Personaje que se mueve solo en cada fotograma. */
  animar<T extends { actualizar(delta: number): void }>(personaje: T): T {
    this.vivos.push(personaje);
    return personaje;
  }

  /** Acerca o desplaza el plano entero. */
  encuadre(
    desde: { x?: number; y?: number; zoom?: number },
    hasta: { x?: number; y?: number; zoom?: number },
    duration: number,
    ease = 'Sine.inOut',
  ): void {
    const situar = ({ x = ANCHO / 2, y = ALTO / 2, zoom = 1 }: typeof desde) => ({
      x: ANCHO / 2 - x * zoom,
      y: ALTO / 2 - y * zoom,
      scale: zoom,
    });
    const inicio = situar(desde);
    this.capa.setPosition(inicio.x, inicio.y).setScale(inicio.scale);
    this.tweens.add({ targets: this.capa, ...situar(hasta), duration, ease });
  }

  sacudir(ms: number, fuerza: number): void {
    if (!ajustes().menosMovimiento) this.cameras.main.shake(ms, fuerza);
  }

  onda(x: number, y: number, color: number, tamano = 7, duration = 1100): void {
    const circulo = this.add.circle(x, y, 40).setStrokeStyle(6, color);
    this.capa.add(circulo);
    this.tweens.add({
      targets: circulo,
      scale: tamano,
      alpha: 0,
      duration,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }
}

/** Pasa de una pantalla a una cinemática y vuelve después a donde se diga. */
export function verCine(scene: Phaser.Scene, datos: DatosCine): void {
  scene.scene.start('Cine', datos);
}
