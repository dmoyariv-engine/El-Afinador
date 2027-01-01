import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { confirmar } from '../graficos/Eleccion';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, particulas, pieza, resplandor } from '../graficos/piezas';
import {
  girarTramo,
  planCanerias,
  RED_INICIAL,
  recorrido,
  type Red,
  type Salida,
} from '../logica/canerias';
import { completar, decidir, hayPaso, hecho, toca } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const HOGAR = { x: 420, y: 488 };
const MONTACARGAS = { x: 1174, y: 494 };
/** Por donde caía el carbón: da a la mina. */
const CARBONERA = { x: 762, y: 468 };
/** En primer término: así el afinador no la tapa al pasar. */
const LLAVE = { x: 1000, y: 694 };
/** Centro del primer hueco del tablero y lado de cada uno. */
const TABLERO = { x: 625, y: 150, lado: 100 };
/** Desde más cerca que esto llega a girar un tramo sin moverse. */
const ALCANCE = 170;
const EN_SOMBRA = 0x9c8f7e;
/** Hacia dónde se escapa el vapor: arriba, derecha, abajo, izquierda. */
const LADOS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
] as const;
const VINETAS: Record<Salida, { readonly x: number; readonly y: number }> = {
  casas: { x: 994, y: 44 },
  organo: { x: 1174, y: 262 },
};

/**
 * Sótano. Puzle: encender la caldera y girar las cañerías hasta llevar el vapor a las casas o al órgano.
 * A donde se conecte al abrir la llave se queda para siempre.
 */
export class Sotano extends Exploracion {
  private red: Red = RED_INICIAL;
  private tramos: readonly Imagen[] = [];
  private brillos: readonly Imagen[] = [];
  private vinetas!: Record<Salida, Imagen>;
  private costra!: Imagen;
  private llave!: Imagen;
  private montacargas!: Phaser.GameObjects.Image;
  private fuego!: Phaser.GameObjects.Container;
  private escape!: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor() {
    super('Sotano', ['fondo_sotano']);
  }

  protected override montar(): void {
    // Se baja por la escala de la galería o se vuelve del desván en el montacargas.
    this.entrada = 200;
    const { vapor } = this.partida;
    const plan = (vapor && planCanerias(RED_INICIAL, vapor)) || [];
    this.red = plan.reduce(girarTramo, RED_INICIAL);
    pieza(this, 0, 0, 'fondo_sotano');
    for (const x of [500, 820]) lampara(this, x, -60, this.partida.carcoma === 'seQueda');
    this.montarFuego();
    this.montarTablero();
    this.llave = pieza(this, LLAVE.x, LLAVE.y, 'palanca')
      .setScale(1.25 / DENSIDAD)
      .setAngle(vapor ? 24 : -24)
      .setDepth(1);
    pieza(this, CARBONERA.x, CARBONERA.y, 'carbonera').setScale(0.92 / DENSIDAD);
    this.montacargas = pieza(this, MONTACARGAS.x, MONTACARGAS.y, 'montacargas');
    if (vapor === 'organo') this.despertarMontacargas();
    this.vinetas = { casas: this.montarVineta('casas'), organo: this.montarVineta('organo') };
    this.escape = particulas(this, 0, 0, 'vapor', {
      lifespan: 700,
      frequency: 60,
      scale: { start: 0.4 / DENSIDAD, end: 1.5 / DENSIDAD },
      alpha: { start: 0.8, end: 0 },
      emitting: false,
    });
    polvo(this);
    this.pintar();

    this.objeto({
      x: 98,
      y: 270,
      ancho: 120,
      alto: 460,
      desde: 140,
      alUsar: () => this.trepar({ escala: 97, pie: 512, travesano: 458 }, 'galeria'),
      a: 'galeria',
      pasa: true,
    });
    this.objeto({
      x: HOGAR.x,
      y: 380,
      ancho: 250,
      alto: 260,
      desde: 560,
      alUsar: () => this.tocarCaldera(),
      con: {
        ascua: () => this.llevarAscua(),
        farol: () => this.prenderFarol(),
        carcoma: () => this.tocarCaldera(),
      },
    });
    this.interesa('carcoma', HOGAR.x, () => toca(this.partida, 'caldera'));
    this.interesa('carcoma', this.hueco(this.red.oxidado).x, () => toca(this.partida, 'junta'));
    this.objeto({
      x: CARBONERA.x,
      y: 466,
      ancho: 170,
      alto: 118,
      desde: CARBONERA.x,
      alUsar: () => this.entrarEnLaMina(),
      a: 'mina',
      pasa: true,
    });
    this.objeto({
      x: MONTACARGAS.x,
      y: 350,
      ancho: 170,
      alto: 310,
      desde: 1150,
      alUsar: () => this.usarMontacargas(),
      a: 'desvan',
      pasa: true,
    });
    this.red.tramos.forEach((_, i) => {
      const { x, y } = this.hueco(i);
      this.objeto({
        x,
        y,
        ancho: TABLERO.lado,
        alto: TABLERO.lado,
        desde: () => (Math.abs(this.afinador.x - x) < ALCANCE ? null : x),
        alUsar: () => this.girar(i),
        con:
          i === this.red.oxidado
            ? { aceitera: () => this.engrasar(), carcoma: () => this.calentarJunta() }
            : {},
      });
    });
    this.objeto({
      x: LLAVE.x,
      y: LLAVE.y - 40,
      ancho: 110,
      alto: 140,
      desde: LLAVE.x - 80,
      alUsar: () => this.abrirLlave(),
    });
  }

  protected override alEntrar(): void {}

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'caldera') || toca(this.partida, 'llama')) return { x: HOGAR.x, y: 420 };
    if (toca(this.partida, 'junta')) return this.hueco(this.red.oxidado);
    if (!toca(this.partida, 'presion')) return null;
    if (recorrido(this.red).salida) return { x: LLAVE.x, y: LLAVE.y - 60 };
    // Sin decidir por nadie: la salida que quede más cerca.
    const planes = (['casas', 'organo'] as const)
      .map((salida) => planCanerias(this.red, salida))
      .filter((plan) => plan !== null)
      .sort((a, b) => a.length - b.length);
    const tramo = planes[0]?.[0];
    return tramo === undefined ? null : this.hueco(tramo);
  }

  private hueco(i: number): { x: number; y: number } {
    const { columnas } = RED_INICIAL;
    return {
      x: TABLERO.x + (i % columnas) * TABLERO.lado,
      y: TABLERO.y + Math.floor(i / columnas) * TABLERO.lado,
    };
  }

  private montarTablero(): void {
    this.tramos = this.red.tramos.map(({ tramo, giro }, i) => {
      const { x, y } = this.hueco(i);
      return pieza(this, x, y, tramo === 'recta' ? 'cano_recta' : 'cano_codo').setAngle(giro * 90);
    });
    this.brillos = this.red.tramos.map((_, i) => {
      const { x, y } = this.hueco(i);
      return resplandor(this, x, y, 74, 0xff9a3c).setAlpha(0);
    });
    const { x, y } = this.hueco(this.red.oxidado);
    this.costra = pieza(this, x, y, 'cano_costra').setVisible(!hecho(this.partida, 'junta'));
  }

  private montarVineta(salida: Salida): Imagen {
    const { x, y } = VINETAS[salida];
    return pieza(this, x, y, `vineta_vapor_${salida}`).setVisible(this.partida.vapor === null);
  }

  private montarFuego(): void {
    const llama = pieza(this, HOGAR.x, HOGAR.y, 'fuego').setScale(1.1 / DENSIDAD);
    this.fuego = this.add
      .container(0, 0, [
        llama,
        resplandor(this, HOGAR.x, HOGAR.y - 40, 240, 0xff9a3c).setAlpha(0.7),
      ])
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

  /** Enciende los tramos por los que pasa el vapor y lo deja salir por donde se escape. */
  private pintar(): void {
    const encendida = hecho(this.partida, 'caldera');
    const { tramos, salida, fuga } = recorrido(this.red);
    this.tramos.forEach((tramo, i) => {
      const pasa = encendida && tramos.includes(i);
      tramo.setTint(pasa ? 0xffffff : EN_SOMBRA);
      this.brillos[i]!.setAlpha(pasa ? 0.42 : 0);
    });
    for (const [nombre, vineta] of Object.entries(this.vinetas) as [Salida, Imagen][]) {
      const llega = encendida && nombre === salida;
      vineta.setAlpha(llega ? 1 : 0.4);
      this.tweens.killTweensOf(vineta);
      vineta.setScale(0.25 / DENSIDAD);
      if (!llega) continue;
      this.tweens.add({
        targets: vineta,
        scale: 0.31 / DENSIDAD,
        duration: 480,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
    if (!fuga || !encendida) {
      this.escape.stop();
      return;
    }
    const [dx, dy] = LADOS[fuga.lado]!;
    this.escape
      .setPosition(
        TABLERO.x + (fuga.columna + dx / 2) * TABLERO.lado,
        TABLERO.y + (fuga.fila + dy / 2) * TABLERO.lado,
      )
      .setParticleSpeed(dx * 130, dy * 130)
      .start();
  }

  private async tocarCaldera(): Promise<void> {
    if (!toca(this.partida, 'caldera')) {
      sonido.efecto(hecho(this.partida, 'caldera') ? 'fragua' : 'golpeSeco');
      if (!hecho(this.partida, 'caldera')) this.pensar(['fuego'], 2400);
      else if (toca(this.partida, 'llama')) this.pensar(['farol'], 2400);
      await this.esperar(300);
      return;
    }
    // Con el ascua en la caja hay que sacarla; Carcoma, en cambio, sopla sola.
    if (this.partida.carcoma !== 'acompana') {
      this.pensar(['ascua'], 2400);
      return;
    }
    await this.soplarCarcoma(HOGAR.x + 40);
    await this.encender();
    this.licenciar('carcoma');
  }

  /** Carcoma se adelanta y sopla con todo el fuego que lleva dentro. */
  private async soplarCarcoma(x: number, y?: number): Promise<void> {
    const carcoma = this.mandar('carcoma');
    await this.adelantar(carcoma, x, y, 600);
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(800);
    carcoma.mostrar('afinada');
    sonido.efecto('soplido');
  }

  /** El óxido se ablanda con el calor, y la junta cede. */
  private async calentarJunta(): Promise<void> {
    if (!toca(this.partida, 'junta')) return this.girar(this.red.oxidado);
    const { x, y } = this.hueco(this.red.oxidado);
    await this.soplarCarcoma(x - 60);
    const calor = resplandor(this, x, y, 96, 0xff7a2c).setAlpha(0);
    sonido.efecto('fragua');
    this.tweens.add({ targets: calor, alpha: 0.95, duration: 500, yoyo: true, hold: 260 });
    this.bocanada(x, y, 70, 1.2);
    await this.esperar(900);
    await this.soltarJunta(x, y);
    calor.destroy();
    this.licenciar('carcoma');
  }

  /** El farol del pozo se enciende en la caldera: es la única llama que las polillas no han apagado. */
  private async prenderFarol(): Promise<void> {
    if (!toca(this.partida, 'llama')) return this.tocarCaldera();
    await this.afinador.actuar();
    await this.esperar(110);
    this.progresar(completar(this.partida, 'llama'));
    sonido.efecto('fragua');
    this.destellar(HOGAR.x, HOGAR.y - 60, 200);
    await this.esperar(350);
    sonido.efecto('farol');
    this.destellar(this.afinador.x - 40, this.afinador.y - 90, 170, 1100);
    this.onda(this.afinador.x - 40, this.afinador.y - 90);
    await this.esperar(800);
    this.empunar(null);
    this.pensar(this.dibujosPista(0), 2600);
  }

  /** La carbonera da a las galerías de la mina, pero a oscuras no se ve nada. */
  private async entrarEnLaMina(): Promise<void> {
    await this.afinador.actuar();
    if (hayPaso(this.partida, 'sotano', 'mina')) {
      sonido.efecto('golpeSeco');
      await this.viajar('mina', 'izquierda');
      return;
    }
    sonido.efecto('aleteo');
    this.bocanada(CARBONERA.x, CARBONERA.y, 70, 1.6);
    await this.esperar(400);
    this.pensar(hecho(this.partida, 'cuerda') ? ['farol'] : ['polillas'], 2200);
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
    await this.esperar(700);
    sonido.efecto('vapor');
    sacudir(this, 300, 0.003);
    this.pintar();
    await this.esperar(700);
  }

  private async girar(i: number): Promise<void> {
    await this.afinador.actuar();
    if (this.partida.vapor) {
      sonido.efecto('golpeSeco');
      return;
    }
    const tramo = this.tramos[i]!;
    if (i === this.red.oxidado && !hecho(this.partida, 'junta')) {
      sonido.efecto('fallo');
      const { angle } = tramo;
      this.tweens.add({
        targets: tramo,
        angle: { from: angle - 3, to: angle + 3 },
        duration: 50,
        yoyo: true,
        repeat: 3,
        onComplete: () => tramo.setAngle(angle),
      });
      this.pensar(this.companero('carcoma') ? ['carcoma', 'fuego'] : ['aceitera'], 2200);
      await this.esperar(440);
      return;
    }
    const antes = recorrido(this.red);
    this.red = girarTramo(this.red, i);
    sonido.efecto('golpeSeco');
    this.tweens.add({ targets: tramo, angle: '+=90', duration: 170, ease: 'Quad.out' });
    await this.esperar(190);
    tramo.setAngle(this.red.tramos[i]!.giro * 90);
    this.pintar();
    if (!hecho(this.partida, 'caldera')) return;
    const ahora = recorrido(this.red);
    if (ahora.salida && ahora.salida !== antes.salida) sonido.efecto('acierto');
    else if (ahora.tramos.length > antes.tramos.length) sonido.efecto('vapor');
  }

  private async engrasar(): Promise<void> {
    if (!toca(this.partida, 'junta')) return this.girar(this.red.oxidado);
    const { x, y } = this.hueco(this.red.oxidado);
    this.empunar(null);
    const aceitera = pieza(this, x - 60, y - 40, 'aceitera').setScale(1.4 / DENSIDAD);
    this.tweens.add({ targets: aceitera, angle: 38, duration: 350, yoyo: true, hold: 500 });
    await this.esperar(420);
    sonido.efecto('aceite');
    await this.esperar(400);
    await this.soltarJunta(x, y);
    aceitera.destroy();
  }

  private async soltarJunta(x: number, y: number): Promise<void> {
    this.progresar(completar(this.partida, 'junta'));
    this.tweens.add({
      targets: this.costra,
      y: 560,
      angle: 160,
      alpha: 0,
      duration: 600,
      ease: 'Quad.in',
      onComplete: () => this.costra.setVisible(false),
    });
    this.destellar(x, y, 110);
    sonido.efecto('acierto');
    await this.esperar(450);
  }

  /** La llave suelta el vapor por donde estén puestas las cañerías. */
  private async abrirLlave(): Promise<void> {
    await this.afinador.actuar();
    const { salida, fuga } = recorrido(this.red);
    const { vapor } = this.partida;
    if (vapor) {
      sonido.efecto('golpeSeco');
      return;
    }
    const mover = (angle: number): void => {
      this.tweens.add({ targets: this.llave, angle, duration: 220, ease: 'Back.out' });
      sonido.efecto('valvula');
    };
    if (!hecho(this.partida, 'caldera')) {
      mover(24);
      await this.esperar(400);
      mover(-24);
      this.pensar(['fuego'], 2000);
      return;
    }
    if (!salida || !toca(this.partida, 'presion')) {
      mover(24);
      await this.esperar(260);
      sonido.efecto('vapor');
      if (fuga) this.bocanada(this.escape.x, this.escape.y, 120, 3);
      this.afinador.perderGorro();
      await this.esperar(700);
      mover(-24);
      await this.esperar(400);
      return;
    }
    if (!(await confirmar(this, `vineta_vapor_${salida}`))) return;
    mover(24);
    await this.soltarVapor(salida);
  }

  /** El vapor calienta las casas o mueve el órgano: no llega para las dos cosas. */
  private async soltarVapor(salida: Salida): Promise<void> {
    this.progresar(decidir(completar(this.partida, 'presion'), 'vapor', salida));
    for (const i of recorrido(this.red).tramos) {
      const { x, y } = this.hueco(i);
      this.destellar(x, y, 120, 900);
      sonido.efecto('boton');
      await this.esperar(90);
    }
    sonido.efecto('victoria');
    sacudir(this, 900, 0.004);
    for (const vineta of Object.values(this.vinetas)) {
      this.tweens.killTweensOf(vineta);
      vineta.setVisible(false);
    }
    await this.esperar(700);
    if (salida === 'organo') {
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
      const { afinador, montacargas } = this;
      await this.caminar(MONTACARGAS.x);
      // Es más hondo: allí dentro se le ve más pequeño.
      const lado = Math.sign(afinador.scaleX);
      this.tweens.add({ targets: afinador, scaleX: 0.96 * lado, scaleY: 0.96, duration: 400 });
      await this.saltar(MONTACARGAS.x, MONTACARGAS.y - 14, 40);
      await this.esperar(120);
      await this.trepar({ sube: [montacargas] }, 'desvan');
      return;
    }
    // Le falta fuerza: el vapor no llega hasta aquí.
    sonido.efecto('golpeSeco');
    await this.afinador.actuar();
    this.pensar(['cano'], 2000);
    await this.esperar(300);
  }
}
