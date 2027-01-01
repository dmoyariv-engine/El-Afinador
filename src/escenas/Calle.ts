import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ajustes } from '../movil/ajustes';
import { sacudir } from '../graficos/efectos';
import { pasearVecinos, polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza } from '../graficos/piezas';
import { completar, hayPaso, hecho, toca } from '../logica/partida';
import {
  cerrada,
  fuerza,
  moverSoplo,
  planSoplo,
  REJILLA_FAROLA,
  REJILLAS,
  SOPLO_INICIAL,
  SOPLO_RESUELTO,
  type EstadoSoplo,
} from '../logica/soplo';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const ANCHO_CALLE = 2560;
/** Lo lejano se mueve la mitad que la calle. */
const LEJANIA = 0.5;
const TUBERIA = 552;
const REJILLA_X = [1080, 1360, 1640] as const;
/** Sitios por los que pasa la farola cuando se la golpea. */
const FAROLA_X = [1220, REJILLA_X[REJILLA_FAROLA], 1500] as const;
const OTRAS_FAROLAS = [560, 1790, 1970];
const PIE = 570;
const CESTA = { x: 2130, suelo: 552 };
/** Lo que sube la cesta con cada rejilla tapada; con las tres llega al balcón. */
const SUBIDAS = [0, 70, 160, 290] as const;
const BOCA = { x: 2130, y: 528 };
const BALCON = { y: 262, puerta: 2362, escala: 2262 };
const ESCALA_TEJADOS = { x: 866, y: 62 };
/** De un travesaño de la escala al siguiente. */
const TRAVESANO = 31;
const CORCHO = { x: 700, y: 556 };
const BARRIL = { x: 958, y: 566 };
const RONQUIDO_MS = 4300;

/**
 * Calle de los Corchos. Carcoma ronca en el taller y su aire baja por una tubería. Puzle: tapar las tres
 * rejillas por las que se escapa, con dos corchos y una farola que en realidad es la pata de alguien.
 */
export class Calle extends Exploracion {
  private soplo: EstadoSoplo = SOPLO_INICIAL;
  private tapones: readonly Imagen[] = [];
  private enLaMano: readonly Imagen[] = [];
  private farola: Phaser.GameObjects.Container | null = null;
  private zonaFarola: Phaser.GameObjects.Zone | null = null;
  private farolillos: readonly Imagen[] = [];
  private cesta!: Imagen;
  private toldo!: Imagen;
  private corcho!: Imagen;
  private enCesta = false;
  private roncando = false;

  constructor() {
    super('Calle', ['fondo_calle_lejos', 'fondo_calle', 'calle_luces'], ANCHO_CALLE);
  }

  /** Con Carcoma afinada, el barrio enciende sus luces. */
  private get despierta(): boolean {
    return this.partida.carcoma !== null;
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 960;
    this.enCesta = false;
    this.roncando = false;
    this.enLaMano = [];
    this.soplo = hecho(partida, 'cesta') ? SOPLO_RESUELTO : SOPLO_INICIAL;
    pieza(this, 320 * (1 - LEJANIA), 0, 'fondo_calle_lejos').setScrollFactor(LEJANIA, 1);
    pieza(this, 0, 0, 'fondo_calle');
    if (this.despierta) {
      pieza(this, 0, 0, 'calle_luces');
      pasearVecinos(this, 260, 1500, 516);
    }
    if (hayPaso(partida, 'calle', 'tejados')) this.ponerEscalaTejados();
    if (hecho(partida, 'cesta')) this.ponerEscalaBalcon();

    for (const x of REJILLA_X) pieza(this, x, TUBERIA, 'rejilla');
    this.tapones = REJILLA_X.map((x) => pieza(this, x, TUBERIA + 8, 'tapon').setVisible(false));
    this.montarFarolas();
    this.montarCesta();
    this.montarCorcho();
    polvo(this, 200, 2400);

    REJILLA_X.forEach((x, i) => {
      this.objeto({
        x,
        y: TUBERIA - 6,
        ancho: 130,
        alto: 96,
        desde: x - 84,
        alUsar: () => this.tocarRejilla(i),
      });
    });
    this.objeto({
      x: CESTA.x,
      y: 460,
      ancho: 190,
      alto: 240,
      desde: CESTA.x - 100,
      alUsar: () => this.usarCesta(),
    });
    this.arco('izquierda', 'llegada');
    if (!this.despierta) {
      this.time.addEvent({ delay: RONQUIDO_MS, loop: true, callback: () => void this.roncar() });
    }
    this.time.addEvent({ delay: 5200, loop: true, callback: () => this.parpadear() });
    this.pintarSoplo();
  }

  protected override async entrar(): Promise<void> {
    if (this.por !== 'derecha') return super.entrar();
    // Viene del taller: sale al balcón y baja por la escala.
    this.afinador.setPosition(BALCON.puerta, BALCON.y);
    for (const companero of this.companeros) companero.x = BALCON.puerta + 60;
    await this.esperar(200);
    await this.caminar(BALCON.escala);
    await this.escalar(CAMINO);
  }

  protected override async alEntrar(): Promise<void> {
    if (!toca(this.partida, 'corchos') || this.por !== 'izquierda') return;
    // Antes de nada se ve a dónde hay que llegar y qué lo impide.
    this.foco = 2000;
    await this.esperar(1500);
    await this.roncar();
    await this.esperar(500);
    this.foco = null;
    await this.esperar(900);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.farola) this.zonaFarola?.setX(this.farola.x);
    // Hasta que no los suelta Corcho, los tapones no van en la caja.
    if (hecho(this.partida, 'corchos')) {
      const { x, y } = this.afinador.sitioCaja;
      this.enLaMano.forEach((tapon, i) => tapon.setPosition(x - 14 + i * 34, y + 6));
    }
    if (this.enCesta) this.afinador.setPosition(this.cesta.x, this.cesta.y - 12);
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'corchos')) return { x: CORCHO.x, y: CORCHO.y - 60 };
    if (!toca(this.partida, 'cesta')) return null;
    const accion = planSoplo(this.soplo)?.[0];
    if (!accion) return { x: CESTA.x, y: 500 };
    if (accion.tipo === 'corcho') return { x: REJILLA_X[accion.rejilla]!, y: TUBERIA };
    return { x: FAROLA_X[this.soplo.farola]!, y: PIE - 40 };
  }

  /** Desde aquí arriba no se le ve la cabeza, pero la farola oye el diapasón. */
  protected override async alSonar(): Promise<void> {
    if (!toca(this.partida, 'farola')) return;
    for (let i = 0; i < 3; i++) {
      this.parpadear();
      await this.esperar(260);
    }
    this.pensar(['farola', 'arriba'], 2800);
  }

  private montarFarolas(): void {
    this.farola = null;
    this.zonaFarola = null;
    this.farolillos = [];
    if (hecho(this.partida, 'farola')) return;
    const farolillo = (): Imagen =>
      pieza(this, 56, -320, this.despierta ? 'farolillo_si' : 'farolillo_no');
    const poner = (x: number): { todo: Phaser.GameObjects.Container; luz: Imagen } => {
      const luz = farolillo();
      return { todo: this.add.container(x, PIE, [pieza(this, 0, 0, 'farola_poste'), luz]), luz };
    };
    const quietas = OTRAS_FAROLAS.map((x) => ({ x, ...poner(x) }));
    const movil = poner(FAROLA_X[this.soplo.farola]!);
    this.farola = movil.todo;
    this.farolillos = [...quietas.map(({ luz }) => luz), movil.luz];
    for (const { x, todo } of quietas) {
      this.objeto({
        x,
        y: 460,
        ancho: 110,
        alto: 230,
        desde: x - 80,
        alUsar: () => this.golpear(todo),
      });
    }
    this.zonaFarola = this.objeto({
      x: movil.todo.x,
      y: 440,
      ancho: 104,
      alto: 190,
      desde: () => FAROLA_X[this.soplo.farola]! - 80,
      alUsar: () => this.empujarFarola(),
    });
  }

  private montarCesta(): void {
    this.cesta = pieza(this, CESTA.x, CESTA.suelo, 'cesta');
    this.toldo = pieza(this, CESTA.x, CESTA.suelo - 196, 'toldo');
    this.moverCesta(0, 0);
  }

  /** El toldo cuelga vacío y se hincha con el aire. */
  private moverCesta(subida: number, aire: number): void {
    const y = CESTA.suelo - subida;
    const vaiven = ajustes().menosMovimiento ? 0 : Math.sin(subida * 0.03) * 1.6;
    this.cesta.setY(y).setAngle(vaiven);
    this.toldo
      .setPosition(CESTA.x, y - 196)
      .setScale((0.62 + 0.38 * aire) / DENSIDAD, (0.3 + 0.7 * aire) / DENSIDAD);
  }

  private montarCorcho(): void {
    const suelto = !hecho(this.partida, 'corchos');
    this.corcho = pieza(this, suelto ? CORCHO.x : BARRIL.x, suelto ? CORCHO.y : BARRIL.y, 'corcho');
    const barril = pieza(this, BARRIL.x, BARRIL.y, 'barril');
    if (suelto) {
      this.tweens.add({
        targets: this.corcho,
        angle: { from: -2, to: 2 },
        duration: 60,
        yoyo: true,
        repeat: -1,
      });
      const zona = this.objeto({
        x: CORCHO.x,
        y: CORCHO.y - 60,
        ancho: 120,
        alto: 150,
        desde: CORCHO.x - 120,
        alUsar: async () => {
          zona.destroy();
          await this.asustarCorcho();
        },
      });
    }
    this.objeto({
      x: BARRIL.x,
      y: BARRIL.y - 60,
      ancho: 120,
      alto: 140,
      desde: BARRIL.x - 110,
      alUsar: async () => {
        await this.afinador.actuar();
        sonido.efecto('golpeSeco');
        this.tweens.add({ targets: barril, angle: 4, duration: 80, yoyo: true, repeat: 2 });
        await this.esperar(260);
        if (hecho(this.partida, 'corchos')) await this.asomarCorcho();
      },
    });
  }

  /** Del susto suelta dos corchos y corre a esconderse. */
  private async asustarCorcho(): Promise<void> {
    this.tweens.killTweensOf(this.corcho);
    this.corcho.setAngle(0);
    sonido.efecto('polluelo');
    this.tweens.add({
      targets: this.corcho,
      y: CORCHO.y - 70,
      duration: 180,
      yoyo: true,
      ease: 'Quad.out',
    });
    await this.esperar(380);
    this.pintarSoplo();
    for (const tapon of this.enLaMano) {
      const destino = this.afinador.sitioCaja;
      tapon.setVisible(true);
      sonido.efecto('corcho');
      await this.durante(420, (t) =>
        tapon.setPosition(
          CORCHO.x + (destino.x - CORCHO.x) * t,
          CORCHO.y - 60 + (destino.y - CORCHO.y + 60) * t - 110 * Math.sin(Math.PI * t),
        ),
      );
    }
    this.tweens.add({
      targets: this.corcho,
      angle: { from: -9, to: 9 },
      duration: 90,
      yoyo: true,
      repeat: 4,
    });
    this.tweens.add({ targets: this.corcho, x: BARRIL.x, duration: 900, ease: 'Sine.in' });
    await this.esperar(900);
    this.tweens.add({ targets: this.corcho, y: BARRIL.y - 130, duration: 200, ease: 'Quad.out' });
    await this.esperar(210);
    this.tweens.add({ targets: this.corcho, y: BARRIL.y, duration: 220, ease: 'Quad.in' });
    await this.esperar(230);
    this.corcho.setAngle(0);
    sonido.efecto('golpeSeco');
    this.progresar(completar(this.partida, 'corchos'));
    this.pintarSoplo();
    await this.esperar(300);
  }

  private async asomarCorcho(): Promise<void> {
    this.tweens.add({ targets: this.corcho, y: BARRIL.y - 66, duration: 260, ease: 'Back.out' });
    await this.esperar(700);
    sonido.efecto(this.despierta ? 'farol' : 'polluelo');
    this.tweens.add({ targets: this.corcho, y: BARRIL.y, duration: 160 });
    await this.esperar(200);
  }

  /** Coloca corchos y farola según el estado del puzle. */
  private pintarSoplo(): void {
    this.soplo.tapadas.forEach((tapada, i) => this.tapones[i]!.setVisible(tapada));
    const caidos = toca(this.partida, 'cesta') || toca(this.partida, 'corchos');
    const cuantos = caidos ? this.soplo.corchos : 0;
    if (this.enLaMano.length === cuantos) return;
    for (const tapon of this.enLaMano) tapon.destroy();
    this.enLaMano = Array.from({ length: cuantos }, () =>
      pieza(this, 0, 0, 'tapon')
        .setScale(0.5 / DENSIDAD)
        .setVisible(toca(this.partida, 'cesta')),
    );
  }

  /** Una vuelta entera: el aire se escapa por lo que esté abierto y el resto empuja la cesta. */
  private async roncar(): Promise<void> {
    if (this.roncando) return;
    this.roncando = true;
    sonido.efecto('ronquido');
    REJILLA_X.forEach((x, i) => {
      if (!cerrada(this.soplo, i)) this.bocanada(x, TUBERIA - 12, 150, 2.4);
    });
    const tapadas = fuerza(this.soplo);
    if (tapadas > 0) this.bocanada(BOCA.x, BOCA.y, 60 + tapadas * 30, 1.2 + tapadas * 0.4);
    const aire = tapadas / REJILLAS;
    const altura = SUBIDAS[tapadas]!;
    await this.durante(
      1300,
      (t) => this.moverCesta(altura * t, aire * Math.min(1, t * 2)),
      'Sine.out',
    );
    if (this.enCesta && tapadas === REJILLAS) {
      this.roncando = false;
      return;
    }
    await this.esperar(250);
    await this.durante(900, (t) => this.moverCesta(altura * (1 - t), aire * (1 - t)), 'Quad.in');
    if (tapadas > 0) this.polvareda(CESTA.x, CESTA.suelo, 0.8);
    this.roncando = false;
  }

  private async tocarRejilla(i: number): Promise<void> {
    if (this.despierta || hecho(this.partida, 'cesta')) {
      sonido.efecto('golpeSeco');
      await this.afinador.actuar();
      return;
    }
    if (!hecho(this.partida, 'corchos')) {
      await this.salirVolandoGorro(i);
      this.pensar(['corcho'], 2200);
      return;
    }
    const antes = this.soplo;
    this.soplo = moverSoplo(antes, { tipo: 'corcho', rejilla: i });
    await this.afinador.actuar();
    if (this.soplo === antes) {
      if (cerrada(antes, i)) sonido.efecto('golpeSeco');
      else {
        await this.salirVolandoGorro(i);
        this.pensar(['corcho'], 1800);
      }
      return;
    }
    sonido.efecto('corcho');
    this.pintarSoplo();
    if (!this.soplo.tapadas[i]) this.bocanada(REJILLA_X[i]!, TUBERIA - 12, 150, 2.4);
    await this.esperar(320);
  }

  private async salirVolandoGorro(i: number): Promise<void> {
    sonido.efecto('soplido');
    this.bocanada(REJILLA_X[i]!, TUBERIA - 12, 150, 2.4);
    this.afinador.perderGorro();
    await this.esperar(1150);
  }

  /** Las demás solo tiemblan: aún no toca saber qué son. */
  private async golpear(poste: Phaser.GameObjects.Container): Promise<void> {
    await this.afinador.golpear();
    sonido.efecto('golpeSeco');
    this.tweens.add({
      targets: poste,
      x: { from: poste.x - 3, to: poste.x + 3 },
      duration: 50,
      yoyo: true,
      repeat: 3,
    });
    await this.esperar(420);
    this.parpadear();
    await this.esperar(200);
  }

  /** Se queja, levanta el pie y lo pone un poco más allá. */
  private async empujarFarola(): Promise<void> {
    const farola = this.farola!;
    await this.golpear(farola);
    if (hecho(this.partida, 'cesta')) return;
    const antes = this.soplo;
    this.soplo = moverSoplo(antes, { tipo: 'farola' });
    const desde = farola.x;
    const hasta = FAROLA_X[this.soplo.farola]!;
    const vuela = this.soplo.corchos > antes.corchos;
    await this.durante(620, (t) => {
      farola.x = desde + (hasta - desde) * t;
      farola.y = PIE - 64 * Math.sin(Math.PI * t);
    });
    sonido.efecto('pasoGigante');
    sacudir(this, 160, 0.004);
    this.polvareda(hasta, PIE);
    if (vuela) sonido.efecto('corcho');
    this.pintarSoplo();
    await this.esperar(250);
  }

  /** Los cuatro farolillos se cierran a la vez, como ojos. */
  private parpadear(): void {
    if (!this.despierta || !this.farolillos.length) return;
    for (const luz of this.farolillos) cambiarPieza(luz, 'farolillo_no');
    this.time.delayedCall(140, () => {
      for (const luz of this.farolillos) cambiarPieza(luz, 'farolillo_si');
    });
  }

  private async usarCesta(): Promise<void> {
    if (!toca(this.partida, 'cesta')) {
      await this.afinador.actuar();
      sonido.efecto('golpeSeco');
      if (toca(this.partida, 'corchos')) this.pensar(['corcho'], 2200);
      return;
    }
    while (this.roncando) await this.esperar(80);
    await this.saltar(CESTA.x, CESTA.suelo - 12);
    this.children.moveAbove(this.cesta, this.afinador);
    this.enCesta = true;
    sonido.efecto('golpeSeco');
    await this.esperar(350);
    await this.roncar();
    this.enCesta = false;
    if (fuerza(this.soplo) < REJILLAS) {
      sacudir(this, 140, 0.004);
      this.afinador.recibirGolpe();
      await this.esperar(300);
      await this.saltar(CESTA.x - 110, CAMINO);
      this.children.moveBelow(this.cesta, this.afinador);
      return;
    }
    this.progresar(completar(this.partida, 'cesta'));
    sonido.efecto('victoria');
    this.children.moveAbove(this.afinador, this.cesta);
    await this.saltar(BALCON.escala, BALCON.y, 60);
    await this.esperar(200);
    // Deja echada la escala para poder volver.
    sonido.efecto('valvula');
    const escala = this.ponerEscalaBalcon().setScale(1 / DENSIDAD, 0);
    this.children.moveBelow(escala, this.cesta);
    this.tweens.add({
      targets: escala,
      scaleY: 1 / DENSIDAD,
      duration: 600,
      ease: 'Bounce.out',
    });
    await this.esperar(800);
    await this.entrarAlTaller();
  }

  private ponerEscalaBalcon(): Imagen {
    const escala = pieza(this, BALCON.escala, BALCON.y + 6, 'escala');
    this.objeto({
      x: BALCON.escala + 40,
      y: 380,
      ancho: 180,
      alto: 400,
      desde: BALCON.escala,
      alUsar: async () => {
        await this.escalar(BALCON.y);
        await this.entrarAlTaller();
      },
      a: 'taller',
    });
    return escala;
  }

  private async entrarAlTaller(): Promise<void> {
    await this.caminar(BALCON.puerta);
    await this.viajar('taller', 'izquierda');
  }

  private ponerEscalaTejados(): void {
    const { x, y } = ESCALA_TEJADOS;
    // Dos, una a continuación de la otra: los travesaños coinciden.
    for (const baja of [5 * TRAVESANO, 0]) pieza(this, x, y + baja, 'escala');
    this.objeto({
      x,
      y: 330,
      ancho: 100,
      alto: 400,
      desde: x,
      alUsar: () =>
        this.trepar({ escala: x, pie: 548, travesano: y + 26 + 14 * TRAVESANO }, 'tejados'),
      a: 'tejados',
      pasa: true,
    });
  }

  /** Sube o baja por la escala del balcón. */
  private async escalar(y: number): Promise<void> {
    const { afinador } = this;
    const travesano = BALCON.y + 32;
    if (y < afinador.y) {
      await this.alcanzar({ escala: BALCON.escala, pie: CAMINO - 8, travesano });
    } else await afinador.colgarse(false, travesano);
    const ms = Math.abs(afinador.y - y) * 4.6;
    this.tweens.add({ targets: afinador, y, duration: ms });
    await this.esperar(ms + 20);
    await afinador.descolgarse();
  }
}
