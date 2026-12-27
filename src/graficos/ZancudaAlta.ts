import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, pieza, resplandor, type NombrePieza } from './piezas';

type Imagen = Phaser.GameObjects.Image;

/** Largo de cada tramo de zanco tal como está dibujado. */
const TRAMO = 300;
const CADERAS = [-44, -16, 16, 44] as const;
const ESCALA_CUERPO = 1.5;
const ALTURA_ARCO = 150;

export type PoseAlta = 'oculto' | 'inflarse' | 'chirriar' | 'embestir' | 'afinada' | 'aflojarse';

const PUPILAS: Partial<Record<PoseAlta, readonly (readonly [number, number])[]>> = {
  oculto: [
    [-25, -88],
    [6, -91],
  ],
  inflarse: [
    [-34, -110],
    [6, -113],
  ],
  chirriar: [
    [-24, -116],
    [9, -119],
  ],
  embestir: [
    [-68, -81],
    [-35, -84],
  ],
};

interface Pata {
  readonly muslo: Imagen;
  readonly tibia: Imagen;
  readonly pie: Imagen;
  readonly mariposa: Imagen;
  readonly luz: Imagen;
  /** Dónde está el pie ahora mismo. */
  readonly sitio: { x: number; y: number };
  tensada: boolean;
}

/** Zancuda vista desde debajo de ella: cuerpo arriba y cuatro zancos que pisan donde se les diga. */
export class ZancudaAlta {
  private readonly tronco: Phaser.GameObjects.Container;
  private readonly cuerpo: Imagen;
  private readonly pendulo: Imagen;
  private readonly pupilas: readonly Imagen[];
  private readonly patas: readonly Pata[];
  private pose: PoseAlta = 'oculto';
  private tiempo = 0;
  private quieta = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly x: number,
    private y: number,
    private readonly suelo: number,
    pies: readonly number[],
  ) {
    this.patas = pies.map((px) => ({
      muslo: pieza(scene, 0, 0, 'zanco'),
      tibia: pieza(scene, 0, 0, 'zanco'),
      pie: pieza(scene, 0, 0, 'zanco_pie'),
      luz: resplandor(scene, 0, 0, 74).setAlpha(0),
      mariposa: pieza(scene, 0, 0, 'mariposa_no'),
      sitio: { x: px, y: suelo },
      tensada: false,
    }));
    this.pendulo = pieza(scene, 0, -100, 'zpendulo');
    this.cuerpo = pieza(scene, 0, 0, 'zcuerpo_oculto');
    this.pupilas = [pieza(scene, 0, 0, 'pupila'), pieza(scene, 0, 0, 'pupila')];
    this.tronco = scene.add
      .container(x, y, [this.pendulo, this.cuerpo, ...this.pupilas])
      .setScale(ESCALA_CUERPO);
    this.actualizar(0);
  }

  /** Lugar de la mariposa que se aprieta. */
  sitioMariposa(pata: number): { x: number; y: number } {
    const { x, y } = this.patas[pata]!.sitio;
    return { x, y: y - 58 };
  }

  mostrar(pose: PoseAlta): void {
    if (pose === this.pose) return;
    this.pose = pose;
    cambiarPieza(this.cuerpo, `zcuerpo_${pose}` as NombrePieza);
    this.scene.tweens.killTweensOf(this.tronco);
    this.tronco.setScale(ESCALA_CUERPO * 1.15, ESCALA_CUERPO * 0.7);
    this.scene.tweens.add({
      targets: this.tronco,
      scale: ESCALA_CUERPO,
      duration: 480,
      ease: 'Elastic.out',
    });
  }

  /** El fuelle la deja sin compás. */
  detener(si: boolean): void {
    this.quieta = si;
  }

  /** Cada pata suelta levanta el pie y lo lleva a su sitio; null lo deja en el aire. */
  pisar(sitios: readonly (number | null)[], duracion: number): void {
    this.patas.forEach((pata, i) => {
      if (pata.tensada) return;
      const x = sitios[i] ?? null;
      const aire = x === null;
      this.scene.tweens.killTweensOf(pata.sitio);
      this.scene.tweens.add({
        targets: pata.sitio,
        x: x ?? pata.sitio.x,
        duration: duracion,
        ease: 'Sine.inOut',
      });
      this.scene.tweens.chain({
        targets: pata.sitio,
        tweens: [
          { y: this.suelo - ALTURA_ARCO, duration: duracion * 0.45, ease: 'Quad.out' },
          ...(aire ? [] : [{ y: this.suelo, duration: duracion * 0.55, ease: 'Quad.in' }]),
        ],
      });
    });
  }

  tensar(cual: number, si: boolean): void {
    const pata = this.patas[cual]!;
    pata.tensada = si;
    cambiarPieza(pata.mariposa, si ? 'mariposa_si' : 'mariposa_no');
    this.scene.tweens.killTweensOf(pata.mariposa);
    this.scene.tweens.add({
      targets: pata.mariposa,
      angle: { from: si ? -360 : 360, to: 0 },
      duration: 420,
      ease: 'Cubic.out',
    });
    this.scene.tweens.add({ targets: pata.luz, alpha: si ? 0.6 : 0, duration: 300 });
  }

  /** Hace latir las mariposas que se pueden tocar. */
  senalar(cuales: readonly number[]): void {
    this.patas.forEach(({ mariposa }, i) => {
      const toca = cuales.includes(i);
      this.scene.tweens.killTweensOf(mariposa);
      mariposa.setAngle(0).setScale(1 / DENSIDAD);
      if (!toca) return;
      this.scene.tweens.add({
        targets: mariposa,
        scale: 1.25 / DENSIDAD,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
  }

  bajar(y: number, duracion: number): void {
    this.scene.tweens.add({ targets: this, y, duration: duracion, ease: 'Sine.inOut' });
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    const t = this.tiempo;
    const tensadas = this.patas.filter((pata) => pata.tensada).length;
    // Cuantas más patas afinadas, más tranquila.
    const nervio = this.quieta ? 0.1 : 1 - tensadas / (this.patas.length + 1);
    const y = this.y + Math.sin(t * 2.4) * 6 * nervio;
    const x = this.x + Math.sin(t * 1.3) * 10 * nervio;
    this.tronco.setPosition(x, y).setRotation(Math.sin(t * 1.6) * 0.03 * nervio);
    this.pendulo.rotation = Math.sin(t * (1.6 + 3.2 * nervio)) * (this.quieta ? 0.08 : 0.42);
    const lugares = PUPILAS[this.pose] ?? [];
    const parpadeo = t % 3.1 < 0.12;
    this.pupilas.forEach((pupila, i) => {
      const lugar = lugares[i];
      pupila.setVisible(!!lugar && !parpadeo);
      // Mira hacia abajo, a quien anda entre sus patas.
      if (lugar) pupila.setPosition(lugar[0] + Math.sin(t * 1.1) * 3, lugar[1] + 4);
    });
    this.patas.forEach((pata, i) => {
      const { x: px, y: py } = pata.sitio;
      doblar(pata, x + CADERAS[i]! * ESCALA_CUERPO, y, px, py, px < this.x ? 1 : -1);
      pata.mariposa.setPosition(px, py - 58);
      pata.luz.setPosition(px, py - 58);
    });
  }
}

/** Coloca los dos tramos de un zanco para que lleguen de la cadera al pie. */
function doblar(
  { muslo, tibia, pie }: Pick<Pata, 'muslo' | 'tibia' | 'pie'>,
  hx: number,
  hy: number,
  px: number,
  py: number,
  lado: 1 | -1,
): void {
  const tobillo = py - 14;
  const dx = px - hx;
  const dy = tobillo - hy;
  const distancia = Math.min(Math.hypot(dx, dy), TRAMO * 2 - 1);
  const angulo = Math.atan2(dy, dx) + Math.acos(distancia / (TRAMO * 2)) * lado;
  const kx = hx + Math.cos(angulo) * TRAMO;
  const ky = hy + Math.sin(angulo) * TRAMO;
  // Los tramos están dibujados hacia abajo.
  muslo.setPosition(hx, hy).setRotation(angulo - Math.PI / 2);
  tibia.setPosition(kx, ky).setRotation(Math.atan2(tobillo - ky, px - kx) - Math.PI / 2);
  pie.setPosition(px, py);
}
