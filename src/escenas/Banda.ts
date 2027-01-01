import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { cambiarPieza, DENSIDAD, pieza } from '../graficos/piezas';
import { completar, hecho, toca } from '../logica/partida';
import {
  destapada,
  moverTuba,
  planTuba,
  TUBA_INICIAL,
  type AccionTuba,
  type EstadoTuba,
} from '../logica/tuba';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;
type Punto = readonly [x: number, y: number];

const TUBA = { x: 652, y: 552, escala: 1.5 };
const enTuba = ([x, y]: Punto): { readonly x: number; readonly y: number } => ({
  x: TUBA.x + x * TUBA.escala,
  y: TUBA.y + y * TUBA.escala,
});
const VALVULAS = [-50, 0, 50] as const;
const VALVULA_Y = -172;
/** Lo que se mete en su camisa al apretarlo. */
const HUNDIDA = 19;
/** Dónde se para el atasco delante de cada pistón. */
const PARADAS: readonly Punto[] = [
  [-94, -130],
  [-25, -128],
  [25, -128],
];
/** Lo que recorre desde el último pistón hasta la campana. */
const SALIDA: readonly Punto[] = [
  [92, -116],
  [98, -62],
  [48, -34],
  [-26, -40],
  [-62, -82],
  [-40, -196],
  [-20, -300],
];
/** Una goma va de la boquilla al suelo, a la altura del fuelle. */
const BOQUILLA = { x: 352, y: 536 };
const DIRECTOR = { x: 938, y: 556 };
const PIZARRA = { x: 238, y: 516, escala: 0.74 };
const ESCALA_X = 1160;

/**
 * La banda del barrio. El director se ha quedado dormido y la corneta está atascada dentro de la tuba.
 * Puzle: con el fuelle se empuja de pistón en pistón, y los pistones se arrastran unos a otros. La pizarra
 * enseña cuánto baja la nota con cada uno, que es lo que hará falta en el patio.
 */
export class Banda extends Exploracion {
  private tuba: EstadoTuba = TUBA_INICIAL;
  private valvulas!: readonly Imagen[];
  private atasco!: Imagen;
  private director!: Imagen;
  private ampliada = false;

  constructor() {
    super('Banda', ['fondo_banda']);
  }

  /** Si los soldados ya lo dejaron pasar sin ella, la corneta ya no hace falta. */
  private get atascada(): boolean {
    return toca(this.partida, 'corneta');
  }

  protected override montar(): void {
    this.entrada = 240;
    this.tuba = this.atascada ? TUBA_INICIAL : { ...TUBA_INICIAL, atasco: 3 };
    this.ampliada = false;
    pieza(this, 0, 0, 'fondo_banda');
    pieza(this, PIZARRA.x, PIZARRA.y, 'pizarra_pistones').setScale(PIZARRA.escala / DENSIDAD);
    this.montarGoma();
    pieza(this, TUBA.x, TUBA.y, 'tubaza').setScale(TUBA.escala / DENSIDAD);
    this.valvulas = VALVULAS.map((x) => {
      const { x: vx, y: vy } = enTuba([x, VALVULA_Y]);
      return pieza(this, vx, vy, 'valvula_tuba').setScale(TUBA.escala / DENSIDAD);
    });
    const { x, y } = enTuba(PARADAS[0]!);
    this.atasco = pieza(this, x, y, 'bulto_tuba')
      .setScale(0.92 / DENSIDAD)
      .setVisible(this.atascada);
    this.tweens.add({
      targets: this.atasco,
      scale: 1 / DENSIDAD,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.director = pieza(
      this,
      DIRECTOR.x,
      DIRECTOR.y,
      this.atascada ? 'director_dormido' : 'director_despierto',
    );
    this.tweens.add({
      targets: this.director,
      scaleY: 1.03 / DENSIDAD,
      duration: this.atascada ? 1500 : 640,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    if (this.atascada) this.roncar();

    this.arco('izquierda', 'patio');
    this.objeto({
      x: ESCALA_X,
      y: 290,
      ancho: 110,
      alto: 420,
      desde: ESCALA_X,
      alUsar: () => this.trepar({ escala: ESCALA_X, pie: 512, travesano: 464 }, 'palomar'),
      a: 'palomar',
      pasa: true,
    });
    for (const cual of [0, 1, 2]) {
      const { x: vx, y: vy } = enTuba([VALVULAS[cual]!, -126]);
      this.objeto({
        x: vx,
        y: vy,
        ancho: 73,
        alto: 150,
        desde: () => (this.atascada ? null : 470),
        alUsar: () => this.jugar({ tipo: 'piston', cual }),
        con: { fuelle: () => this.jugar({ tipo: 'piston', cual }) },
      });
    }
    // La goma y la boquilla de la tuba: por ahí se sopla.
    this.objeto({
      x: 400,
      y: 430,
      ancho: 130,
      alto: 260,
      desde: 300,
      alUsar: () => this.soplarAMano(),
      con: { fuelle: () => this.jugar({ tipo: 'soplar' }) },
    });
    this.objeto({
      x: DIRECTOR.x,
      y: 470,
      ancho: 130,
      alto: 180,
      desde: DIRECTOR.x - 120,
      alUsar: () => this.saludarDirector(),
    });
    this.objeto({
      x: PIZARRA.x,
      y: 440,
      ancho: 180,
      alto: 150,
      desde: 250,
      alUsar: () => this.mirarPizarra(),
    });
    this.pintar(0);
  }

  private montarGoma(): void {
    const boca = enTuba([-134, -152]);
    const curva = [
      [boca.x, boca.y],
      [boca.x - 46, boca.y - 6],
      [boca.x - 72, boca.y + 60],
      [boca.x - 36, boca.y + 150],
      [BOQUILLA.x + 30, BOQUILLA.y + 6],
      [BOQUILLA.x, BOQUILLA.y],
    ];
    const goma = this.add.graphics();
    const puntos = new Phaser.Curves.Spline(curva.flat()).getPoints(40);
    goma.lineStyle(17, 0x140c08).strokePoints(puntos);
    goma.lineStyle(11, 0x6a3b2a).strokePoints(puntos);
    goma.lineStyle(3, 0xc98a62, 0.6).strokePoints(puntos);
    goma.fillStyle(0x140c08).fillCircle(BOQUILLA.x, BOQUILLA.y, 15);
    goma.fillStyle(0xb8924a).fillCircle(BOQUILLA.x, BOQUILLA.y, 11);
    goma.fillStyle(0x1a100a).fillCircle(BOQUILLA.x, BOQUILLA.y, 6);
  }

  protected override alEntrar(): void {
    if (this.atascada) this.sugerir(enTuba([VALVULAS[1], -120]));
  }

  private roncar(): void {
    this.time.addEvent({
      delay: 3000,
      loop: true,
      callback: () => {
        if (!this.atascada) return;
        const zeta = pieza(this, DIRECTOR.x + 30, DIRECTOR.y - 190, 'vapor').setScale(
          0.3 / DENSIDAD,
        );
        this.tweens.add({
          targets: zeta,
          x: '+=40',
          y: '-=70',
          scale: 0.8 / DENSIDAD,
          alpha: 0,
          duration: 1700,
          onComplete: () => zeta.destroy(),
        });
        if (Math.abs(this.afinador.x - DIRECTOR.x) < 420) sonido.efecto('ronquido');
      },
    });
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = super.dibujosPista(veces);
    return this.atascada && veces >= 2 ? ['fuelle', 'tuba'] : generales;
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (!this.atascada) return null;
    const accion = planTuba(this.tuba)?.[0];
    if (accion?.tipo === 'piston') return enTuba([VALVULAS[accion.cual]!, -140]);
    return this.enMano === 'fuelle' ? { x: 400, y: 500 } : this.afinador.sitioCaja;
  }

  private pintar(ms = 150): void {
    this.valvulas.forEach((valvula, i) => {
      const arriba = enTuba([0, VALVULA_Y]).y;
      const antes = (valvula.y - arriba) / TUBA.escala;
      const hasta = this.tuba.pistones[i] ? HUNDIDA : 0;
      const { width, height } = valvula.frame;
      void this.durante(ms, (t) => {
        const baja = antes + (hasta - antes) * t;
        valvula.setY(arriba + baja * TUBA.escala).setCrop(0, 0, width, height - baja * DENSIDAD);
      });
    });
  }

  private async jugar(accion: AccionTuba): Promise<void> {
    if (destapada(this.tuba)) {
      await this.afinador.actuar();
      sonido.efecto('tuba');
      await this.esperar(500);
      return;
    }
    if (accion.tipo === 'soplar') await this.soplar();
    const { estado, fugas, avanza } = moverTuba(this.tuba, accion);
    this.tuba = estado;
    if (accion.tipo === 'piston') {
      sonido.efecto('valvula');
      this.pintar();
      await this.esperar(170);
      return;
    }
    if (!avanza) {
      if (fugas.length) {
        // El aire se va por los pistones que no tocaban.
        sonido.efecto('vapor');
        for (const i of fugas) {
          const { x, y } = enTuba([VALVULAS[i]!, VALVULA_Y]);
          this.bocanada(x, y, 90, 1.1);
        }
      } else {
        // Sin salida, el soplido vuelve por donde ha venido.
        sonido.efecto('corcho');
        this.bocanada(BOQUILLA.x, BOQUILLA.y, 60, 1);
        this.afinador.perderGorro();
        await this.esperar(700);
      }
      await this.temblar();
      return;
    }
    if (destapada(estado)) await this.escupir();
    else await this.empujar(PARADAS[estado.atasco]!, 420);
  }

  private async temblar(): Promise<void> {
    this.tweens.add({ targets: this.atasco, angle: 14, duration: 60, yoyo: true, repeat: 3 });
    await this.esperar(420);
  }

  private async empujar(a: Punto, ms: number): Promise<void> {
    sonido.efecto('tuba');
    this.tweens.add({ targets: this.atasco, ...enTuba(a), duration: ms, ease: 'Sine.inOut' });
    await this.esperar(ms + 40);
  }

  /** El bulto da la vuelta entera al tubo y sale disparado por la campana. */
  private async escupir(): Promise<void> {
    sonido.efecto('tuba');
    for (const [i, punto] of SALIDA.entries()) {
      this.tweens.add({ targets: this.atasco, ...enTuba(punto), duration: 150 });
      if (i === 4) sonido.efecto('inspira');
      await this.esperar(150);
    }
    this.atasco.setVisible(false);
    const { x, y } = enTuba([-20, -300]);
    sonido.efecto('trompetazo');
    this.destellar(x, y, 200, 700);
    this.bocanada(x, y, 120, 2.4);
    const corneta = pieza(this, x, y, 'corneta').setScale(1.1 / DENSIDAD);
    const hasta = { x: this.afinador.x + 60, y: 590 };
    await this.durante(900, (t) => {
      corneta.setPosition(
        x + (hasta.x - x) * t,
        Math.max(-60, y + (hasta.y - y) * t * t - 330 * Math.sin(Math.PI * t)),
      );
      corneta.setAngle(-900 * t);
    });
    corneta.destroy();
    sonido.efecto('golpeSeco');
    this.despertar();
    await this.recoger('corneta', hasta.x, hasta.y);
    this.progresar(completar(this.partida, 'corneta'));
    this.empunar(null);
    await this.esperar(300);
    // Al director se le va la mano a la pizarra: por ahí se empieza.
    await this.mirarPizarra(1700);
  }

  private despertar(): void {
    cambiarPieza(this.director, 'director_despierto');
    this.tweens.add({
      targets: this.director,
      y: DIRECTOR.y - 40,
      duration: 160,
      yoyo: true,
      ease: 'Quad.out',
    });
    this.destellar(DIRECTOR.x, DIRECTOR.y - 120, 130, 700);
  }

  /** De un soplido suyo no se entera ni la tuba. */
  private async soplarAMano(): Promise<void> {
    if (!this.atascada) {
      sonido.efecto('tuba');
      this.tweens.add({ targets: this.director, angle: 6, duration: 160, yoyo: true, repeat: 1 });
      await this.esperar(700);
      return;
    }
    this.afinador.expresar('sopla', 700);
    sonido.efecto('suspiro');
    await this.esperar(620);
    this.pensar(['fuelle', 'tuba'], 2200);
    await this.afinador.hacer('ni');
  }

  private async saludarDirector(): Promise<void> {
    if (this.atascada) {
      await this.afinador.actuar();
      await this.esperar(70);
      sonido.efecto('ronquido');
      this.tweens.add({ targets: this.director, angle: 5, duration: 220, yoyo: true });
      await this.esperar(600);
      await this.afinador.hacer('bostezo');
      return;
    }
    this.tweens.add({ targets: this.director, angle: -5, duration: 200, yoyo: true, repeat: 2 });
    for (const [i, nota] of [4, 2, 0].entries()) {
      this.time.delayedCall(i * 260, () => sonido.corneta(nota));
    }
    await this.afinador.hacer('reverencia');
  }

  /** Se acerca la pizarra para verla bien. */
  private async mirarPizarra(ms = 2600): Promise<void> {
    if (this.ampliada) return;
    this.ampliada = true;
    const grande = pieza(this, PIZARRA.x, PIZARRA.y, 'pizarra_pistones')
      .setScale(PIZARRA.escala / DENSIDAD)
      .setDepth(2);
    sonido.efecto('tela');
    this.tweens.add({
      targets: grande,
      x: 640,
      y: 610,
      scale: 2.3 / DENSIDAD,
      duration: 340,
      ease: 'Back.out',
    });
    await this.esperar(500);
    // Cada pistón suena solo, para que se oiga cuánto baja.
    for (const baja of [2, 1, 3]) {
      sonido.corneta(0, 0.07);
      this.time.delayedCall(230, () => sonido.corneta(baja, 0.07));
      await this.esperar(620);
    }
    await this.esperar(Math.max(0, ms - 1860));
    this.tweens.add({
      targets: grande,
      x: PIZARRA.x,
      y: PIZARRA.y,
      scale: PIZARRA.escala / DENSIDAD,
      duration: 260,
      ease: 'Quad.in',
      onComplete: () => grande.destroy(),
    });
    await this.esperar(280);
    this.ampliada = false;
  }

  protected override async trepar(...datos: Parameters<Exploracion['trepar']>): Promise<void> {
    if (!hecho(this.partida, 'corneta')) sonido.efecto('crujido');
    await super.trepar(...datos);
  }
}
