import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Boton } from '../graficos/Boton';
import { escribir, tiempoDeLectura } from '../graficos/letra';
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
import type { Desenlace } from '../datos/aventura';
import { anotarRecuerdo, RECUERDOS, type Recuerdo } from '../movil/guardado';
import { decisionesFuelles } from './cines/decisionesFuelles';
import { decisionesMadera } from './cines/decisionesMadera';
import { decisionesTrompeteria } from './cines/decisionesTrompeteria';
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

/** Las del álbum de recuerdos, y lo que pasa después de cada decisión. */
export type Historia = Recuerdo | Desenlace;

export interface DatosCine {
  readonly recuerdo: Historia;
  /** Las que van detrás, sin volver al juego entre medias. */
  readonly sigue?: readonly Historia[];
  /** Partida en curso, si la historia depende de ella. */
  readonly partida: Partida | null;
  /** Escena que sigue y lo que recibe. */
  readonly luego: { readonly escena: string; readonly datos?: object };
}

const GUIONES: Record<Historia, Guion> = {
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
  ...decisionesMadera,
  ...decisionesFuelles,
  ...decisionesTrompeteria,
};
/** La de abajo es más alta: en ella va escrito lo que se cuenta. */
const BANDA = { arriba: 58, abajo: 76 };
const SOBRA = 80;
const LETRA = { tamano: 33, ancho: 1200 };

/** Dónde va la capa para que se vea ese punto en el centro. */
const situar = ({
  x = ANCHO / 2,
  y = ALTO / 2,
  zoom = 1,
}: {
  x?: number;
  y?: number;
  zoom?: number;
}): { x: number; y: number; scale: number } => ({
  x: ANCHO / 2 - x * zoom,
  y: ALTO / 2 - y * zoom,
  scale: zoom,
});

/** Cinemáticas: planos dibujados con las mismas piezas del juego y una frase al pie. Se pueden saltar. */
export class Cine extends Phaser.Scene {
  partida: Partida | null = null;
  private datos!: DatosCine;
  private capa!: Phaser.GameObjects.Container;
  private acabada = false;
  private vivos: { actualizar(delta: number): void }[] = [];
  private frase!: Phaser.GameObjects.Text;
  /** Hasta cuándo hay que dejar la frase que está puesta. */
  private seLee = 0;

  constructor() {
    super('Cine');
  }

  init(datos: DatosCine): void {
    this.datos = datos;
    this.partida = datos.partida;
    this.acabada = false;
    this.vivos = [];
    this.seLee = 0;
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
    for (const [y, alto, origen] of [
      [BANDA.arriba, BANDA.arriba, 1],
      [ALTO - BANDA.abajo, BANDA.abajo, 0],
    ] as const) {
      // Sobresalen de la pantalla para que al temblar no asome nada.
      const banda = this.add
        .rectangle(ANCHO / 2, y, ANCHO + SOBRA, alto + SOBRA, 0x0d0805)
        .setOrigin(0.5, origen)
        .setDepth(8);
      this.tweens.add({ targets: banda, y: { from: origen ? 0 : ALTO, to: y }, duration: 500 });
    }
    this.frase = escribir(this, ANCHO / 2, ALTO - BANDA.abajo / 2, '', LETRA).setDepth(9);
    new Boton(this, 1222, 58, {
      icono: 'saltar',
      lado: 104,
      escala: 0.6,
      alPulsar: () => this.terminar(),
    }).setDepth(9);
    sonido.silencio();
    sonido.ambiente(null);
    void GUIONES[this.datos.recuerdo].contar(this).then(async () => {
      await this.leer();
      this.terminar();
    });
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
    const recuerdo = RECUERDOS.find((cual) => cual === this.datos.recuerdo);
    if (recuerdo) anotarRecuerdo(recuerdo);
    sonido.callar();
    this.cameras.main.fadeOut(500, 13, 8, 5);
    this.time.delayedCall(540, () => {
      const [recuerdo, ...sigue] = this.datos.sigue ?? [];
      const { escena, datos } = this.datos.luego;
      if (recuerdo) this.scene.restart({ ...this.datos, recuerdo, sigue } satisfies DatosCine);
      else this.scene.start(escena, datos);
    });
  }

  /** Escribe una frase al pie. Si la anterior no ha dado tiempo a leerse, la espera. */
  async decir(texto: string): Promise<void> {
    await this.leer();
    this.frase.setText(texto).setAlpha(0).setScale(1);
    if (this.frase.width > LETRA.ancho) this.frase.setScale(LETRA.ancho / this.frase.width);
    this.tweens.add({ targets: this.frase, alpha: 1, duration: 260 });
    this.seLee = this.time.now + tiempoDeLectura(texto);
  }

  private async leer(): Promise<void> {
    const falta = this.seLee - this.time.now;
    if (falta > 0) await this.esperar(falta);
  }

  /** Cambia de plano con un fundido, cuando ya se ha podido leer lo anterior. Lo que había se retira. */
  async plano(montar: (cine: Cine) => void, fundido = 500): Promise<void> {
    await this.leer();
    const vieja = this.capa;
    const hayAlgo = vieja.length > 0;
    if (hayAlgo) {
      this.cameras.main.fadeOut(fundido, 13, 8, 5);
      await this.esperar(fundido + 30);
    }
    vieja.destroy();
    this.vivos = [];
    this.frase.setText('');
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

  /** Mete en el plano el decorado de una pantalla del juego, entero. */
  montar<T>(hacer: () => T): T {
    const antes = new Set(this.children.list);
    const decorado = hacer();
    this.capa.add(this.children.list.filter((objeto) => !antes.has(objeto)));
    return decorado;
  }

  /** Personaje que se mueve solo en cada fotograma. */
  animar<T extends Phaser.GameObjects.GameObject & { actualizar(delta: number): void }>(
    personaje: T,
  ): T {
    this.vivos.push(personaje);
    return this.meter(personaje);
  }

  /** Acerca o desplaza el plano entero. */
  encuadre(
    desde: { x?: number; y?: number; zoom?: number },
    hasta: { x?: number; y?: number; zoom?: number },
    duration: number,
    ease = 'Sine.inOut',
  ): void {
    const inicio = situar(desde);
    this.capa.setPosition(inicio.x, inicio.y).setScale(inicio.scale);
    this.acercar(hasta, duration, ease);
  }

  /** Mueve la cámara desde donde esté. */
  acercar(
    hasta: { x?: number; y?: number; zoom?: number },
    duration: number,
    ease = 'Sine.inOut',
  ): void {
    this.tweens.killTweensOf(this.capa);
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
