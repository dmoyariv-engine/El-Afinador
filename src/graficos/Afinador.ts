import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import type { Util } from '../datos/objetos';
import { ADEMANES, type Ademan, type Cara, type Cuerpo, type Mano, type Partes } from './ademanes';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';

const PIEZA_MANO: Record<Mano, NombrePieza> = {
  cadera: 'afinador_mano',
  alta: 'afinador_mano_alta',
  cara: 'afinador_mano_cara',
};
/** Cada cuánto parpadea, como mucho. */
const PARPADEO = 4200;
/** Dónde está cada parte cuando no hace nada. */
const REPOSO: Record<
  keyof Partes,
  { readonly x: number; readonly y: number; readonly escala: number }
> = {
  figura: { x: 0, y: 0, escala: 1 },
  cuello: { x: 0, y: -85, escala: 1 },
  gorro: { x: 0, y: 0, escala: 1 },
  hombro: { x: 13, y: -66, escala: 1 },
  mano: { x: -11, y: -66, escala: 1 / DENSIDAD },
  bufanda: { x: -10, y: -74, escala: 1 },
  pie: { x: 10, y: -26, escala: 1 / DENSIDAD },
  otroPie: { x: -6, y: -26, escala: 1 / DENSIDAD },
};

/** Dónde se prende cada chapa en el gorro, por orden de llegada. */
const CHAPAS = [
  [14, -39],
  [4, -36],
  [-7, -37],
  [9, -49],
  [-3, -47],
  [4, -56],
  [-12, -46],
] as const;

/** El protagonista: diminuto, con gorro y caja de herramientas. El origen está entre las botas. */
export class Afinador extends Phaser.GameObjects.Container {
  private readonly partes: Partes;
  private readonly cara: Phaser.GameObjects.Image;
  private readonly util: Phaser.GameObjects.Image;
  private readonly caja: Phaser.GameObjects.Container;
  private readonly diapason: Phaser.GameObjects.Image;
  private pasos: readonly Phaser.Tweens.Tween[] = [];
  private expresion: Cara = 'normal';
  /** Cambia con cada ademán, para que el anterior no siga. */
  private turno = 0;
  private enAdeman = false;
  private alDejarlo: (() => void) | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.cara = pieza(scene, 0, 0, 'cara_normal');
    const gorro = scene.add.container(0, 0, [pieza(scene, 0, 0, 'gorro')]);
    const cabeza = scene.add.container(0, 0, [this.cara, gorro]);
    const tela = pieza(scene, 0, 0, 'afinador_bufanda');
    const mazo = pieza(scene, 0, 0, 'afinador_brazo');
    const cuello = scene.add.container(0, -85, [cabeza]);
    const bufanda = scene.add.container(-10, -74, [tela]);
    const hombro = scene.add.container(13, -66, [mazo]);
    const mano = pieza(scene, -11, -66, 'afinador_mano');
    const otroPie = pieza(scene, -6, -26, 'afinador_pierna');
    const pie = pieza(scene, 10, -26, 'afinador_pierna');
    this.util = pieza(scene, 40, -46, 'fuelle')
      .setScale(0.75 / DENSIDAD)
      .setVisible(false);
    this.diapason = pieza(scene, -18, -36, 'diapason').setAngle(-14).setVisible(false);
    this.caja = scene.add.container(-62, 0, [this.diapason, pieza(scene, 0, 0, 'caja')]);
    const figura = scene.add.container(0, 0, [
      otroPie,
      pie,
      bufanda,
      pieza(scene, 0, 0, 'afinador_cuerpo'),
      cuello,
      hombro,
      this.util,
      mano,
    ]);
    this.partes = { figura, cuello, gorro, hombro, mano, bufanda, pie, otroPie };
    this.add([pieza(scene, -20, 1, 'sombra').setScale(0.3, 0.45), this.caja, figura]);
    scene.add.existing(this);

    // Respira siempre, también en medio de un ademán: por eso va en otras capas.
    const vaiven = { duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' };
    scene.tweens.add({ ...vaiven, targets: cabeza, y: 2, angle: 2.5 });
    scene.tweens.add({ ...vaiven, targets: tela, angle: { from: -7, to: 9 }, duration: 620 });
    scene.tweens.add({ ...vaiven, targets: mazo, angle: 3, duration: 1100 });
    this.parpadear();
  }

  private parpadear(): void {
    this.scene.time.delayedCall(PARPADEO * (0.4 + Math.random() * 0.6), () => {
      if (!this.active) return;
      if (this.expresion === 'normal') {
        this.poner('parpado');
        this.scene.time.delayedCall(110, () => {
          if (this.active && this.expresion === 'parpado' && !this.enAdeman) this.poner('normal');
        });
      }
      this.parpadear();
    });
  }

  private poner(cara: Cara): void {
    this.expresion = cara;
    cambiarPieza(this.cara, `cara_${cara}`);
  }

  /** Pone una cara durante un momento. */
  expresar(cara: Cara, ms = 700): void {
    this.poner(cara);
    const { turno } = this;
    this.scene.time.delayedCall(ms, () => {
      if (this.active && turno === this.turno && !this.enAdeman) this.poner('normal');
    });
  }

  get distraido(): boolean {
    return this.enAdeman;
  }

  get andando(): boolean {
    return this.pasos.length > 0;
  }

  /** Hace algo por su cuenta. Lo deja a medias en cuanto hay otra cosa que hacer. */
  async hacer(ademan: Ademan): Promise<void> {
    this.componer();
    const turno = ++this.turno;
    this.enAdeman = true;
    // Si otra cosa lo interrumpe, quien lo estuviera esperando sigue adelante.
    const dejado = new Promise<void>((seguir) => (this.alDejarlo = seguir));
    await Promise.race([ADEMANES[ademan](this.cuerpo(turno)), dejado]);
    if (turno === this.turno) this.componer();
  }

  private cuerpo(turno: number): Cuerpo {
    const { scene, partes } = this;
    // Una espera interrumpida se queda pendiente: así el ademán no continúa.
    const vivo = (empezar: (acabar: () => void) => void): Promise<void> =>
      new Promise((seguir) => {
        if (turno !== this.turno) return;
        empezar(() => {
          if (turno === this.turno && this.active) seguir();
        });
      });
    /** Las posturas se cuentan desde el reposo de cada parte y sin la densidad de las imágenes. */
    const destino = (parte: keyof Partes, postura: Parameters<Cuerpo['llevar']>[1]): object => {
      const { x, y, escala } = REPOSO[parte];
      const { x: dx, y: dy, scaleX, scaleY, angle } = postura;
      return {
        ...(dx === undefined ? {} : { x: x + dx }),
        ...(dy === undefined ? {} : { y: y + dy }),
        ...(angle === undefined ? {} : { angle }),
        ...(scaleX === undefined ? {} : { scaleX: scaleX * escala }),
        ...(scaleY === undefined ? {} : { scaleY: scaleY * escala }),
      };
    };
    return {
      partes,
      llevar: (parte, postura, ms, ease = 'Sine.inOut') =>
        vivo((acabar) => {
          scene.tweens.add({
            targets: partes[parte],
            ...destino(parte, postura),
            duration: ms,
            ease,
            onComplete: acabar,
          });
        }),
      menear: (parte, postura, ms, veces) =>
        vivo((acabar) => {
          scene.tweens.add({
            targets: partes[parte],
            ...destino(parte, postura),
            duration: ms,
            yoyo: true,
            repeat: veces - 1,
            ease: 'Sine.inOut',
            onComplete: acabar,
          });
        }),
      esperar: (ms) => vivo((acabar) => scene.time.delayedCall(ms, acabar)),
      poner: (cara, mano = 'cadera') => {
        if (turno !== this.turno) return;
        this.poner(cara);
        cambiarPieza(partes.mano, PIEZA_MANO[mano]);
      },
      soltar: (nombre, x, y, [dx, dy], tamano = 1) => {
        if (turno !== this.turno) return;
        const suelta = pieza(scene, x, y, nombre).setScale((0.6 * tamano) / DENSIDAD);
        this.add(suelta);
        scene.tweens.add({
          targets: suelta,
          x: x + dx,
          y: y + dy,
          scale: tamano / DENSIDAD,
          alpha: { from: 1, to: 0 },
          duration: 850,
          ease: 'Quad.out',
          onComplete: () => suelta.destroy(),
        });
      },
      sonar: (efecto) => {
        if (turno === this.turno) sonido.efecto(efecto);
      },
    };
  }

  /** Deja el ademán que tenga a medias y vuelve a su postura. */
  componer(): void {
    if (!this.enAdeman) return;
    this.turno++;
    this.enAdeman = false;
    this.alDejarlo?.();
    for (const nombre of Object.keys(REPOSO) as (keyof Partes)[]) {
      const { x, y, escala } = REPOSO[nombre];
      this.scene.tweens.killTweensOf(this.partes[nombre]);
      this.partes[nombre].setPosition(x, y).setScale(escala).setAngle(0);
    }
    cambiarPieza(this.partes.mano, 'afinador_mano');
    this.poner('normal');
  }

  /** Enseña el diapasón asomando de la caja de herramientas. */
  llevarDiapason(lo = true): this {
    this.diapason.setVisible(lo);
    return this;
  }

  /** La caja se remueve sola: dentro hay algo que no ha visto. */
  removerCaja(): void {
    this.scene.tweens.add({
      targets: this.caja,
      angle: { from: -7, to: 7 },
      duration: 80,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.caja.setAngle(0),
    });
  }

  /** El nido de la Guardiana viaja sobre la caja. */
  llevarNido(): void {
    this.caja.add(pieza(this.scene, 0, -52, 'nido').setScale(0.5 / DENSIDAD));
  }

  /** Se prende en el gorro una chapa por cada cosa que ha aprendido. */
  prender(habilidades: readonly Habilidad[]): this {
    const { gorro } = this.partes;
    for (const habilidad of habilidades) {
      const [x, y] = CHAPAS[gorro.length - 1]!;
      gorro.add(pieza(this.scene, x, y, `chapa_${habilidad}`));
    }
    return this;
  }

  /** Lugar del gorro en la escena. */
  get sitioGorro(): { x: number; y: number } {
    return { x: this.x + 6 * this.scaleX, y: this.y - 126 * this.scaleY };
  }

  /** Lugar de la caja en la escena, para guardar en ella lo que se recoge. */
  get sitioCaja(): { x: number; y: number } {
    return { x: this.x - 80 * this.scaleX, y: this.y - 60 * this.scaleY };
  }

  /** Cambia el mazo por otra cosa; null lo devuelve a la mano. */
  empunar(util: Util | null): void {
    this.componer();
    this.util.setVisible(util !== null);
    this.partes.hombro.setVisible(util === null);
    if (!util) return;
    cambiarPieza(this.util, util).setScale((util === 'fuelle' ? 0.75 : 0.9) / DENSIDAD);
  }

  soplar(): void {
    this.componer();
    this.scene.tweens.add({
      targets: this.util,
      scaleY: 0.35 / DENSIDAD,
      duration: 160,
      yoyo: true,
      ease: 'Quad.in',
    });
    this.scene.tweens.add({ targets: this.partes.figura, angle: -8, duration: 160, yoyo: true });
  }

  /** Un soplido le arranca el gorro, que vuelve a caer en su sitio. */
  perderGorro(): void {
    this.componer();
    this.poner('asombro');
    const { gorro } = this.partes;
    this.scene.tweens.add({
      targets: gorro,
      angle: { from: 0, to: 360 },
      duration: 1100,
      onComplete: () => gorro.setAngle(0),
    });
    this.scene.tweens.add({
      targets: gorro,
      y: -165,
      duration: 550,
      yoyo: true,
      ease: 'Quad.out',
      onComplete: () => this.poner('normal'),
    });
  }

  mirarA(x: number): void {
    if (Math.abs(x - this.x) < 1) return;
    this.scaleX = Math.abs(this.scaleX) * (x < this.x ? -1 : 1);
  }

  /** Da pasos cortos y arrastra la caja a saltitos. */
  andar(): void {
    this.componer();
    if (this.pasos.length) return;
    const paso = { duration: 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' };
    const { otroPie, pie } = this.partes;
    this.pasos = [
      this.scene.tweens.add({ ...paso, targets: otroPie, angle: { from: -30, to: 30 } }),
      this.scene.tweens.add({ ...paso, targets: pie, angle: { from: 30, to: -30 } }),
      this.scene.tweens.add({ ...paso, targets: this.partes.figura, y: -5, angle: 4 }),
      this.scene.tweens.add({ ...paso, targets: this.caja, y: -6, angle: 7, delay: 60 }),
    ];
  }

  parar(): void {
    this.componer();
    const { figura, pie, otroPie } = this.partes;
    for (const paso of this.pasos) paso.stop();
    this.pasos = [];
    for (const parte of [pie, otroPie, this.caja]) parte.setAngle(0);
    this.caja.y = 0;
    figura.setAngle(0).setY(0);
  }

  /** Salta y usa la herramienta. */
  actuar(): void {
    this.componer();
    this.scene.tweens.add({
      targets: this.partes.figura,
      y: -34,
      x: 16,
      duration: 130,
      yoyo: true,
      ease: 'Quad.out',
    });
    this.scene.tweens.add({
      targets: this.partes.figura,
      angle: { from: -10, to: 16 },
      duration: 150,
      yoyo: true,
      onComplete: () => this.partes.figura.setAngle(0),
    });
  }

  recibirGolpe(): void {
    this.componer();
    this.expresar('asombro');
    this.scene.tweens.add({
      targets: this.partes.figura,
      angle: -28,
      x: -30,
      duration: 140,
      yoyo: true,
    });
  }

  caer(): void {
    this.componer();
    this.poner('peste');
    this.scene.tweens.add({
      targets: this.partes.figura,
      angle: -90,
      duration: 500,
      ease: 'Bounce.out',
    });
  }
}
