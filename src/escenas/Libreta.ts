import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ROTULO } from '../datos/textos';
import { Boton } from '../graficos/Boton';
import { escribir } from '../graficos/letra';
import {
  cargarFondoEncima,
  DENSIDAD,
  encuadrar,
  pieza,
  traerGrupo,
  type NombrePieza,
} from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import { decidido, metas, mision, sabido } from '../logica/historia';
import type { Partida } from '../logica/partida';

export interface DatosLibreta {
  /** Pantalla que se queda parada debajo. */
  readonly desde: string;
  readonly partida: Partida;
}

const TINTA = { texto: '#2f1c0c', titulo: '#8c2a1a', apagada: '#6f5230' };
/** Lo que se puede escribir de cada hoja. */
const HOJA = { izquierda: 92, derecha: 682, ancho: 508, titulo: 82, arriba: 128 };
const LETRA = { titulo: 40, grande: 32, normal: 27 };
const VINETA = { escala: 0.27, ancho: 128, alto: 126, arriba: 168 };
const PASAR = { x: 1146, y: 622 };
/** Con más, no caben. Lo que no sale ahora saldrá cuando se cumpla algo de lo que sí. */
const CABEN = 2;

/**
 * La libreta del afinador: a qué va, lo que sabe y, pasando la hoja, lo que ha decidido. Se abre encima de
 * la pantalla en la que esté.
 */
export class Libreta extends Phaser.Scene {
  private datos!: DatosLibreta;
  private hoja: Phaser.GameObjects.GameObject[] = [];
  private enDecisiones = false;
  private rotulo!: Phaser.GameObjects.Text;

  constructor() {
    super('Libreta');
  }

  init(datos: DatosLibreta): void {
    this.datos = datos;
    this.hoja = [];
    this.enDecisiones = false;
  }

  preload(): void {
    cargarFondoEncima(this, 'fondo_libreta');
  }

  create(): void {
    encuadrar(this);
    this.scene.bringToTop();
    pieza(this, 0, 0, 'fondo_libreta');
    this.rotulo = escribir(this, PASAR.x - 66, PASAR.y, '', { tamano: 28, color: TINTA.titulo });
    this.rotulo.setOrigin(1, 0.5);
    new Boton(this, PASAR.x, PASAR.y, {
      icono: 'jugar',
      lado: 116,
      escala: 0.56,
      alPulsar: () => this.pasar(),
    });
    zonaTactil(this, PASAR.x - 200, PASAR.y, 270, 100).on(Phaser.Input.Events.POINTER_UP, () =>
      this.pasar(),
    );
    new Boton(this, 1222, 58, {
      icono: 'cerrar',
      lado: 104,
      escala: 0.6,
      alPulsar: () => this.cerrar(),
    });
    this.escribirHoja();
    this.cameras.main.fadeIn(220, 20, 16, 13);
  }

  private pasar(): void {
    sonido.efecto('tela');
    this.enDecisiones = !this.enDecisiones;
    this.escribirHoja();
  }

  private cerrar(): void {
    sonido.efecto('boton');
    this.scene.stop();
    this.scene.resume(this.datos.desde);
  }

  private escribirHoja(): void {
    for (const cosa of this.hoja) cosa.destroy();
    this.hoja = [];
    this.rotulo.setText(this.enDecisiones ? ROTULO.buscas : ROTULO.decidido);
    if (this.enDecisiones) {
      void this.escribirDecidido();
      return;
    }
    this.escribirMetas();
    this.escribirSabido();
  }

  private escribirMetas(): void {
    const { ahora, tambien, favores } = metas(this.datos.partida);
    const x = HOJA.izquierda;
    this.linea(x, HOJA.titulo, ROTULO.buscas, LETRA.titulo, TINTA.titulo);
    let y = HOJA.arriba + this.linea(x, HOJA.arriba, mision(this.datos.partida), LETRA.normal) + 14;
    y += this.linea(x, y, ROTULO.ahora, LETRA.normal, TINTA.titulo);
    y += this.linea(x, y, ahora, LETRA.grande) + 14;
    for (const [rotulo, lista] of [
      [ROTULO.tambien, tambien],
      [ROTULO.favores, favores],
    ] as const) {
      if (!lista.length) continue;
      y += this.linea(x, y, rotulo, LETRA.normal, TINTA.titulo);
      y += this.lista(x, y, lista.slice(0, CABEN)) + 10;
    }
  }

  private escribirSabido(): void {
    this.linea(HOJA.derecha, HOJA.titulo, ROTULO.sabes, LETRA.titulo, TINTA.titulo);
    this.lista(HOJA.derecha, HOJA.arriba, sabido(this.datos.partida));
  }

  /** Cada decisión con su viñeta: cuatro por hoja. */
  private async escribirDecidido(): Promise<void> {
    await traerGrupo(this, 'decisiones');
    if (!this.enDecisiones) return;
    this.linea(HOJA.izquierda, HOJA.titulo, ROTULO.decidido, LETRA.titulo, TINTA.titulo);
    const cosas = decidido(this.datos.partida);
    if (!cosas.length) {
      this.linea(HOJA.izquierda, HOJA.arriba, ROTULO.nada, LETRA.normal, TINTA.apagada);
    }
    cosas.forEach(({ decision, opcion, texto }, i) => {
      const x = i < 4 ? HOJA.izquierda : HOJA.derecha;
      const y = VINETA.arriba + (i % 4) * VINETA.alto;
      const dibujo = pieza(
        this,
        x + VINETA.ancho / 2,
        y,
        `vineta_${decision}_${opcion}` as NombrePieza,
      );
      const letras = escribir(this, x + VINETA.ancho + 14, y, texto, {
        tamano: LETRA.normal,
        color: TINTA.texto,
        ancho: HOJA.ancho - VINETA.ancho - 14,
        alinear: 'left',
      });
      this.hoja.push(dibujo.setScale(VINETA.escala / DENSIDAD), letras.setOrigin(0, 0.5));
    });
  }

  private lista(x: number, y: number, frases: readonly string[]): number {
    const arriba = y;
    for (const frase of frases) {
      this.linea(x, y, '·', LETRA.normal, TINTA.titulo);
      y += this.linea(x + 20, y, frase, LETRA.normal, TINTA.texto, HOJA.ancho - 20) + 2;
    }
    return y - arriba;
  }

  /** Escribe algo y devuelve cuánto ocupa de alto. */
  private linea(
    x: number,
    y: number,
    texto: string,
    tamano: number,
    color = TINTA.texto,
    ancho = HOJA.ancho,
  ): number {
    const letras = escribir(this, x, y, texto, { tamano, color, ancho, alinear: 'left' });
    letras.setOrigin(0, tamano === LETRA.titulo ? 0.5 : 0);
    this.hoja.push(letras);
    return letras.height - 6;
  }
}

/** Abre la libreta y deja parada la pantalla de debajo. */
export function abrirLibreta(scene: Phaser.Scene, partida: Partida): void {
  sonido.efecto('boton');
  scene.scene.pause();
  scene.scene.launch('Libreta', { desde: scene.scene.key, partida } satisfies DatosLibreta);
}
