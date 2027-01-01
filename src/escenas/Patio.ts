import type * as Phaser from 'phaser';
import { APUNTE } from '../datos/textos';
import { sonido } from '../audio/sonido';
import { alturaEnVara, contestarAlCentinela } from '../graficos/corneta';
import { sacudir } from '../graficos/efectos';
import { borde, DENSIDAD, pieza } from '../graficos/piezas';
import { Soldado } from '../graficos/Soldado';
import { Trompeton } from '../graficos/Trompeton';
import {
  completar,
  hallar,
  hayPaso,
  hecho,
  sabe,
  tiene,
  toca,
  tocaHallar,
} from '../logica/partida';
import { SALUDO, TOQUES_INICIALES } from '../logica/toques';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const ANCHO_PATIO = 1920;
const enX = (losa: number): number => 330 + losa * 82;
const LOSA_Y = 546;
/** En la formación falta uno: por el hueco se ve la puerta de la banda. */
const HUECO = 5;
const TORRE = 716;
const MURO = { x: 1370, y: 500 };
const REJA = { x: 1746, y: 500, sube: 214 };
const VARA = { x: 1560, y: 534, escala: 0.86 };
const CENTINELAS = [1482, 1640] as const;
const CANONES = [946, 1086] as const;
const HORCA = { x: 1204, y: 518 };
/** Pío se asoma por la boca de la gran trompeta de la torre. */
const BOCA = { x: 712, y: 96 };
const HERALDO = { x: 1010, y: 236, escala: 0.34 };
/** Cada cuánto se dan el toque los centinelas, y cada cuánto se oye gritar al fondo. */
const ENTRE = { toques: 3000, gritos: 11000 };

/** Lo que ya se ha contestado al centinela, por si se deja a medias. */
const dialogo = { toques: TOQUES_INICIALES };

/**
 * Patio de armas. Los soldados de plomo guardan la puerta de la fundición y solo abren a quien sabe
 * contestar al toque de corneta: los dos centinelas enseñan cómo se contesta. También se pasa quedándose
 * quieto con un morrión puesto, como uno más. Nada más entrar, Pío le roba el diapasón.
 */
export class Patio extends Exploracion {
  private soldados: readonly Soldado[] = [];
  private centinelas: readonly Soldado[] = [];
  private reja!: Imagen;
  private aros!: readonly [Imagen, Imagen];
  private heraldo: Trompeton | null = null;
  private campana: Imagen | null = null;
  private morrion: Imagen | null = null;
  private hastaToque = 0;
  private hastaGrito = 0;
  private saludo = 0;

  constructor() {
    super('Patio', ['fondo_patio', 'fondo_patio_lejos'], ANCHO_PATIO);
  }

  private get cerrada(): boolean {
    return !hecho(this.partida, 'desfile');
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 420;
    this.hastaToque = 1200;
    this.hastaGrito = 5200;
    this.saludo = 0;
    this.morrion = null;
    this.campana = null;
    // Lo de lejos se mueve más despacio que el patio.
    pieza(this, 0, 0, 'fondo_patio_lejos').setScrollFactor(0.5, 1).setX(160);
    this.heraldo = null;
    if (partida.trompeton === null) {
      this.heraldo = new Trompeton(this, HERALDO.x, HERALDO.y).setScale(HERALDO.escala);
      this.heraldo.setScrollFactor(0.7, 1);
    }
    pieza(this, 0, 0, 'fondo_patio');

    if (hecho(partida, 'muro')) pieza(this, MURO.x, MURO.y, 'muro_boquete');
    else pieza(this, MURO.x, MURO.y - 10, 'muro_grietas').setAlpha(0.8);
    this.reja = pieza(this, REJA.x, REJA.y, 'reja_patio').setDepth(0);
    this.subirReja(this.cerrada ? 0 : 1);
    this.montarMetales();
    this.montarVara();
    this.soldados = [0, 1, 2, 3, 4, 6].map((losa) => new Soldado(this, enX(losa), LOSA_Y, 0.8));
    this.centinelas = CENTINELAS.map((x) => new Soldado(this, x, VARA.y, 0.92));

    this.arco('izquierda', 'muralla');
    this.objeto({
      x: TORRE,
      y: 372,
      ancho: 150,
      alto: 232,
      desde: TORRE,
      alUsar: () => this.trepar({ escala: TORRE, pie: 506, travesano: 466, paso: 27 }, 'banda'),
      a: 'banda',
      pasa: true,
    });
    this.objeto({
      x: REJA.x,
      y: 370,
      ancho: 190,
      alto: 270,
      desde: () => (this.cerrada ? CENTINELAS[1] + 20 : REJA.x),
      alUsar: () => (this.cerrada ? this.pedirPaso() : this.cruzarReja()),
      a: 'fundicion',
      con: { corneta: () => (this.cerrada ? this.dialogar() : this.cruzarReja()) },
    });
    for (const [i, x] of CENTINELAS.entries()) {
      this.objeto({
        x,
        y: 450,
        ancho: 92,
        alto: 176,
        desde: x - 80,
        alUsar: () => (this.cerrada ? this.pedirPaso() : this.saludar(this.centinelas[i]!)),
        con: { corneta: () => (this.cerrada ? this.dialogar() : this.tocarCorneta()) },
      });
    }
    this.soldados.forEach((soldado, i) => {
      this.objeto({
        x: soldado.x,
        y: 478,
        ancho: 80,
        alto: 142,
        desde: soldado.x + (i < 3 ? 60 : -60),
        alUsar: () => this.saludar(soldado),
      });
    });
    this.objeto({
      x: MURO.x,
      y: 370,
      ancho: 180,
      alto: 250,
      desde: MURO.x,
      alUsar: () => this.mirarMuro(),
      a: 'bastion',
      pasa: hayPaso(partida, 'patio', 'bastion'),
    });
    this.interesa('quieto', enX(HUECO), () => this.cerrada && hecho(this.partida, 'robo'));
    this.interesa('quieto', REJA.x - 120, () => this.cerrada && tiene(this.partida, 'morrion'));
  }

  /** Los cañones y la campana de alarma: los unos o la otra acaban en el crisol. */
  private montarMetales(): void {
    const { metal } = this.partida;
    for (const x of CANONES) {
      const flores = metal === 'canones';
      pieza(this, x, LOSA_Y + 4, flores ? 'curena_flores' : 'canon_patio');
      this.objeto({
        x,
        y: 508,
        ancho: 120,
        alto: 100,
        desde: x - 96,
        alUsar: () => (flores ? this.oler() : this.salva(x)),
      });
    }
    pieza(this, HORCA.x, HORCA.y, 'horca_campana');
    if (metal === 'campana') return;
    this.campana = pieza(this, HORCA.x + 72, HORCA.y - 232, 'campana_alarma').setScale(
      0.8 / DENSIDAD,
    );
    this.objeto({
      x: HORCA.x + 72,
      y: 334,
      ancho: 96,
      alto: 120,
      desde: HORCA.x + 60,
      alUsar: () => this.alarma(),
    });
  }

  private montarVara(): void {
    pieza(this, VARA.x, VARA.y, 'vara_toques').setScale(VARA.escala / DENSIDAD);
    const aro = (cual: 'aro_rojo' | 'aro_azul', dx: number): Imagen =>
      pieza(this, VARA.x + dx, VARA.y + alturaEnVara(3, VARA.escala), cual).setScale(
        VARA.escala / DENSIDAD,
      );
    this.aros = [aro('aro_rojo', -10), aro('aro_azul', 10)];
  }

  /** Con 0 está echada y con 1, recogida: la parte de arriba se mete en la pared. */
  private subirReja(cuanto: number): void {
    const alto = REJA.sube * cuanto;
    const { width, height } = this.reja.frame;
    this.reja.setY(REJA.y - alto).setCrop(0, alto * DENSIDAD, width, height);
  }

  protected override async alEntrar(): Promise<void> {
    if (toca(this.partida, 'robo')) await this.robar();
    if (toca(this.partida, 'desfile')) this.sugerir({ x: REJA.x, y: 390 });
    else if (toca(this.partida, 'corneta')) this.sugerir({ x: TORRE, y: 380 });
  }

  /** Pío baja en picado, le quita el diapasón de la caja y se mete por la trompeta de la torre. */
  private async robar(): Promise<void> {
    const { afinador } = this;
    this.soldados.forEach((soldado) => soldado.marchar());
    sonido.efecto('marchar');
    await this.caminar(300);
    this.soldados.forEach((soldado, i) => {
      soldado.parar();
      this.time.delayedCall(i * 60, () => soldado.taconear());
    });
    sonido.efecto('golpeSeco');
    await this.esperar(500);
    sonido.efecto('polluelo');
    const pio = pieza(this, BOCA.x, BOCA.y, 'pio_asoma').setScale(0.2 / DENSIDAD);
    this.tweens.add({ targets: pio, y: BOCA.y - 26, scale: 0.9 / DENSIDAD, duration: 260 });
    await this.esperar(620);
    afinador.mirarA(BOCA.x);
    const caja = afinador.sitioCaja;
    const volar = (hasta: { x: number; y: number }, ms: number, comba: number): Promise<void> => {
      const desde = { x: pio.x, y: pio.y };
      pio.setFlipX(hasta.x < desde.x);
      return this.durante(ms, (t) => {
        pio.setPosition(
          desde.x + (hasta.x - desde.x) * t,
          desde.y + (hasta.y - desde.y) * t + comba * Math.sin(Math.PI * t),
        );
        pio.setAngle(Math.sin(t * 40) * 6);
      });
    };
    sonido.efecto('aleteo');
    await volar({ x: caja.x + 10, y: caja.y - 30 }, 700, 60);
    afinador.llevarDiapason(false);
    pio.destroy();
    const ladron = pieza(this, caja.x + 10, caja.y - 30, 'pio_diapason').setScale(0.9 / DENSIDAD);
    sonido.efecto('diapason');
    void afinador.hacer('susto');
    await this.esperar(380);
    sonido.efecto('aleteo');
    const desde = { x: ladron.x, y: ladron.y };
    await this.durante(900, (t) => {
      ladron.setPosition(
        desde.x + (BOCA.x - desde.x) * t,
        desde.y + (BOCA.y - 26 - desde.y) * t - 90 * Math.sin(Math.PI * t),
      );
      ladron.setAngle(Math.sin(t * 44) * 7);
      afinador.mirarA(ladron.x);
    });
    this.tweens.add({ targets: ladron, y: BOCA.y + 14, scale: 0.2 / DENSIDAD, duration: 240 });
    sonido.efecto('polluelo');
    await this.esperar(260);
    ladron.destroy();
    this.progresar(completar(this.partida, 'robo'));
    this.rotulos.apuntar(APUNTE.robo);
    afinador.expresar('asombro', 1200);
    this.pensar(['pajaro', 'diapason'], 2600);
    await this.esperar(700);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    const cerca = Math.abs(this.afinador.x - VARA.x) < 620;
    if (this.cerrada && cerca && (this.hastaToque -= delta) < 0) {
      this.hastaToque = ENTRE.toques;
      this.darToque();
    }
    if (!this.heraldo) return;
    this.heraldo.actualizar(delta);
    if ((this.hastaGrito -= delta) < 0) {
      this.hastaGrito = ENTRE.gritos;
      void this.gritar();
    }
  }

  /** Uno llama y el otro contesta lo contrario. Así, todo el día. */
  private darToque(): void {
    const [llama, contesta] = SALUDO[this.saludo++ % SALUDO.length]!;
    [llama, contesta].forEach((nota, i) => {
      this.time.delayedCall(i * 900, () => {
        if (!this.cerrada) return;
        this.centinelas[i]!.saludar(420);
        sonido.corneta(nota, 0.045);
        this.tweens.add({
          targets: this.aros[i],
          y: VARA.y + alturaEnVara(nota, VARA.escala),
          duration: 240,
          ease: 'Back.out',
        });
      });
    });
  }

  /** Allá arriba, en el bastión, Trompetón vuelve a gritar y todo el patio se encoge. */
  private async gritar(): Promise<void> {
    const { heraldo } = this;
    if (!heraldo) return;
    await heraldo.gritar(() => {
      sonido.efecto('trompetazo');
      sacudir(this, 200, 0.004);
      for (const soldado of [...this.soldados, ...this.centinelas]) soldado.taconear(5);
      const x = borde(this) + 200 + Math.random() * 880;
      for (let i = 0; i < 3; i++) this.polvareda(x + i * 40, 260, 0.35);
      if (this.campana) {
        this.tweens.add({ targets: this.campana, angle: 9, duration: 130, yoyo: true, repeat: 3 });
      }
    });
  }

  protected override siguiente(): { x: number; y: number } | null {
    const { partida } = this;
    if (!toca(partida, 'desfile')) return toca(partida, 'corneta') ? { x: TORRE, y: 390 } : null;
    if (sabe(partida, 'quieto') && tiene(partida, 'morrion')) return this.afinador.sitioCaja;
    return { x: REJA.x, y: 390 };
  }

  private async saludar(soldado: Soldado): Promise<void> {
    soldado.saludar();
    soldado.taconear();
    sonido.efecto('carraca');
    await this.afinador.hacer('saludo');
  }

  /** Sin corneta no hay santo y seña. */
  private async pedirPaso(): Promise<void> {
    if (tiene(this.partida, 'corneta')) return this.dialogar();
    sonido.efecto('carraca');
    for (const centinela of this.centinelas) centinela.negar();
    await this.esperar(420);
    this.pensar(['banderas', 'corneta'], 2000);
    await this.afinador.hacer('ni');
  }

  private async dialogar(): Promise<void> {
    this.foco = VARA.x;
    await this.esperar(700);
    const listo = await contestarAlCentinela(this, dialogo);
    this.empunar(null);
    if (listo) {
      dialogo.toques = TOQUES_INICIALES;
      await this.abrirReja();
    }
    this.foco = null;
  }

  private async abrirReja(): Promise<void> {
    for (const centinela of this.centinelas) centinela.saludar(1600);
    sonido.efecto('porton');
    await this.durante(1100, (t) => this.subirReja(t), 'Sine.inOut');
    this.progresar(completar(this.partida, 'desfile'));
    this.destellar(REJA.x, 380, 200, 900);
    await this.esperar(500);
  }

  private async cruzarReja(): Promise<void> {
    for (const centinela of this.centinelas) centinela.saludar();
    await this.viajar('fundicion', 'izquierda');
  }

  /** Quieto entre soldados de plomo, pasa por uno de ellos. */
  protected override async alQuedarse(): Promise<void> {
    if (!this.cerrada || !hecho(this.partida, 'robo')) return;
    if (tocaHallar(this.partida, 'morrion')) await this.ponerMorrion();
    else if (tiene(this.partida, 'morrion')) await this.desfilar();
  }

  /** Un soldado lo ve tan tieso que le encasqueta el morrión que le falta. */
  private async ponerMorrion(): Promise<void> {
    const { afinador } = this;
    const cabo = this.soldados.at(-1)!;
    const vuelve = cabo.x;
    const x = afinador.x + (afinador.x < cabo.x ? 96 : -96);
    const ms = Math.min(2200, Math.abs(x - vuelve) * 3);
    const andar = async (a: number): Promise<void> => {
      cabo.marchar();
      sonido.efecto('marchar');
      this.tweens.add({ targets: cabo, x: a, y: a === vuelve ? LOSA_Y : CAMINO - 8, duration: ms });
      await this.esperar(ms);
      cabo.parar();
    };
    await andar(x);
    cabo.saludar(500);
    await this.esperar(600);
    const { x: gx, y: gy } = afinador.sitioGorro;
    const morrion = pieza(this, cabo.x, cabo.y - 130, 'morrion').setScale(0.9 / DENSIDAD);
    this.tweens.add({ targets: morrion, x: gx, y: gy + 6, duration: 420, ease: 'Back.out' });
    await this.esperar(440);
    sonido.efecto('golpeSeco');
    afinador.expresar('asombro', 900);
    this.onda(gx, gy);
    this.progresar(hallar(this.partida, 'morrion'));
    await this.esperar(600);
    void andar(vuelve);
    this.tweens.add({
      targets: morrion,
      ...afinador.sitioCaja,
      scale: 0.4 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
      onComplete: () => morrion.destroy(),
    });
    await this.esperar(440);
    this.pensar(['morrion', 'quieto'], 2600);
  }

  /** La formación entera desfila hacia la fundición, y él con ella, tieso como un palo. */
  private async desfilar(): Promise<void> {
    const { afinador } = this;
    this.morrion = pieza(this, 0, 0, 'morrion').setScale(1.05 / DENSIDAD);
    const seguir = (): void => {
      const { x, y } = afinador.sitioGorro;
      this.morrion?.setPosition(x, y + 8);
    };
    this.events.on('postupdate', seguir);
    void afinador.hacer('estatua');
    const [uno, otro] = this.soldados.slice(-2) as [Soldado, Soldado];
    const sitios = this.soldados.map(({ x }) => x);
    const poner = async (soldado: Soldado, x: number, y: number, ms: number): Promise<void> => {
      soldado.marchar();
      this.tweens.add({ targets: soldado, x, y, duration: ms });
      await this.esperar(ms);
    };
    sonido.corneta(0);
    this.soldados.forEach((soldado) => soldado.taconear());
    await this.esperar(500);
    // Dos lo cogen en volandas, como a cualquier compañero sin cuerda.
    sonido.efecto('marchar');
    const cerca = Math.min(1600, 300 + Math.abs(afinador.x - uno.x) * 2);
    void poner(uno, afinador.x - 62, CAMINO - 6, cerca);
    await poner(otro, afinador.x + 62, CAMINO - 6, cerca);
    void afinador.hacer('estatua');
    afinador.llevado = true;
    this.tweens.add({ targets: afinador, y: CAMINO - 34, duration: 200 });
    await this.esperar(240);
    const lejos = REJA.x - 150 - afinador.x;
    const ms = Math.max(1200, Math.abs(lejos) * 3.4);
    this.tweens.add({ targets: [uno, otro, afinador], x: `+=${lejos}`, duration: ms });
    const pasos = this.time.addEvent({
      delay: 1080,
      startAt: 1080,
      loop: true,
      callback: () => sonido.efecto('marchar'),
    });
    const tieso = this.time.addEvent({
      delay: 1500,
      loop: true,
      callback: () => void afinador.hacer('estatua'),
    });
    await this.esperar(ms);
    pasos.remove();
    tieso.remove();
    for (const soldado of [uno, otro]) soldado.parar();
    for (const centinela of this.centinelas) centinela.saludar(1600);
    sonido.corneta(3);
    sonido.efecto('porton');
    await this.durante(1100, (t) => this.subirReja(t), 'Sine.inOut');
    this.tweens.add({ targets: afinador, y: CAMINO, duration: 160 });
    await this.esperar(200);
    afinador.llevado = false;
    this.progresar(completar(this.partida, 'desfile'));
    await afinador.hacer('chispazo');
    this.events.off('postupdate', seguir);
    const { morrion } = this;
    this.morrion = null;
    if (morrion) {
      this.tweens.add({ targets: morrion, y: '-=60', alpha: 0, duration: 400 });
      this.time.delayedCall(420, () => morrion.destroy());
    }
    void poner(uno, sitios.at(-2)!, LOSA_Y, 2600).then(() => uno.parar());
    void poner(otro, sitios.at(-1)!, LOSA_Y, 2600).then(() => otro.parar());
  }

  private async tocarCorneta(): Promise<void> {
    sonido.corneta(Math.floor(Math.random() * 7));
    for (const centinela of this.centinelas) centinela.saludar();
    await this.esperar(500);
  }

  private async mirarMuro(): Promise<void> {
    if (hayPaso(this.partida, 'patio', 'bastion')) {
      await this.trepar({ escala: MURO.x, pie: 490, travesano: 460, paso: 40 }, 'bastion');
      return;
    }
    // Suena a hueco: detrás está el bastión.
    await this.afinador.golpear();
    sonido.efecto('golpeSeco');
    await this.esperar(220);
    this.polvareda(MURO.x, 330, 0.5);
    this.pensar(['grieta', 'trompeton'], 2200);
    await this.esperar(400);
  }

  private async salva(x: number): Promise<void> {
    await this.afinador.actuar();
    sonido.efecto('capsula');
    sacudir(this, 120, 0.003);
    this.bocanada(x + 76, LOSA_Y - 62, 60, 1.6);
    this.soldados.forEach((soldado, i) => this.time.delayedCall(i * 50, () => soldado.taconear()));
    await this.esperar(500);
  }

  private async oler(): Promise<void> {
    await this.afinador.hacer('silbar');
  }

  private async alarma(): Promise<void> {
    const { campana } = this;
    await this.afinador.golpear();
    sonido.efecto('sol');
    this.tweens.add({ targets: campana, angle: 22, duration: 150, yoyo: true, repeat: 3 });
    for (const soldado of [...this.soldados, ...this.centinelas]) {
      soldado.saludar(900);
      soldado.taconear(14);
    }
    await this.esperar(900);
  }
}
