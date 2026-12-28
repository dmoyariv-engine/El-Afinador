import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { elegir } from '../graficos/Eleccion';
import { polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor, type NombrePieza } from '../graficos/piezas';
import {
  bostezos,
  contagiado,
  GARGANTA,
  girarVecino,
  planContagio,
  ve,
  type Mirada,
  type Vecino,
} from '../logica/contagio';
import { completar, decidir, hayPaso, hecho, reunidos, toca, tocaDecidir } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

/** Pies de quien está en un balcón. */
const balcon = ([columna, fila]: readonly [number, number]): { x: number; y: number } => ({
  x: 290 + columna * 140,
  y: 238 + fila * 140,
});
const PULPITO = balcon(GARGANTA.afinador);
const DIBUJO: Record<Vecino['quien'], { readonly nombre: NombrePieza; readonly tamano: number }> = {
  mediano: { nombre: 'hermano_mediano', tamano: 0.84 },
  mayor: { nombre: 'hermano_mayor', tamano: 0.74 },
  pequeno: { nombre: 'hermano_pequeno', tamano: 0.92 },
  curtidora: { nombre: 'curtidora', tamano: 0.56 },
  minero: { nombre: 'minero', tamano: 0.78 },
  aguadora: { nombre: 'aguadora', tamano: 0.52 },
  corcho: { nombre: 'corcho', tamano: 0.84 },
  farolero: { nombre: 'farolero', tamano: 0.5 },
};
/** Altura de los ojos sobre el balcón. */
const OJOS = 66;
const ANGULO: Record<Mirada, number> = { arriba: -90, derecha: 0, abajo: 90, izquierda: 180 };
const LABIO = { x: 640, y: 452 };
const FAUCES = { x: 640, y: 318 };
const OJO_Y = 16;
const OJO_X = [300, 980] as const;
const BOTON = { x: 292, y: 152 };
const MOMENTO_MS = 560;
const SOMNOLIENTO = 0xffd08a;

interface Asistente {
  readonly vecino: Vecino;
  readonly imagen: Imagen;
  readonly flecha: Imagen;
  readonly escala: number;
  /** Puntos que dicen en qué momento bostezó la última vez. */
  puntos: Phaser.GameObjects.Arc[];
}

/**
 * La garganta. Puzle: los bostezos se contagian, y con las miradas bien puestas el bostezo del afinador
 * llega a la vez a los tres hermanos. Eso sí que se le contagia a quien duerme debajo del barrio.
 */
export class Garganta extends Exploracion {
  private miradas: readonly Mirada[] = GARGANTA.miradas;
  private asistentes!: readonly Asistente[];
  private ojos!: readonly Imagen[];
  private labio!: Imagen;
  private fauces!: Imagen;
  private boton!: Boton;
  private subido = false;
  private bajada: Promise<void> | null = null;

  constructor() {
    super('Garganta', ['fondo_garganta', 'andamio']);
  }

  protected override montar(): void {
    const { partida } = this;
    this.aSolas = true;
    this.escala = 0.7;
    this.entrada = 300;
    this.subido = false;
    this.bajada = null;
    this.miradas = GARGANTA.miradas;
    const abierta = hecho(partida, 'boca') && !hecho(partida, 'bostezo');
    const despierto = partida.bostezo !== null;
    pieza(this, 0, 0, 'fondo_garganta');
    this.ojos = OJO_X.map((x) =>
      pieza(this, x, OJO_Y, despierto ? 'parpado_cara_si' : 'parpado_cara_no'),
    );
    this.labio = pieza(this, LABIO.x, LABIO.y, 'boca_cerrada').setVisible(!abierta);
    if (partida.bostezo === 'libre' && hecho(partida, 'aliento')) this.vaciar();
    this.tweens.add({
      targets: this.labio,
      y: LABIO.y + 9,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.fauces = pieza(this, FAUCES.x, FAUCES.y, 'fauces').setVisible(abierta);
    if (abierta) this.jadear();
    pieza(this, 200, 80, 'andamio').setPosition(0, 0);
    const presentes = reunidos(partida);
    // De noche, cada uno ha traído su luz.
    if (presentes) for (const i of GARGANTA.hermanos) this.marcar(GARGANTA.vecinos[i]!);
    this.asistentes = GARGANTA.vecinos.map((vecino) => this.sentar(vecino, presentes));
    polvo(this);
    this.boton = new Boton(this, BOTON.x, BOTON.y, {
      icono: 'bostezar',
      lado: 116,
      escala: 0.66,
      alPulsar: () => {
        if (this.atender()) void this.actuar(() => this.bostezar());
      },
    });
    this.boton.setVisible(toca(partida, 'boca'));
    this.pintar();

    this.objeto({
      x: 78,
      y: 476,
      ancho: 140,
      alto: 240,
      desde: 130,
      alUsar: () => this.salirPorLaMina(),
    });
    this.objeto({
      x: 1200,
      y: 476,
      ancho: 140,
      alto: 240,
      desde: 1190,
      alUsar: () => this.salir('derecha', 'columnas'),
    });
    const boca = this.objeto({
      x: 780,
      y: 440,
      ancho: 560,
      alto: 200,
      desde: null,
      alUsar: () => this.tocarBoca(),
    });
    // Por debajo de las demás, pero por encima de la de caminar: si no, no le llega ningún toque.
    this.children.moveTo(boca, 1);
    this.objeto({
      x: PULPITO.x,
      y: 400,
      ancho: 96,
      alto: 330,
      desde: () => (this.subido ? null : PULPITO.x),
      alUsar: () => this.subir(),
    });
    GARGANTA.vecinos.forEach(({ en }, i) => {
      if (!presentes) return;
      const { x, y } = balcon(en);
      this.objeto({
        x,
        y: y - 58,
        ancho: 132,
        alto: 134,
        desde: null,
        alUsar: () => this.girar(i),
      });
    });
  }

  /** Se marchó: queda su hueco, y por donde respiraba entra la luz de fuera. */
  private vaciar(): void {
    for (const ojo of this.ojos) ojo.setVisible(false);
    this.labio.setVisible(false);
    for (const x of [566, 716]) resplandor(this, x, 34, 150, 0xfff0c8);
    resplandor(this, 640, 300, 420, 0xffe0a0).setAlpha(0.35);
  }

  /** Los tres hermanos tienen que bostezar a la vez: una luz a los pies los distingue. */
  private marcar({ en }: Vecino): void {
    const { x, y } = balcon(en);
    resplandor(this, x, y - 40, 76, SOMNOLIENTO).setAlpha(0.55);
  }

  private sentar(vecino: Vecino, visible: boolean): Asistente {
    const { x, y } = balcon(vecino.en);
    const { nombre, tamano } = DIBUJO[vecino.quien];
    const escala = tamano / DENSIDAD;
    const imagen = pieza(this, x, y, nombre).setScale(escala).setVisible(visible);
    const flecha = pieza(this, x, y - OJOS, 'mirada')
      .setScale(0.72 / DENSIDAD)
      .setVisible(visible && toca(this.partida, 'boca'));
    this.tweens.add({
      targets: imagen,
      scaleY: escala * 1.02,
      duration: 900 + ((x * 7) % 400),
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    return { vecino, imagen, flecha, escala, puntos: [] };
  }

  private pintar(): void {
    this.asistentes.forEach(({ imagen, flecha, escala }, i) => {
      const mirada = this.miradas[i]!;
      if (mirada === 'izquierda' || mirada === 'derecha') {
        imagen.scaleX = mirada === 'izquierda' ? -escala : escala;
      }
      flecha.setAngle(ANGULO[mirada]);
      // La flecha brilla cuando de verdad tiene a alguien delante.
      flecha.setAlpha(ve(GARGANTA, i, mirada) === null ? 0.4 : 1);
    });
  }

  private borrarPuntos(): void {
    for (const asistente of this.asistentes) {
      for (const punto of asistente.puntos) punto.destroy();
      asistente.puntos = [];
    }
  }

  protected override async alEntrar(): Promise<void> {
    const { partida } = this;
    if (tocaDecidir(partida, 'bostezo')) {
      if (this.vuelveA === null) await this.contar('siesta', undefined, 640);
      else await this.decidirBostezo();
      return;
    }
    if (toca(partida, 'bostezo')) {
      this.sugerir(LABIO);
      return;
    }
    if (!toca(partida, 'boca')) {
      sonido.efecto('ronquido');
      return;
    }
    // Ha venido todo el barrio, muerto de sueño.
    await this.esperar(400);
    for (const { imagen } of this.asistentes) {
      this.tweens.add({ targets: imagen, y: '-=10', duration: 130, yoyo: true });
      await this.esperar(70);
    }
    sonido.efecto('polluelo');
    await this.esperar(300);
    this.sugerir(this.boton);
  }

  /** Para andar por el suelo primero hay que bajar del púlpito. */
  protected override async caminar(x: number): Promise<boolean> {
    if (this.subido && Math.abs(x - this.afinador.x) > 4) {
      this.bajada ??= this.trepada(CAMINO).then(() => {
        this.subido = false;
        this.bajada = null;
      });
      await this.bajada;
    }
    return super.caminar(x);
  }

  private async subir(): Promise<void> {
    if (this.subido) return;
    await this.trepada(PULPITO.y);
    this.subido = true;
  }

  private async trepada(y: number): Promise<void> {
    const desde = this.afinador.y;
    this.afinador.andar();
    await this.durante(760, (t) => this.afinador.setPosition(PULPITO.x, desde + (y - desde) * t));
    this.afinador.parar();
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'bostezo')) return LABIO;
    if (!toca(this.partida, 'boca')) return null;
    const vecino = planContagio(GARGANTA, this.miradas)?.[0];
    if (vecino === undefined) return BOTON;
    const { x, y } = balcon(GARGANTA.vecinos[vecino]!.en);
    return { x, y: y - 50 };
  }

  private async girar(i: number): Promise<void> {
    const { imagen, flecha } = this.asistentes[i]!;
    if (!toca(this.partida, 'boca')) {
      sonido.efecto('polluelo');
      this.tweens.add({ targets: imagen, y: '-=14', duration: 140, yoyo: true });
      await this.esperar(290);
      return;
    }
    this.borrarPuntos();
    this.miradas = girarVecino(this.miradas, i);
    sonido.efecto('boton');
    const angulo = flecha.angle;
    await this.durante(140, (t) => flecha.setAngle(angulo + 90 * t));
    this.pintar();
    // Si ahora ve a alguien, se le nota.
    if (ve(GARGANTA, i, this.miradas[i]!) !== null) sonido.efecto('aciertoEscuchado');
  }

  /** El bostezo del afinador va saltando de mirada en mirada. */
  private async bostezar(): Promise<void> {
    if (!this.subido) {
      if (!(await this.caminar(PULPITO.x))) return;
      await this.subir();
    }
    this.borrarPuntos();
    this.boton.activar(false);
    this.afinador.mirarA(1000);
    this.soltarBostezo(PULPITO.x + 34, PULPITO.y - 84, 'derecha');
    this.tweens.add({
      targets: this.afinador,
      scaleY: this.escala * 1.1,
      duration: 300,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    sonido.efecto('bostezo');
    await this.esperar(MOMENTO_MS);
    const cuando = bostezos(GARGANTA, this.miradas);
    const ultimo = Math.max(0, ...cuando.map((momento) => momento ?? 0));
    for (let momento = 1; momento <= ultimo; momento++) {
      const juntos = this.asistentes.filter((_, i) => cuando[i] === momento);
      for (const asistente of juntos) this.contagiar(asistente, momento);
      sonido.efecto('bostezo');
      const hermanos = GARGANTA.hermanos.filter((i) => cuando[i] === momento).length;
      if (hermanos > 0) this.rebullir(hermanos);
      await this.esperar(MOMENTO_MS);
    }
    await this.esperar(300);
    if (contagiado(GARGANTA, this.miradas)) await this.abrirBoca();
    else {
      sonido.efecto(ultimo ? 'ronquido' : 'fallo');
      this.boton.activar(true);
      await this.esperar(350);
    }
  }

  private contagiar(asistente: Asistente, momento: number): void {
    const { vecino, imagen, escala } = asistente;
    const { x, y } = balcon(vecino.en);
    const i = GARGANTA.vecinos.indexOf(vecino);
    this.soltarBostezo(x, y - OJOS, this.miradas[i]!);
    this.tweens.add({
      targets: imagen,
      scaleY: escala * 1.16,
      duration: 260,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    asistente.puntos = Array.from({ length: momento }, (_, n) =>
      this.add
        .circle(x + (n - (momento - 1) / 2) * 17, y + 24, 6, 0xffe2a0)
        .setStrokeStyle(2.5, 0x2a160c),
    );
  }

  private soltarBostezo(x: number, y: number, mirada: Mirada): void {
    const onda = pieza(this, x, y, 'bostecillo').setAngle(ANGULO[mirada]);
    const angulo = (ANGULO[mirada] * Math.PI) / 180;
    this.tweens.add({
      targets: onda,
      x: x + Math.cos(angulo) * 46,
      y: y + Math.sin(angulo) * 46,
      scale: 1.35 / DENSIDAD,
      alpha: 0,
      duration: MOMENTO_MS + 160,
      ease: 'Quad.out',
      onComplete: () => onda.destroy(),
    });
  }

  /** Con uno o dos hermanos a la vez se remueve, pero no le basta. */
  private rebullir(hermanos: number): void {
    sacudir(this, 260, 0.002 * hermanos);
    this.tweens.add({
      targets: this.labio,
      scaleY: (1 + 0.5 * hermanos) / DENSIDAD,
      duration: 260,
      yoyo: true,
    });
    if (hermanos < 2) return;
    for (const ojo of this.ojos.slice(0, hermanos - 1)) {
      cambiarPieza(ojo, 'parpado_cara_si');
      this.time.delayedCall(520, () => {
        if (!hecho(this.partida, 'bostezo')) cambiarPieza(ojo, 'parpado_cara_no');
      });
    }
  }

  private async abrirBoca(): Promise<void> {
    this.progresar(completar(this.partida, 'boca'));
    this.boton.setVisible(false);
    for (const { flecha } of this.asistentes) flecha.setVisible(false);
    sonido.efecto('acierto');
    await this.esperar(400);
    sonido.efecto('granBostezo');
    sacudir(this, 1900, 0.008);
    this.labio.setVisible(false);
    this.fauces.setVisible(true);
    const plena = 1 / DENSIDAD;
    await this.durante(
      1500,
      (t) => this.fauces.setScale(plena * (0.7 + 0.3 * t), plena * (0.1 + 0.9 * t)),
      'Back.out',
    );
    this.jadear();
    this.borrarPuntos();
    // Se lo lleva todo por delante: el afinador va detrás del aire.
    for (const { imagen } of this.asistentes) {
      this.tweens.add({ targets: imagen, angle: 7, duration: 160, yoyo: true, repeat: 5 });
    }
    sonido.efecto('inspira');
    for (let i = 0; i < 9; i++) this.aspirar(i);
    await this.esperar(500);
    this.afinador.recibirGolpe();
    const { x, y } = this.afinador;
    await this.durante(
      1000,
      (t) => {
        this.afinador.setPosition(x + (LABIO.x - x) * t, y + (LABIO.y - 30 - y) * t);
        this.afinador.setScale(this.escala * (1 - 0.75 * t)).setAngle(500 * t);
      },
      'Quad.in',
    );
    this.afinador.setVisible(false);
    await this.combatir('bostezo');
  }

  private aspirar(i: number): void {
    const lado = i % 2 ? 1 : -1;
    const aire = pieza(this, 640 + lado * (380 + (i % 3) * 90), 150 + (i % 5) * 96, 'bocanada');
    aire.setAlpha(0.8);
    this.tweens.add({
      targets: aire,
      x: LABIO.x,
      y: LABIO.y - 20,
      scale: 0.2 / DENSIDAD,
      alpha: 0.2,
      delay: i * 110,
      duration: 760,
      ease: 'Quad.in',
      onComplete: () => aire.destroy(),
    });
  }

  /** Con la boca abierta, el aire entra y sale. */
  private jadear(): void {
    this.tweens.add({
      targets: this.fauces,
      scaleY: 1.05 / DENSIDAD,
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  private async tocarBoca(): Promise<void> {
    if (toca(this.partida, 'bostezo')) {
      this.afinador.mirarA(LABIO.x);
      sonido.efecto('inspira');
      for (let i = 0; i < 6; i++) this.aspirar(i);
      await this.esperar(700);
      await this.combatir('bostezo');
      return;
    }
    if (!this.labio.visible) return;
    if (this.partida.bostezo !== null) {
      sonido.efecto('largo');
      this.tweens.add({ targets: this.ojos, y: OJO_Y + 6, duration: 120, yoyo: true, repeat: 1 });
      await this.esperar(400);
      return;
    }
    sonido.efecto('ronquido');
    this.rebullir(1);
    await this.esperar(500);
  }

  private async decidirBostezo(): Promise<void> {
    await this.esperar(400);
    const elegida = await elegir(this, 'bostezo');
    this.progresar(decidir(this.partida, 'bostezo', elegida));
    await this.esperar(300);
    for (const ojo of this.ojos) cambiarPieza(ojo, 'parpado_cara_si');
    sonido.efecto('despertar');
    sacudir(this, 500, 0.004);
    await this.esperar(700);
    sonido.efecto('victoria');
    for (const [i, { imagen }] of this.asistentes.entries()) {
      this.tweens.add({
        targets: imagen,
        y: '-=26',
        duration: 170,
        delay: i * 60,
        yoyo: true,
        repeat: 3,
        ease: 'Quad.out',
      });
    }
    await this.esperar(1700);
    // Queda volver a la plaza y devolver el aire.
    this.pensar(this.dibujosPista(0), 2600);
  }

  private async salirPorLaMina(): Promise<void> {
    if (hayPaso(this.partida, 'mina', 'garganta')) {
      await this.salir('izquierda', 'mina');
      return;
    }
    // Por aquí respira: un pliegue de cuero tapa el paso.
    this.afinador.actuar();
    sonido.efecto('ronquido');
    this.bocanada(96, 520, 60, 2);
    await this.esperar(300);
    this.pensar(['bostezo'], 2000);
  }
}
