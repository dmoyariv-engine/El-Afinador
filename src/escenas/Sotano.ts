import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { elegir } from '../graficos/Eleccion';
import { lampara, polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import {
  AGUJAS_INICIALES,
  enVerde,
  moverPalanca,
  PALANCA_OXIDADA,
  type Aguja,
  type Agujas,
} from '../logica/caldera';
import { completar, decidir, hayPaso, hecho, toca, tocaDecidir } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const HOGAR = { x: 420, y: 488 };
const PALANCA = { x: 660, paso: 130, y: 414 };
const MONTACARGAS = { x: 1174, y: 494 };
/** Ángulo de cada posición de la aguja; sin fuego cae del todo. */
const ANGULO: Record<Aguja, number> = { 0: -58, 1: 0, 2: 58 };
const APAGADA = -112;

/** Sótano. Puzle: encender la caldera, engrasar una palanca y dejar tres agujas en verde. */
export class Sotano extends Exploracion {
  private agujas: Agujas = AGUJAS_INICIALES;
  private imagenes!: readonly Imagen[];
  private palancas!: readonly Imagen[];
  private fuego!: Phaser.GameObjects.Container;

  constructor() {
    super('Sotano');
  }

  protected override montar(): void {
    // Se baja por la escala de la galería o se vuelve del desván en el montacargas.
    this.entrada = 200;
    this.agujas = hecho(this.partida, 'presion') ? [1, 1, 1] : AGUJAS_INICIALES;
    pieza(this, 0, 0, 'fondo_sotano');
    for (const x of [590, 1040]) lampara(this, x, -30, this.partida.carcoma === 'seQueda');
    this.montarFuego();

    const encendida = hecho(this.partida, 'caldera');
    this.imagenes = this.agujas.map((aguja, i) => {
      const x = PALANCA.x + i * PALANCA.paso;
      pieza(this, x, 232, 'manometro');
      return pieza(this, x, 232, 'aguja').setAngle(encendida ? ANGULO[aguja] : APAGADA);
    });
    this.palancas = this.agujas.map((_, i) => {
      const oxidada = i === PALANCA_OXIDADA && !hecho(this.partida, 'palanca');
      const x = PALANCA.x + i * PALANCA.paso;
      return pieza(this, x, PALANCA.y, oxidada ? 'palanca_oxidada' : 'palanca').setAngle(-24);
    });
    pieza(this, MONTACARGAS.x, MONTACARGAS.y, 'montacargas');
    if (this.partida.vapor === 'organo') this.despertarMontacargas();
    polvo(this);

    this.objeto({
      x: 98,
      y: 270,
      ancho: 120,
      alto: 460,
      desde: 140,
      alUsar: () => this.trepar(true, 'galeria'),
    });
    this.objeto({
      x: HOGAR.x,
      y: 380,
      ancho: 250,
      alto: 260,
      desde: 560,
      alUsar: () => this.tocarCaldera(),
      con: { ascua: () => this.llevarAscua() },
    });
    this.palancas.forEach((palanca, i) => {
      this.objeto({
        x: palanca.x,
        y: 350,
        ancho: 124,
        alto: 300,
        desde: palanca.x - 60,
        alUsar: () => this.tirar(i),
        con: i === PALANCA_OXIDADA ? { aceitera: () => this.engrasar() } : {},
      });
    });
    this.objeto({
      x: MONTACARGAS.x,
      y: 340,
      ancho: 170,
      alto: 330,
      desde: 1130,
      alUsar: () => this.usarMontacargas(),
    });
  }

  protected override async alEntrar(): Promise<void> {
    if (tocaDecidir(this.partida, 'vapor')) await this.repartirVapor();
  }

  private montarFuego(): void {
    const llama = pieza(this, HOGAR.x, HOGAR.y, 'fuego').setScale(1.1 / DENSIDAD);
    this.fuego = this.add
      .container(0, 0, [llama, resplandor(this, HOGAR.x, HOGAR.y - 40, 240, 0xff9a3c).setAlpha(0.7)])
      .setAlpha(hecho(this.partida, 'caldera') ? 1 : 0);
    this.tweens.add({
      targets: llama,
      scaleY: { from: 0.9 / DENSIDAD, to: 1.25 / DENSIDAD },
      duration: 170,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  private async tocarCaldera(): Promise<void> {
    if (!toca(this.partida, 'caldera')) {
      sonido.efecto(hecho(this.partida, 'caldera') ? 'fragua' : 'golpeSeco');
      if (!hecho(this.partida, 'caldera')) this.pensar(['fuego'], 2400);
      await this.esperar(300);
      return;
    }
    // Con el ascua en la caja hay que sacarla; Carcoma, en cambio, sopla sola.
    if (this.partida.carcoma !== 'acompana') {
      this.pensar(['ascua'], 2400);
      return;
    }
    const carcoma = this.companeros[0]!;
    this.tweens.add({ targets: carcoma, x: HOGAR.x + 40, duration: 600, ease: 'Sine.inOut' });
    this.companerosAlPaso = false;
    await this.esperar(620);
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(800);
    carcoma.mostrar('afinada');
    sonido.efecto('soplido');
    await this.encender();
    this.companerosAlPaso = true;
  }

  private async llevarAscua(): Promise<void> {
    if (!toca(this.partida, 'caldera')) return this.tocarCaldera();
    const ascua = pieza(this, this.afinador.x, this.afinador.y - 70, 'ascua');
    this.empunar(null);
    this.tweens.add({ targets: ascua, x: HOGAR.x, duration: 480 });
    this.tweens.add({ targets: ascua, y: HOGAR.y - 20, duration: 480, ease: 'Back.in' });
    await this.esperar(490);
    ascua.destroy();
    await this.encender();
  }

  private async encender(): Promise<void> {
    this.progresar(completar(this.partida, 'caldera'));
    sonido.efecto('fragua');
    this.tweens.add({ targets: this.fuego, alpha: 1, duration: 700 });
    await this.esperar(500);
    sonido.efecto('vapor');
    this.colocarAgujas();
    await this.esperar(700);
  }

  private colocarAgujas(): void {
    this.agujas.forEach((aguja, i) => {
      this.tweens.add({
        targets: this.imagenes[i]!,
        angle: ANGULO[aguja],
        duration: 520,
        ease: 'Back.out',
      });
    });
  }

  private async tirar(i: number): Promise<void> {
    const palanca = this.palancas[i]!;
    this.afinador.actuar();
    if (i === PALANCA_OXIDADA && !hecho(this.partida, 'palanca')) {
      sonido.efecto('fallo');
      this.tweens.add({
        targets: palanca,
        angle: { from: -26, to: -22 },
        duration: 50,
        yoyo: true,
        repeat: 3,
      });
      this.pensar(['aceitera'], 2400);
      await this.esperar(420);
      return;
    }
    this.tweens.add({ targets: palanca, angle: 24, duration: 200, yoyo: true, hold: 160 });
    sonido.efecto('valvula');
    await this.esperar(220);
    if (!hecho(this.partida, 'caldera')) {
      this.pensar(['fuego'], 2000);
      return;
    }
    if (hecho(this.partida, 'presion')) return;
    const antes = this.agujas;
    this.agujas = moverPalanca(antes, i);
    this.colocarAgujas();
    // La que se pasa de presión suelta un silbido y vuelve abajo.
    this.agujas.forEach((aguja, n) => {
      if (aguja < antes[n]!) this.silbar(PALANCA.x + n * PALANCA.paso);
      else if (aguja !== antes[n]) sonido.efecto(aguja === 1 ? 'corto' : 'largo');
    });
    await this.esperar(540);
    // Sin la tercera palanca no se puede: llegar aquí ya supone haberla engrasado.
    if (enVerde(this.agujas) && toca(this.partida, 'presion')) await this.dejarEnVerde();
  }

  private silbar(x: number): void {
    sonido.efecto('vapor');
    for (let i = 0; i < 3; i++) {
      const nube = pieza(this, x + (i - 1) * 18, 186, 'vapor');
      this.tweens.add({
        targets: nube,
        y: 90,
        scale: 1.9 / DENSIDAD,
        alpha: 0,
        delay: i * 80,
        duration: 800,
        onComplete: () => nube.destroy(),
      });
    }
  }

  private async engrasar(): Promise<void> {
    if (!toca(this.partida, 'palanca')) return this.tirar(PALANCA_OXIDADA);
    const palanca = this.palancas[PALANCA_OXIDADA]!;
    this.empunar(null);
    const aceitera = pieza(this, palanca.x - 70, 330, 'aceitera').setScale(1.4 / DENSIDAD);
    this.tweens.add({ targets: aceitera, angle: 38, duration: 350, yoyo: true, hold: 500 });
    await this.esperar(420);
    sonido.efecto('aceite');
    await this.esperar(400);
    this.progresar(completar(this.partida, 'palanca'));
    cambiarPieza(palanca, 'palanca');
    const luz = resplandor(this, palanca.x, 360, 110);
    this.tweens.add({ targets: luz, alpha: 0, duration: 700, onComplete: () => luz.destroy() });
    sonido.efecto('acierto');
    await this.esperar(450);
    aceitera.destroy();
  }

  private async dejarEnVerde(): Promise<void> {
    this.progresar(completar(this.partida, 'presion'));
    sonido.efecto('victoria');
    for (let i = 0; i < 3; i++) {
      const luz = resplandor(this, PALANCA.x + i * PALANCA.paso, 232, 100, 0x9fe08a);
      this.tweens.add({ targets: luz, alpha: 0, duration: 1300, onComplete: () => luz.destroy() });
    }
    sacudir(this, 700, 0.003);
    await this.esperar(1300);
    await this.repartirVapor();
  }

  /** El vapor calienta las casas o mueve el órgano: no llega para las dos cosas. */
  private async repartirVapor(): Promise<void> {
    await this.esperar(300);
    const elegido = await elegir(this, 'vapor');
    this.progresar(decidir(this.partida, 'vapor', elegido));
    await this.esperar(800);
    sonido.efecto('fragua');
    sacudir(this, 900, 0.004);
    await this.esperar(500);
    if (elegido === 'organo') {
      sonido.efecto('porton');
      this.despertarMontacargas();
    } else {
      // Arriba, los vecinos lo celebran y descuelgan una escala en la galería.
      sonido.efecto('mural');
    }
    await this.esperar(900);
    this.pensar(this.dibujosPista(0), 3200);
  }

  private despertarMontacargas(): void {
    const luz = resplandor(this, MONTACARGAS.x, 400, 130).setAlpha(0.2);
    this.tweens.add({
      targets: luz,
      alpha: 0.7,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  private async usarMontacargas(): Promise<void> {
    if (hayPaso(this.partida, 'sotano', 'desvan')) {
      await this.trepar(true, 'desvan');
      return;
    }
    // Le falta fuerza: el vapor no llega hasta aquí.
    sonido.efecto('golpeSeco');
    this.afinador.actuar();
    this.pensar(['manometro'], 2000);
    await this.esperar(300);
  }
}
