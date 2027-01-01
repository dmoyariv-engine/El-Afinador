import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ORDEN_CAMPANAS, SIGNOS_EN_MURAL } from '../datos/aventura';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { COLOR, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { signoConOrden } from '../graficos/signos';
import { completar, hallar, hayPaso, hecho, sabe, toca, tocaHallar } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;
type Punto = { readonly x: number; readonly y: number };

const ANCHO_TEJADOS = 2280;
/** La ciudad del fondo se dibuja algo mayor y se mueve mucho menos que los tejados. */
const CIUDAD = { tamano: 1.25, lejania: 0.32, y: -110 };
const SUELO = 478;
const TORRE: Punto = { x: 1420, y: 212 };
const ZANCUDA: Punto = { x: 885, y: 436 };
const CHIMENEA: Punto = { x: 1992, y: 486 };
const CAIDA = 80;
const VENTANA: Punto = { x: 2222, y: 452 };
const ESCALA = 125;
/** Chimeneas de lata: la primera se golpea; la segunda queda alta y solo la mueve el diapasón. */
const LATAS: readonly Punto[] = [
  { x: 336, y: 484 },
  { x: 1690, y: 346 },
];
/** Los signos que faltan en el mural, cada uno en su tejado. */
const SIGNOS: readonly Punto[] = [
  { x: 520, y: 352 },
  { x: 1132, y: 226 },
  { x: 1822, y: 366 },
];
/** Ronda de la mirada: pasa por la calle de tablas y, un momento, por la chimenea ancha. */
const RONDA: readonly Punto[] = [
  { x: 330, y: 560 },
  { x: 700, y: 560 },
  { x: 1040, y: 550 },
  { x: 1132, y: 236 },
  { x: 1240, y: 560 },
];
/** Una vela que alguien dejó encendida en lo alto de un tejado. */
const VELA: Punto = { x: 226, y: 208 };
const TRAMO_MS = 2300;
const CHARCO = 118;
/** Desde más lejos el diapasón no despierta nada. */
const ALCANCE = 290;
const ATENCION_MS = 3600;
const DESCANSO_MS = 9000;

/**
 * Tejados, de noche. En la torre hay alguien que mira hacia donde oye ruido: donde alumbra se ven los signos
 * que alguien pintó. Y el campanario del medio no es un campanario.
 */
export class Tejados extends Exploracion {
  private haz!: Phaser.GameObjects.Graphics;
  private charco!: Imagen;
  private mirada = { x: RONDA[0]!.x, y: RONDA[0]!.y };
  private reclamo: Punto | null = null;
  private atencion = 0;
  private descanso = 0;
  private ronda = 0;
  private latas: readonly Imagen[] = [];
  private signos: readonly Phaser.GameObjects.Container[] = [];
  private veleta: Imagen | null = null;
  private chimenea!: Imagen;

  constructor() {
    super(
      'Tejados',
      ['fondo_ciudad', 'ciudad_luces_a', 'ciudad_luces_b', 'ciudad_luces_c', 'fondo_tejados'],
      ANCHO_TEJADOS,
    );
  }

  /** Afinada la Guardiana, ya no hay quien vigile. */
  private get vigilada(): boolean {
    return !hecho(this.partida, 'guardiana');
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 200;
    this.limites = [130, 1930];
    this.reclamo = null;
    this.atencion = 0;
    this.descanso = 0;
    this.ronda = 0;
    this.veleta = null;
    this.montarCielo();
    if (toca(partida, 'farola')) {
      this.veleta = pieza(this, ZANCUDA.x, ZANCUDA.y, 'veleta');
      this.tweens.add({
        targets: this.veleta,
        scaleY: 1.012 / DENSIDAD,
        duration: 1900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
    pieza(this, 0, 0, 'fondo_tejados');
    if (this.veleta) this.children.bringToTop(this.veleta);
    this.latas = LATAS.map(({ x, y }) => pieza(this, x, y, 'lata'));
    this.signos = SIGNOS.map(({ x, y }, i) => {
      const lugar = SIGNOS_EN_MURAL + i;
      return signoConOrden(this, x, y, ORDEN_CAMPANAS[lugar]!, lugar + 1).setAlpha(0);
    });
    const abierto = hayPaso(partida, 'tejados', 'desvan');
    this.chimenea = pieza(this, CHIMENEA.x, CHIMENEA.y, 'chimenea').setAngle(abierto ? CAIDA : 0);
    if (tocaHallar(partida, 'vela') || !sabe(partida, 'zancada')) this.montarVela();
    this.montarTorre();
    polvo(this, 200, 2100);

    this.objeto({
      x: ESCALA,
      y: 520,
      ancho: 150,
      alto: 130,
      desde: ESCALA + 20,
      alUsar: () => this.trepar(false, 'calle'),
      a: 'calle',
      pasa: true,
    });
    this.objeto({
      x: LATAS[0]!.x,
      y: 400,
      ancho: 104,
      alto: 200,
      desde: LATAS[0]!.x + 86,
      alUsar: () => this.golpearLata(),
    });
    this.objeto({
      x: LATAS[1]!.x,
      y: 260,
      ancho: 104,
      alto: 200,
      desde: LATAS[1]!.x - 60,
      alUsar: () => this.saltarALaLata(),
    });
    if (this.veleta) {
      this.objeto({
        x: ZANCUDA.x,
        y: 300,
        ancho: 230,
        alto: 330,
        desde: ZANCUDA.x - 90,
        alUsar: () => this.tocarVeleta(),
      });
    }
    this.objeto({
      x: 2130,
      y: 440,
      ancho: 280,
      alto: 220,
      desde: 1930,
      alUsar: () => this.cruzar(),
      a: 'desvan',
    });
  }

  protected override async entrar(): Promise<void> {
    if (this.por !== 'derecha') return super.entrar();
    this.afinador.setPosition(VENTANA.x, VENTANA.y);
    for (const companero of this.companeros) companero.x = VENTANA.x;
    await this.pasarChimenea(1930, CAMINO);
  }

  protected override async alEntrar(): Promise<void> {
    if (this.vuelveA === null || !hecho(this.partida, 'farola')) return;
    // Lo que ha cambiado: donde había una chimenea hay un puente.
    this.foco = CHIMENEA.x;
    await this.esperar(2300);
    this.foco = null;
    await this.esperar(700);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.vigilada) this.vigilar(delta);
  }

  protected override siguiente(): Punto | null {
    if (!toca(this.partida, 'farola')) return null;
    return Math.abs(this.afinador.x - ZANCUDA.x) < ALCANCE
      ? this.afinador.sitioCaja
      : { x: ZANCUDA.x, y: 330 };
  }

  protected override async alSonar(): Promise<void> {
    const { x } = this.afinador;
    if (toca(this.partida, 'farola') && Math.abs(x - ZANCUDA.x) < ALCANCE) {
      await this.despertarZancuda();
      return;
    }
    if (Math.abs(x - LATAS[1]!.x) < ALCANCE) {
      await this.resonar(1);
      return;
    }
    this.llamar({ x, y: CAMINO - 40 });
  }

  private montarCielo(): void {
    const { tamano, lejania, y } = CIUDAD;
    const { carcoma, vapor, zancuda } = this.partida;
    const lejos = (nombre: Parameters<typeof pieza>[3]): Imagen =>
      pieza(this, 320 * (1 - lejania), y, nombre)
        .setScale(tamano / DENSIDAD)
        .setScrollFactor(lejania, 1);
    lejos('fondo_ciudad');
    // Cada cosa que se arregla enciende otra parte de la ciudad.
    if (carcoma) lejos('ciudad_luces_a');
    if (vapor) lejos('ciudad_luces_b');
    if (zancuda) lejos('ciudad_luces_c');
  }

  private montarVela(): void {
    const vela = pieza(this, VELA.x, VELA.y, 'vela').setScale(0.9 / DENSIDAD);
    const zona = this.objeto({
      x: VELA.x,
      y: 208,
      ancho: 108,
      alto: 130,
      desde: VELA.x + 70,
      alUsar: async () => {
        const { x, y } = this.afinador;
        await this.saltar(x, y, 120);
        sonido.efecto('fallo');
        if (sabe(this.partida, 'zancada')) this.pensar(['zancada', 'vela'], 2200);
      },
      con: {
        zancada: async () => {
          const { x, y } = this.afinador;
          sonido.efecto('zancada');
          await this.saltar(VELA.x + 44, VELA.y + 36, 150);
          sonido.efecto('golpeSeco');
          await this.esperar(200);
          this.afinador.actuar();
          await this.esperar(160);
          vela.destroy();
          zona.destroy();
          this.progresar(hallar(this.partida, 'vela'));
          await this.recoger('vela', VELA.x, VELA.y + 40);
          sonido.efecto('zancada');
          await this.saltar(x, y, 60);
          sonido.efecto('golpeSeco');
          this.empunar(null);
        },
      },
    });
    this.interesa('zancada', VELA.x, () => tocaHallar(this.partida, 'vela'));
  }

  private montarTorre(): void {
    const ojos = pieza(this, TORRE.x, TORRE.y, 'torre_ojos');
    this.haz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    this.charco = resplandor(this, 0, 0, CHARCO * 1.5)
      .setAlpha(0.5)
      .setVisible(this.vigilada);
    this.mirada = { ...RONDA[0]! };
    if (this.vigilada) {
      this.tweens.add({
        targets: ojos,
        scaleY: 0.05,
        duration: 90,
        yoyo: true,
        repeat: -1,
        repeatDelay: 4100,
      });
      return;
    }
    ojos.setAlpha(0.55);
    for (const signo of this.signos) signo.setAlpha(0.8);
  }

  /** Mira hacia el último ruido; si no lo hay, hace su ronda. */
  private vigilar(delta: number): void {
    this.atencion = Math.max(0, this.atencion - delta);
    this.descanso = Math.max(0, this.descanso - delta);
    if (this.atencion === 0) this.reclamo = null;
    let destino = this.reclamo;
    if (!destino) {
      this.ronda += delta / TRAMO_MS;
      const ida = this.ronda % ((RONDA.length - 1) * 2);
      const lugar = ida < RONDA.length - 1 ? ida : (RONDA.length - 1) * 2 - ida;
      const tramo = Math.min(Math.floor(lugar), RONDA.length - 2);
      const parte = Phaser.Math.Easing.Sine.InOut(lugar - tramo);
      const [a, b] = [RONDA[tramo]!, RONDA[tramo + 1]!];
      destino = { x: a.x + (b.x - a.x) * parte, y: a.y + (b.y - a.y) * parte };
    }
    const suavidad = 1 - Math.exp(-delta / 170);
    this.mirada.x += (destino.x - this.mirada.x) * suavidad;
    this.mirada.y += (destino.y - this.mirada.y) * suavidad;
    this.dibujarHaz();
    this.signos.forEach((signo, i) => {
      const { x, y } = SIGNOS[i]!;
      const lejos = Math.hypot(this.mirada.x - x, this.mirada.y - y);
      signo.setAlpha(Phaser.Math.Clamp(1.7 - lejos / CHARCO, 0, 1));
    });
    this.sorprender();
  }

  private dibujarHaz(): void {
    const { x, y } = this.mirada;
    const [dx, dy] = [x - TORRE.x, y - TORRE.y];
    const largo = Math.hypot(dx, dy) || 1;
    const [nx, ny] = [-dy / largo, dx / largo];
    const cono = (ancho: number, alpha: number): void => {
      this.haz.fillStyle(COLOR.luz, alpha).fillPoints(
        [
          { x: TORRE.x + nx * 26, y: TORRE.y + ny * 26 },
          { x: x + nx * ancho, y: y + ny * ancho },
          { x: x - nx * ancho, y: y - ny * ancho },
          { x: TORRE.x - nx * 26, y: TORRE.y - ny * 26 },
        ].map((punto) => new Phaser.Math.Vector2(punto.x, punto.y)),
        true,
      );
    };
    this.haz.clear();
    cono(CHARCO, 0.1);
    cono(CHARCO * 0.62, 0.1);
    this.charco.setPosition(x, y);
  }

  /** Si le da la luz, se le queda mirando un momento. */
  private sorprender(): void {
    if (this.reclamo || this.descanso > 0 || this.mirada.y < 500) return;
    if (Math.abs(this.mirada.x - this.afinador.x) > CHARCO * 0.6) return;
    this.descanso = DESCANSO_MS;
    this.atencion = 1500;
    this.reclamo = { x: this.afinador.x, y: CAMINO - 50 };
    sonido.efecto('polluelo');
    this.pensar(['guardiana'], 900);
  }

  private llamar(lugar: Punto): void {
    if (!this.vigilada) return;
    this.reclamo = lugar;
    this.atencion = ATENCION_MS;
    // Después de un ruido, un rato sin sobresaltos.
    this.descanso = DESCANSO_MS;
  }

  private async golpearLata(): Promise<void> {
    this.afinador.actuar();
    await this.esperar(120);
    await this.resonar(0);
  }

  private async saltarALaLata(): Promise<void> {
    const { x, y } = this.afinador;
    await this.saltar(x, y, 120);
    sonido.efecto('fallo');
    this.pensar(['diapason'], 2200);
  }

  /** La lata suena y la mirada se vuelve hacia ella: ahí cerca hay un signo pintado. */
  private async resonar(i: number): Promise<void> {
    const lata = this.latas[i]!;
    sonido.efecto(i ? 'corto' : 'mediano');
    this.tweens.add({
      targets: lata,
      angle: { from: -4, to: 4 },
      duration: 50,
      yoyo: true,
      repeat: 6,
      onComplete: () => lata.setAngle(0),
    });
    this.onda(lata.x, lata.y - 90);
    this.llamar(SIGNOS[i * 2]!);
    await this.esperar(500);
  }

  private async tocarVeleta(): Promise<void> {
    this.afinador.actuar();
    sonido.efecto('ronquido');
    this.tweens.add({ targets: this.veleta, angle: 1.4, duration: 160, yoyo: true, repeat: 1 });
    await this.esperar(600);
    this.pensar(['diapason'], 2400);
  }

  /** Las farolas de la calle eran sus patas. */
  private async despertarZancuda(): Promise<void> {
    const veleta = this.veleta!;
    this.tweens.killTweensOf(veleta);
    for (let i = 0; i < 3; i++) {
      sonido.efecto('pasoGigante');
      sacudir(this, 260, 0.004 + i * 0.002);
      this.tweens.add({
        targets: veleta,
        y: ZANCUDA.y - 20 * (i + 1),
        duration: 220,
        ease: 'Back.out',
      });
      this.polvareda(ZANCUDA.x, SUELO, 1.4);
      await this.esperar(520);
    }
    sonido.gesto('embestir');
    this.progresar(completar(this.partida, 'farola'));
    await this.esperar(400);
    await this.contar('marcha');
  }

  private async cruzar(): Promise<void> {
    if (!hayPaso(this.partida, 'tejados', 'desvan')) {
      // El vacío es demasiado ancho; la chimenea se menea, pero no cae.
      this.afinador.actuar();
      sonido.efecto('golpeSeco');
      this.tweens.add({
        targets: this.chimenea,
        angle: { from: 0, to: 3 },
        duration: 160,
        yoyo: true,
        repeat: 1,
      });
      this.pensar(['farola'], 2200);
      await this.esperar(500);
      return;
    }
    await this.pasarChimenea(VENTANA.x, VENTANA.y);
    await this.viajar('desvan', 'dentro', 676);
  }

  /** Camina en equilibrio por la chimenea caída. */
  private async pasarChimenea(x: number, y: number): Promise<void> {
    const antes = { x: this.afinador.x, y: this.afinador.y };
    this.afinador.mirarA(x);
    this.afinador.andar();
    await this.durante(1100, (t) => {
      this.afinador.setPosition(antes.x + (x - antes.x) * t, antes.y + (y - antes.y) * t);
    });
    this.afinador.parar();
  }
}
