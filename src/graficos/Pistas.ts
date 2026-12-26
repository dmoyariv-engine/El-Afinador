import * as Phaser from 'phaser';
import type { Gesto } from '../datos/gestos';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from './piezas';

const PASO = 110;
/** Distancia entre los extremos de la flecha de vuelta tal como está dibujada. */
const ANCHO_BUCLE = 220;
const REPOSO = 0.88 / DENSIDAD;
const ACTUAL = 1.08 / DENSIDAD;

export type Retratos = 'pista' | 'zpista' | 'gpista';

/** Patrón de la criatura, en orden: medallones tapados que se descubren al ver cada gesto. */
export class Pistas {
  private readonly medallones: readonly Phaser.GameObjects.Image[];
  private readonly foco: Phaser.GameObjects.Image;
  private readonly flechas: readonly Phaser.GameObjects.Image[];

  constructor(
    private readonly scene: Phaser.Scene,
    x: number,
    y: number,
    /** Retratos de la criatura: cada una tiene los suyos. */
    private readonly retratos: Retratos,
    /** Gestos que ya se conocen al empezar. */
    private conocidas: readonly (Gesto | null)[],
  ) {
    const total = conocidas.length;
    const lugar = (i: number): number => x + (i - (total - 1) / 2) * PASO;
    this.foco = resplandor(scene, lugar(0), y, 92).setAlpha(0.6);
    const bucle = pieza(scene, x, y + 50, 'bucle');
    bucle.scaleX *= (PASO * (total - 1)) / ANCHO_BUCLE;
    this.flechas = [
      bucle,
      ...Array.from({ length: total - 1 }, (_, i) =>
        pieza(scene, lugar(i) + PASO / 2, y, 'flecha'),
      ),
    ];
    this.medallones = conocidas.map((gesto, i) =>
      pieza(scene, lugar(i), y, gesto ? `${retratos}_${gesto}` : 'pista_oculta').setScale(REPOSO),
    );
    scene.tweens.add({
      targets: this.foco,
      alpha: 0.3,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  /** Marca el turno en el que va la criatura. */
  situar(posicion: number): void {
    this.medallones.forEach((medallon, i) => {
      const actual = i === posicion;
      medallon.setTint(actual ? 0xffffff : 0xc4b8a4);
      if (actual) this.foco.x = medallon.x;
      this.scene.tweens.killTweensOf(medallon);
      this.scene.tweens.add({
        targets: medallon,
        scale: actual ? ACTUAL : REPOSO,
        duration: 220,
        ease: 'Back.out',
      });
    });
  }

  /** Destapa los gestos que el jugador acaba de conocer. */
  descubrir(gestos: readonly (Gesto | null)[]): void {
    gestos.forEach((gesto, i) => {
      if (!gesto || this.conocidas[i]) return;
      const medallon = this.medallones[i]!;
      this.scene.tweens.killTweensOf(medallon);
      this.scene.tweens.chain({
        targets: medallon,
        tweens: [
          {
            scaleX: 0,
            scaleY: ACTUAL,
            duration: 130,
            onComplete: () => cambiarPieza(medallon, `${this.retratos}_${gesto}`),
          },
          { scaleX: ACTUAL, duration: 300, ease: 'Back.out' },
        ],
      });
    });
    this.conocidas = gestos;
  }

  /** El patrón sigue al revés: todas las flechas se dan la vuelta. */
  invertir(): void {
    for (const flecha of this.flechas) {
      this.scene.tweens.add({
        targets: flecha,
        scaleX: -flecha.scaleX,
        duration: 600,
        ease: 'Back.inOut',
      });
    }
  }

  ocultar(): void {
    for (const imagen of [...this.medallones, ...this.flechas, this.foco]) imagen.setVisible(false);
  }
}
