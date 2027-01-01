import * as Phaser from 'phaser';
import type { Direccion } from '../logica/rayo';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';
import type { PoseDeCombate } from './poses';

type Animo = 'loca' | 'triste' | 'afinada';

const CABEZA: Record<Animo, NombrePieza> = {
  loca: 'trompeton_cabeza',
  triste: 'trompeton_cabeza_triste',
  afinada: 'trompeton_cabeza_afinada',
};
const HOMBRO = { x: 42, y: -96 };
const CUELLO = -136;
/** Cuánto tiembla y cada cuánto respira según cómo esté. */
const TEMBLOR: Record<Animo, readonly [number, number]> = {
  loca: [1.8, 26],
  triste: [0.6, 14],
  afinada: [0, 0],
};

/**
 * El heraldo del barrio: cuerpo de soldado y, por cabeza, una trompeta que apunta a donde grita. Perdió la
 * lengüeta, y sin ella solo sabe chillar. El origen está entre las botas. De perfil, mira a la izquierda.
 */
export class Trompeton extends Phaser.GameObjects.Container {
  private readonly figura: Phaser.GameObjects.Container;
  private readonly cabeza: Phaser.GameObjects.Container;
  private readonly cara: Phaser.GameObjects.Image;
  private readonly bocina: Phaser.GameObjects.Container;
  private readonly lengua: Phaser.GameObjects.Image;
  private readonly brazos: readonly Phaser.GameObjects.Image[];
  private tiempo = 0;
  private antes: number;
  /** Lo que se hincha al coger aire; al gritar se queda en negativo un momento. */
  private aire = 0;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    private animo: Animo = 'loca',
  ) {
    super(scene, x, y);
    this.antes = x;
    this.brazos = [-1, 1].map((lado) => {
      const brazo = pieza(scene, HOMBRO.x * lado, HOMBRO.y, 'trompeton_brazo');
      return brazo.setScale(lado / DENSIDAD, 1 / DENSIDAD);
    });
    this.lengua = pieza(scene, 0, 0, 'trompeton_lengua').setVisible(animo === 'afinada');
    this.bocina = scene.add.container(0, 0, [pieza(scene, 0, 0, 'trompeton_bocina'), this.lengua]);
    this.cara = pieza(scene, 0, 0, CABEZA[animo]);
    this.cabeza = scene.add.container(0, CUELLO, [this.bocina, this.cara]);
    this.figura = scene.add.container(0, 0, [
      pieza(scene, 0, 0, 'trompeton_cuerpo'),
      ...this.brazos,
      this.cabeza,
    ]);
    this.figura.scaleX = -1;
    this.add(this.figura);
    scene.add.existing(this);
  }

  /** Apunta con la bocina. Hacia arriba o abajo no cambia de lado. */
  mirar(direccion: Direccion, ms = 160): void {
    if (direccion === 'izquierda' || direccion === 'derecha') {
      this.figura.scaleX = direccion === 'derecha' ? 1 : -1;
    }
    const angle = { arriba: -90, abajo: 90, izquierda: 0, derecha: 0 }[direccion];
    this.scene.tweens.killTweensOf(this.bocina);
    this.scene.tweens.add({ targets: this.bocina, angle, duration: ms, ease: 'Back.out' });
  }

  /** Igual que las demás criaturas: la que está loca coge aire antes de gritar. */
  mostrar(pose: PoseDeCombate): void {
    if (pose === 'inflarse') this.hinchar(0.16, 260);
    else this.hinchar(0, 260);
    this.estar(pose === 'afinada' || this.animo === 'afinada' ? 'afinada' : 'loca');
  }

  estar(animo: Animo): this {
    this.animo = animo;
    cambiarPieza(this.cara, CABEZA[animo]);
    return this;
  }

  /** Con su lengüeta en su sitio. */
  arreglar(): this {
    this.lengua.setVisible(true);
    return this.estar('afinada');
  }

  hinchar(aire: number, ms: number): void {
    this.scene.tweens.killTweensOf(this);
    this.scene.tweens.add({ targets: this, aire, duration: ms, ease: 'Sine.out' });
  }

  /** Coge aire, grita y se queda vacío. */
  async gritar(alGritar: () => void): Promise<void> {
    const { scene } = this;
    this.hinchar(0.2, 260);
    for (const [i, brazo] of this.brazos.entries()) {
      scene.tweens.add({ targets: brazo, angle: i ? -70 : 70, duration: 240, yoyo: true, hold: 260 });
    }
    await new Promise<void>((seguir) => scene.time.delayedCall(300, seguir));
    if (!this.active) return;
    alGritar();
    this.hinchar(-0.08, 90);
    scene.tweens.add({
      targets: this.bocina,
      scale: 1.22,
      duration: 90,
      yoyo: true,
      hold: 120,
      onComplete: () => this.bocina.setScale(1),
    });
    scene.time.delayedCall(380, () => {
      if (this.active) this.hinchar(0, 300);
    });
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    const t = this.tiempo;
    const [amplitud, velocidad] = TEMBLOR[this.animo];
    const andando = Math.abs(this.x - this.antes) > 0.2;
    this.antes = this.x;
    const respira = Math.sin(t * (this.animo === 'loca' ? 5 : 2.2)) * 0.02 + this.aire;
    const lado = Math.sign(this.figura.scaleX);
    this.figura.setScale(lado * (1 + respira * 0.7), 1 + respira * 0.35);
    // Desfila: levanta una bota y luego la otra.
    this.figura.setPosition(
      Math.sin(t * velocidad) * amplitud,
      andando ? -Math.abs(Math.sin(t * 9)) * 12 : 0,
    );
    this.figura.setRotation(andando ? Math.sin(t * 9) * 0.07 : 0);
    this.cabeza.setAngle(this.animo === 'loca' ? Math.sin(t * 7) * 3 : Math.sin(t * 2) * 2);
  }
}
