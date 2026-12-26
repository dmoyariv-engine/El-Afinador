import type * as Phaser from 'phaser';
import type { Dibujo } from '../datos/aventura';
import { DENSIDAD, pieza, type NombrePieza } from './piezas';

/** Piezas de cada dibujo, desde el centro de su hueco, y su tamaño. */
const DIBUJOS: Record<Dibujo, readonly [number, ...(readonly [NombrePieza, number, number])[]]> = {
  tela: [0.72, ['tela', 0, 56]],
  pajaro: [0.85, ['pajaro', 0, 46], ['pajaro_cabeza', 26, -30]],
  corto: [0.36, ['tubo_corto', 0, 120]],
  mediano: [0.36, ['tubo_mediano', 0, 120]],
  largo: [0.36, ['tubo_largo', 0, 120]],
  cajon: [0.95, ['cajon', 0, 0]],
  carcoma: [0.95, ['pista_inflarse', 0, 0]],
  zancuda: [0.95, ['zpista_embestir', 0, 0]],
  salida: [1.1, ['salida', 0, 0]],
  vuelta: [-1.1, ['salida', 0, 0]],
  diapason: [0.75, ['diapason', 0, 32]],
  fuelle: [0.6, ['fuelle', 0, 0]],
  valvula: [1, ['valvula', 0, 0]],
  ondas1: [0.62, ['onda', -36, 0]],
  ondas2: [0.62, ['onda', -46, 0], ['onda', -26, 0]],
  ondas3: [0.62, ['onda', -56, 0], ['onda', -36, 0], ['onda', -16, 0]],
  jaula: [0.5, ['jaula', 0, -78], ['fuelle', 0, 34]],
  barril: [0.65, ['barril', 0, 48]],
  plato: [0.55, ['plato', 0, 24]],
};

const CENTRO = { x: 30, y: -104 };
const PASO = 70;

/** Viñeta que piensa el afinador: la única ayuda del juego, sin texto. */
export class Pensamiento {
  private globo: Phaser.GameObjects.Container | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  /** Sin dibujos, el globo vacío invita a preguntar. */
  mostrar(x: number, y: number, dibujos: readonly Dibujo[], duracion: number): void {
    this.globo?.destroy();
    // Cerca del borde derecho, el globo se abre hacia la izquierda.
    const lado = x > 960 ? -1 : 1;
    const fondo = pieza(this.scene, 0, 0, 'pensamiento');
    fondo.scaleX *= lado;
    const globo = this.scene.add.container(x, y, [fondo]).setScale(0);
    dibujos.forEach((dibujo, i) => {
      const [escala, ...partes] = DIBUJOS[dibujo];
      const hueco = this.scene.add
        .container(CENTRO.x * lado + (i - (dibujos.length - 1) / 2) * PASO, CENTRO.y, [
          ...partes.map(([nombre, px, py]) => pieza(this.scene, px, py, nombre)),
        ])
        // Una escala negativa refleja el dibujo.
        .setScale(escala, Math.abs(escala));
      globo.add(hueco);
      if (i > 0) {
        const flecha = pieza(this.scene, hueco.x - PASO / 2, CENTRO.y + 36, 'flecha');
        globo.add(flecha.setScale(0.8 / DENSIDAD));
      }
    });
    this.globo = globo;
    this.scene.tweens.chain({
      targets: globo,
      tweens: [
        { scale: 1, duration: 260, ease: 'Back.out' },
        { scale: 0, duration: 180, delay: duracion, ease: 'Back.in' },
      ],
    });
  }

  ocultar(): void {
    this.globo?.destroy();
    this.globo = null;
  }
}
