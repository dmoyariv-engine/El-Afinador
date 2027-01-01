import type * as Phaser from 'phaser';
import { ROTULO } from '../datos/textos';
import { escribir, tiempoDeLectura, TINTAS } from './letra';
import { ANCHO, fijar } from './piezas';

const PLACA = { fondo: 0x20150c, borde: 0x6b4a2a, aire: 18 };
/** A la derecha quedan los botones del mapa, la libreta y la pausa. */
const META = { x: 22, y: 20, ancho: 800, tamano: 28, sobra: 1800 };
const APUNTE = { y: 672, tamano: 31, ancho: 1040 };
const TITULO = { y: 250, ms: 3200 };
const FUNDIDO = 320;

/**
 * Lo que se lee mientras se juega: a qué se va, lo que se comenta al vuelo y en qué barrio se entra. No para
 * el juego, no se puede tocar y se borra solo.
 */
export class Rotulos {
  private puesta: Phaser.GameObjects.Container | null = null;
  private apuntado: Phaser.GameObjects.Container | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  /** Lo que se busca, arriba a la izquierda: lo de ahora o, si aquí hay otra cosa que hacer, lo de aquí. */
  buscar(cuando: 'ahora' | 'aqui', texto: string): void {
    const ahora = escribir(this.scene, 0, 0, `${ROTULO[cuando]}:`, {
      tamano: META.tamano,
      color: TINTAS.luz,
    }).setOrigin(0);
    const frase = escribir(this.scene, ahora.width + 6, 0, texto, {
      tamano: META.tamano,
      ancho: META.ancho,
      alinear: 'left',
    }).setOrigin(0);
    const ancho = ahora.width + 6 + frase.width;
    this.quitar(this.puesta);
    this.puesta = this.poner(META.x + PLACA.aire, META.y, [
      this.placa(ancho, frase.height).setOrigin(0).setPosition(-PLACA.aire, -6),
      ahora,
      frase,
    ]);
    this.durar(this.puesta, tiempoDeLectura(texto) + META.sobra);
  }

  /** Un comentario, abajo y en el centro. El nuevo tapa al anterior. */
  apuntar(texto: string): void {
    const frase = escribir(this.scene, 0, 0, texto, {
      tamano: APUNTE.tamano,
      ancho: APUNTE.ancho,
    });
    this.quitar(this.apuntado);
    this.apuntado = this.poner(ANCHO / 2, APUNTE.y, [this.placa(frase.width, frase.height), frase]);
    this.durar(this.apuntado, tiempoDeLectura(texto));
  }

  /** El nombre del barrio al que se llega. */
  titular({ nombre, que }: { readonly nombre: string; readonly que: string }): void {
    const grande = escribir(this.scene, 0, -26, nombre, { tamano: 76, color: TINTAS.luz });
    const debajo = escribir(this.scene, 0, 44, que, { tamano: 34 });
    for (const letras of [grande, debajo]) letras.setStroke('#1a0f07', 10);
    this.durar(this.poner(ANCHO / 2, TITULO.y, [grande, debajo]), TITULO.ms);
  }

  private placa(ancho: number, alto: number): Phaser.GameObjects.Rectangle {
    return this.scene.add
      .rectangle(0, 0, ancho + PLACA.aire * 2, alto + 12, PLACA.fondo, 0.9)
      .setStrokeStyle(3, PLACA.borde);
  }

  private poner(
    x: number,
    y: number,
    cosas: Phaser.GameObjects.GameObject[],
  ): Phaser.GameObjects.Container {
    const grupo = fijar(this.scene.add.container(x, y, cosas));
    grupo.setDepth(1).setAlpha(0);
    this.scene.tweens.add({ targets: grupo, alpha: 1, duration: FUNDIDO });
    return grupo;
  }

  private durar(grupo: Phaser.GameObjects.Container, ms: number): void {
    this.scene.time.delayedCall(ms + FUNDIDO, () => this.quitar(grupo));
  }

  private quitar(grupo: Phaser.GameObjects.Container | null): void {
    if (!grupo?.active) return;
    this.scene.tweens.killTweensOf(grupo);
    this.scene.tweens.add({
      targets: grupo,
      alpha: 0,
      duration: FUNDIDO,
      onComplete: () => grupo.destroy(),
    });
  }
}
