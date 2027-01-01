import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';
import type { PoseDeCombate } from './poses';

type Imagen = Phaser.GameObjects.Image;
type Punto = readonly [x: number, y: number];

/** Largo de cada tramo de pata tal como está dibujado. */
const TRAMO = 150;
const CADERAS = [-30, -11, 11, 30] as const;
const NUBES = 6;

interface Postura {
  readonly cuerpo: NombrePieza;
  readonly cadera: Punto;
  readonly giro: number;
  readonly pies: readonly [number, number, number, number];
  readonly pupilas: readonly Punto[];
  readonly temblor: readonly [amplitud: number, velocidad: number];
}

/** Cada gesto cambia la silueta entera: cuerpo, altura y apertura de las patas. */
const POSTURAS: Record<PoseDeCombate | 'puente', Postura> = {
  oculto: {
    cuerpo: 'zcuerpo_oculto',
    cadera: [0, -170],
    giro: 0,
    pies: [-120, -50, 60, 125],
    pupilas: [
      [-25, -88],
      [6, -91],
    ],
    temblor: [2.5, 9],
  },
  inflarse: {
    cuerpo: 'zcuerpo_inflarse',
    cadera: [0, -165],
    giro: 0,
    pies: [-170, -80, 85, 175],
    pupilas: [
      [-34, -110],
      [6, -113],
    ],
    temblor: [0, 0],
  },
  aflojarse: {
    cuerpo: 'zcuerpo_aflojarse',
    cadera: [0, -14],
    giro: 0.04,
    pies: [-205, -120, 125, 210],
    pupilas: [],
    temblor: [0, 0],
  },
  chirriar: {
    cuerpo: 'zcuerpo_chirriar',
    cadera: [0, -258],
    giro: 0,
    pies: [-40, -14, 16, 42],
    pupilas: [
      [-24, -116],
      [9, -119],
    ],
    temblor: [4, 70],
  },
  embestir: {
    cuerpo: 'zcuerpo_embestir',
    cadera: [-70, -150],
    giro: -0.22,
    pies: [-190, -112, 150, 215],
    pupilas: [
      [-68, -81],
      [-35, -84],
    ],
    temblor: [7, 16],
  },
  afinada: {
    cuerpo: 'zcuerpo_afinada',
    cadera: [0, -200],
    giro: 0,
    pies: [-125, -45, 50, 130],
    pupilas: [],
    temblor: [0, 0],
  },
  // Con una pata a cada lado del vacío, sujeta el puente.
  puente: {
    cuerpo: 'zcuerpo_afinada',
    cadera: [0, -225],
    giro: 0,
    pies: [-124, -104, 104, 124],
    pupilas: [],
    temblor: [0, 0],
  },
};

/** Metrónomo sobre cuatro patas de alambre articuladas. El origen está en el suelo. */
export class Zancuda extends Phaser.GameObjects.Container {
  private readonly tronco: Phaser.GameObjects.Container;
  private readonly cuerpo: Imagen;
  private readonly pendulo: Imagen;
  private readonly pupilas: readonly Imagen[];
  private peso: Imagen | null = null;
  private readonly chirridos: Imagen;
  private readonly patas: readonly { muslo: Imagen; tibia: Imagen; pie: Imagen }[];
  private readonly nubes: readonly Imagen[];
  private postura: Postura;
  private nombre: keyof typeof POSTURAS;
  /** Cadera y pies avanzan poco a poco hacia la postura. */
  private actual: number[];
  private tiempo = 0;
  private marcha = 0;
  private antes: number;
  private polvo: number;

  constructor(scene: Phaser.Scene, x: number, y: number, nombre: keyof typeof POSTURAS = 'oculto') {
    super(scene, x, y);
    this.nombre = nombre;
    this.postura = POSTURAS[nombre];
    this.actual = destino(this.postura);
    this.antes = x;
    this.polvo = nombre === 'oculto' ? 1 : 0;

    this.pendulo = pieza(scene, 0, -100, 'zpendulo');
    this.cuerpo = pieza(scene, 0, 0, this.postura.cuerpo);
    this.pupilas = [pieza(scene, 0, 0, 'pupila'), pieza(scene, 0, 0, 'pupila')];
    this.chirridos = pieza(scene, 0, -110, 'chirridos')
      .setScale(0.6 / DENSIDAD)
      .setAlpha(0);
    this.tronco = scene.add.container(0, 0, [
      this.pendulo,
      this.cuerpo,
      ...this.pupilas,
      this.chirridos,
    ]);
    this.patas = CADERAS.map(() => ({
      muslo: pieza(scene, 0, 0, 'zpata'),
      tibia: pieza(scene, 0, 0, 'zpata'),
      pie: pieza(scene, 0, 0, 'zpie'),
    }));
    this.nubes = Array.from({ length: NUBES }, () => pieza(scene, 0, 0, 'nube'));
    this.add([
      pieza(scene, 0, 2, 'sombra').setScale(0.8 / DENSIDAD, 0.7 / DENSIDAD),
      ...this.patas.flatMap(({ muslo, tibia, pie }) => [muslo, tibia, pie]),
      this.tronco,
      ...this.nubes,
    ]);
    this.vestir();
    this.actualizar(0);
    scene.add.existing(this);
  }

  /** Lleva colgada la plomada: ya no se le va el compás. */
  aplomar(): this {
    this.peso ??= pieza(this.scene, 0, 26, 'plomada').setScale(0.95 / DENSIDAD);
    this.tronco.addAt(this.peso, 0);
    return this;
  }

  mostrar(nombre: keyof typeof POSTURAS): void {
    if (nombre === this.nombre) return;
    this.nombre = nombre;
    this.postura = POSTURAS[nombre];
    this.scene.tweens.killTweensOf(this.tronco);
    this.scene.tweens.chain({
      targets: this.tronco,
      tweens: [
        {
          scaleX: 1.2,
          scaleY: 0.55,
          duration: 80,
          ease: 'Quad.in',
          onComplete: () => this.vestir(),
        },
        { scaleX: 1, scaleY: 1, duration: 480, ease: 'Elastic.out' },
      ],
    });
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    const t = this.tiempo;
    const suave = 1 - Math.exp(-delta / 70);
    destino(this.postura).forEach((valor, i) => {
      this.actual[i]! += (valor - this.actual[i]!) * suave;
    });
    // Si se la mueve, camina: los pies se alternan según la distancia recorrida.
    const andado = Math.abs(this.x - this.antes) / Math.abs(this.scaleX || 1);
    this.antes = this.x;
    this.marcha += andado / 38;
    const zancada = Phaser.Math.Clamp((andado / Math.max(delta, 1)) * 2, 0, 1);

    const [cx, cy, giro, ...pies] = this.actual as [number, number, number, ...number[]];
    const [amplitud, velocidad] = this.postura.temblor;
    const x = cx + Math.sin(t * velocidad) * amplitud;
    const y = cy + Math.sin(t * 2.4) * 4;
    this.tronco.setPosition(x, y).setRotation(giro + Math.sin(t * 1.6) * 0.02);
    this.pendulo.y = this.nombre === 'aflojarse' ? -24 : -100;
    this.pendulo.rotation =
      this.nombre === 'chirriar' ? Math.sin(t * 40) * 0.5 : Math.sin(t * 3.4) * 0.42;
    this.peso?.setRotation(-this.pendulo.rotation * 0.7);
    this.chirridos.setAlpha(this.nombre === 'chirriar' && Math.sin(t * 26) > -0.2 ? 1 : 0);
    const parpadeo = t % 3.1 < 0.12;
    this.pupilas.forEach((pupila, i) => {
      const lugar = this.postura.pupilas[i];
      pupila.setVisible(!!lugar && !parpadeo);
      if (lugar) pupila.setPosition(lugar[0] + Math.sin(t * 1.3) * 2, lugar[1]);
    });

    this.patas.forEach((pata, i) => {
      const fase = this.marcha + (i % 2) * Math.PI;
      const px = pies[i]! + Math.cos(fase) * 34 * zancada;
      const py = -Math.max(0, Math.sin(fase)) * 30 * zancada;
      doblar(pata, x + CADERAS[i]!, y, px, py, i < 2 ? 1 : -1);
    });

    this.polvo += ((this.nombre === 'oculto' ? 1 : 0) - this.polvo) * (1 - Math.exp(-delta / 110));
    this.nubes.forEach((nube, i) => {
      const angulo = (i / NUBES) * Math.PI * 2 + t * 0.8;
      nube
        .setPosition(cx + Math.cos(angulo) * 100, cy - 26 + Math.sin(angulo) * 30)
        .setScale((0.85 + 0.2 * Math.sin(t * 2.6 + i * 1.7)) / DENSIDAD)
        .setAlpha(this.polvo * 0.92)
        .setVisible(this.polvo > 0.02);
    });
  }

  private vestir(): void {
    cambiarPieza(this.cuerpo, this.postura.cuerpo);
  }
}

function destino({ cadera, giro, pies }: Postura): number[] {
  return [...cadera, giro, ...pies];
}

/** Coloca los dos tramos de una pata para que lleguen de la cadera al pie. */
function doblar(
  { muslo, tibia, pie }: { muslo: Imagen; tibia: Imagen; pie: Imagen },
  hx: number,
  hy: number,
  px: number,
  py: number,
  lado: 1 | -1,
): void {
  const tobillo = py - 7;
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
