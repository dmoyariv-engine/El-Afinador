import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo, Pantalla } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { Mano } from '../graficos/Mano';
import { Pensamiento } from '../graficos/Pensamiento';
import { ALTO, ANCHO, COLOR, DENSIDAD, encuadrar, pieza, resplandor } from '../graficos/piezas';
import { Zancuda } from '../graficos/Zancuda';
import { zonaTactil } from '../graficos/zona';
import { herramientas, irA, pista, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';

/** Línea por la que camina el afinador, por delante de los objetos. */
export const CAMINO = 606;
const ESCALA = 1.3;
const VELOCIDAD = 0.4;
const COLA = 170;
/** Hueco entre un compañero y el siguiente. */
const FILA = 130;
const TAMANO_COMPANERO = 0.5;
const ESPERA_AYUDA = 14000;

interface Objeto {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde se coloca el afinador para usarlo; null si no hace falta que se mueva. */
  readonly desde: number | (() => number | null);
  readonly alUsar: () => Promise<void> | void;
  /** Lo que ocurre al tocarlo con el fuelle en la mano. Sin esto, se usa con normalidad. */
  readonly alSoplar?: () => Promise<void> | void;
}

export interface Llegada {
  readonly partida: Partida;
  /** Puerta por la que entra el afinador. */
  readonly por?: 'izquierda' | 'derecha' | 'dentro';
}

/** Lo común a las pantallas de la aventura: caminar, tocar objetos y pedir pistas. */
export abstract class Exploracion extends Phaser.Scene {
  protected partida!: Partida;
  protected afinador!: Afinador;
  protected mano!: Mano;
  /** Si es falso, los compañeros no suben ni bajan con el afinador. */
  protected companerosAlPaso = true;
  protected companeros: (Criatura | Zancuda)[] = [];
  /** El fuelle se lleva en la mano hasta que se guarda en la caja. */
  protected conFuelle = false;
  /** Hasta dónde se puede caminar. */
  protected limites: readonly [number, number] = [130, 1190];
  private por: NonNullable<Llegada['por']> = 'izquierda';
  private pensamiento!: Pensamiento;
  private zonaAfinador!: Phaser.GameObjects.Zone;
  private zonaCaja!: Phaser.GameObjects.Zone;
  private utiles: Boton[] = [];
  private ocupado = false;
  private paseo = 0;
  private pistasPedidas = 0;
  private quieto = 0;

  init({ partida, por }: Llegada): void {
    this.partida = partida;
    this.por = por ?? 'izquierda';
    this.companeros = [];
    this.companerosAlPaso = true;
    this.conFuelle = false;
    this.utiles = [];
    this.limites = [130, 1190];
    this.ocupado = false;
    this.pistasPedidas = 0;
    this.quieto = 0;
  }

  create(): void {
    encuadrar(this);
    this.add
      .zone(ANCHO / 2, ALTO / 2, ANCHO, ALTO)
      .setInteractive()
      .on(Phaser.Input.Events.POINTER_UP, (dedo: Phaser.Input.Pointer) => {
        if (!this.atender()) return;
        this.marcarToque(dedo.worldX, dedo.worldY);
        void this.caminar(dedo.worldX);
      });
    this.montar();

    const [minimo, maximo] = this.limites;
    const entrada = { izquierda: 0, derecha: ANCHO, dentro: 480 }[this.por];
    this.afinador = new Afinador(this, entrada, CAMINO).setScale(ESCALA);
    if (herramientas(this.partida).includes('diapason')) this.afinador.llevarDiapason();
    const { carcoma, zancuda } = this.partida;
    if (carcoma === 'acompana') {
      this.acompanar(new Criatura(this, entrada, CAMINO, 'afinada'));
    }
    if (zancuda === 'acompana') this.acompanar(new Zancuda(this, entrada, CAMINO, 'afinada'));
    this.zonaCaja = zonaTactil(this, entrada, CAMINO - 40, 96).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.tocarCaja(),
    );
    this.zonaAfinador = zonaTactil(this, entrada, CAMINO - 90, 96, 170).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.pedirPista(),
    );
    this.pensamiento = new Pensamiento(this);
    this.mano = new Mano(this);
    this.cameras.main.fadeIn(350, 20, 16, 13);
    void this.actuar(async () => {
      if (this.por === 'izquierda') await this.caminar(minimo + 90);
      if (this.por === 'derecha') await this.caminar(maximo - 90);
      await this.alEntrar();
    });
  }

  override update(_tiempo: number, delta: number): void {
    const { x, y } = this.afinador;
    this.zonaAfinador.setPosition(x, y - 90);
    this.zonaCaja.setPosition(this.afinador.sitioCaja.x, y - 40);
    this.companeros.forEach((criatura, i) => this.seguir(criatura, COLA + i * FILA, delta));
    this.quieto = this.ocupado ? 0 : this.quieto + delta;
    if (this.quieto > ESPERA_AYUDA) {
      this.quieto = 0;
      this.pensar([], 900);
    }
  }

  /** Dibuja la pantalla y declara sus objetos. */
  protected abstract montar(): void;

  /** Escena propia al entrar, con los toques bloqueados. */
  protected abstract alEntrar(): Promise<void> | void;

  protected objeto({ x, y, ancho, alto, desde, alUsar, alSoplar }: Objeto): Phaser.GameObjects.Zone {
    return zonaTactil(this, x, y, ancho, alto).on(Phaser.Input.Events.POINTER_UP, async () => {
      if (!this.atender()) return;
      this.marcarToque(x, y);
      const lugar = typeof desde === 'function' ? desde() : desde;
      if (lugar !== null && !(await this.caminar(lugar))) return;
      this.afinador.mirarA(x);
      await this.actuar(this.conFuelle && alSoplar ? alSoplar : alUsar);
    });
  }

  /** Bloquea los toques mientras ocurre algo. */
  protected async actuar(algo: () => Promise<void> | void): Promise<void> {
    this.ocupado = true;
    await algo();
    this.ocupado = false;
  }

  /** Qué hace el diapasón en esta pantalla, además de sonar. */
  protected alSonar(): Promise<void> | void {}

  protected dibujosPista(vecesPedida: number): readonly Dibujo[] {
    return pista(this.partida, vecesPedida);
  }

  protected progresar(partida: Partida): void {
    this.partida = partida;
    this.pistasPedidas = 0;
    guardarPartida(partida);
  }

  /** Devuelve false si otro toque cambia el rumbo por el camino. */
  protected caminar(x: number): Promise<boolean> {
    const turno = ++this.paseo;
    const destino = Phaser.Math.Clamp(x, ...this.limites);
    const distancia = Math.abs(destino - this.afinador.x);
    this.tweens.killTweensOf(this.afinador);
    this.afinador.mirarA(destino);
    if (distancia < 4) {
      this.afinador.parar();
      return Promise.resolve(true);
    }
    this.afinador.andar();
    this.tweens.add({ targets: this.afinador, x: destino, duration: distancia / VELOCIDAD });
    return new Promise((seguir) => {
      this.time.delayedCall(distancia / VELOCIDAD + 20, () => {
        const sigue = turno === this.paseo;
        if (sigue) this.afinador.parar();
        seguir(sigue);
      });
    });
  }

  /** Sale andando por un lado y cambia de escena. */
  protected async salir(
    lado: 'izquierda' | 'derecha',
    destino: Pantalla | 'inicio',
  ): Promise<void> {
    this.limites = [0, ANCHO];
    this.cameras.main.fadeOut(500, 20, 16, 13);
    await this.caminar(lado === 'derecha' ? ANCHO : 0);
    await this.esperar(150);
    if (destino === 'inicio') {
      this.scene.start('Inicio');
      return;
    }
    this.progresar(irA(this.partida, destino));
    const por = lado === 'derecha' ? 'izquierda' : 'derecha';
    this.scene.start(ESCENA[destino], { partida: this.partida, por } satisfies Llegada);
  }

  /** A partir de ahora la criatura sigue al afinador. */
  protected acompanar(criatura: Criatura | Zancuda): void {
    criatura.setScale(TAMANO_COMPANERO);
    this.children.moveBelow(criatura, this.afinador);
    this.companeros.push(criatura);
  }

  protected async combatir(criatura: IdCriatura): Promise<void> {
    this.cameras.main.fadeOut(300, 20, 16, 13);
    await this.esperar(320);
    this.scene.start('Combate', { partida: this.partida, criatura });
  }

  /** La herramienta sale de su escondite, luce un momento y va a la caja. */
  protected async recoger(herramienta: Herramienta, x: number, y: number): Promise<void> {
    const luz = resplandor(this, x, y, 130).setAlpha(0.8);
    const util = pieza(this, x, y, herramienta);
    this.tweens.add({ targets: luz, y: y - 140, duration: 700, ease: 'Back.out' });
    this.tweens.add({
      targets: util,
      y: y - 120,
      scale: 1.7 / DENSIDAD,
      duration: 700,
      ease: 'Back.out',
    });
    await this.esperar(750);

    sonido.efecto(herramienta === 'diapason' ? 'diapason' : 'fragua');
    if (herramienta === 'diapason') {
      this.tweens.add({ targets: util, x: x + 3, duration: 30, yoyo: true, repeat: 30 });
    }
    for (let i = 0; i < 3; i++) {
      this.onda(x, y - 180);
      await this.esperar(330);
    }
    this.tweens.add({ targets: luz, alpha: 0, duration: 300, onComplete: () => luz.destroy() });
    this.tweens.add({
      targets: util,
      ...this.afinador.sitioCaja,
      scale: 0.8 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
    });
    await this.esperar(440);
    util.destroy();
    if (herramienta === 'diapason') this.afinador.llevarDiapason();
  }

  protected onda(x: number, y: number): void {
    const circulo = this.add.circle(x, y, 40).setStrokeStyle(5, COLOR.crema);
    this.tweens.add({
      targets: circulo,
      scale: 7,
      alpha: 0,
      duration: 900,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  /** Nubecilla de aire que sale de la boca del fuelle. */
  protected async soplar(): Promise<void> {
    const lado = Math.sign(this.afinador.scaleX);
    this.afinador.soplar();
    sonido.efecto('soplido');
    for (let i = 0; i < 3; i++) {
      const aire = pieza(this, this.afinador.x + 100 * lado, this.afinador.y - 70, 'vapor');
      this.tweens.add({
        targets: aire,
        x: aire.x + (90 + i * 25) * lado,
        scale: 1.4 / DENSIDAD,
        alpha: 0,
        duration: 480,
        onComplete: () => aire.destroy(),
      });
      await this.esperar(60);
    }
  }

  protected esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }

  private atender(): boolean {
    if (this.ocupado) return false;
    this.quieto = 0;
    this.mano.señalar(null);
    this.pensamiento.ocultar();
    this.cerrarCaja();
    return true;
  }

  private pedirPista(): void {
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('boton');
    this.pensar(this.dibujosPista(this.pistasPedidas++), 3200);
  }

  protected pensar(dibujos: Parameters<Pensamiento['mostrar']>[2], duracion: number): void {
    this.pensamiento.mostrar(this.afinador.x, this.afinador.y - 176, dibujos, duracion);
  }

  /** Saca las herramientas de la caja, o guarda el fuelle si ya estaba en la mano. */
  private tocarCaja(): void {
    const abierta = this.utiles.length > 0;
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('golpeSeco');
    if (abierta) return;
    if (this.conFuelle) {
      this.empunar(false);
      return;
    }
    const tiene = herramientas(this.partida);
    const ayuda = this.dibujosPista(0)[0];
    const centro = Phaser.Math.Clamp(this.afinador.x, 160, ANCHO - 160);
    this.utiles = tiene.map((icono, i) => {
      const x = centro + (i - (tiene.length - 1) / 2) * 150;
      const boton = new Boton(this, x, this.afinador.y - 250, {
        icono,
        alPulsar: () => this.elegirUtil(icono),
      });
      if (icono === ayuda) this.mano.señalar(boton);
      return boton;
    });
    this.children.bringToTop(this.mano.imagen);
  }

  private elegirUtil(util: Herramienta): void {
    if (!this.atender()) return;
    if (util === 'fuelle') {
      sonido.efecto('boton');
      this.empunar(true);
      return;
    }
    void this.actuar(async () => {
      this.empunar(false);
      this.afinador.actuar();
      sonido.efecto('diapason');
      for (let i = 0; i < 3; i++) {
        this.onda(this.afinador.x, this.afinador.y - 90);
        await this.esperar(260);
      }
      await this.alSonar();
    });
  }

  private empunar(si: boolean): void {
    this.conFuelle = si;
    this.afinador.empunarFuelle(si);
  }

  private cerrarCaja(): void {
    for (const boton of this.utiles) boton.destroy();
    this.utiles = [];
  }

  private seguir(criatura: Criatura | Zancuda, cola: number, delta: number): void {
    criatura.actualizar(delta);
    if (this.companerosAlPaso) criatura.y = this.afinador.y - 14;
    const distancia = this.afinador.x - criatura.x;
    if (Math.abs(distancia) <= cola) return;
    // Las criaturas están dibujadas mirando a la izquierda.
    criatura.scaleX = TAMANO_COMPANERO * -Math.sign(distancia);
    const paso = Math.min(Math.abs(distancia) - cola, VELOCIDAD * delta);
    criatura.x += paso * Math.sign(distancia);
  }

  private marcarToque(x: number, y: number): void {
    const onda = this.add.circle(x, y, 26).setStrokeStyle(4, COLOR.crema, 0.8);
    this.tweens.add({
      targets: onda,
      scale: 1.7,
      alpha: 0,
      duration: 320,
      onComplete: () => onda.destroy(),
    });
  }
}

export const ESCENA: Record<Pantalla, string> = {
  llegada: 'Llegada',
  taller: 'Taller',
  galeria: 'Galeria',
  pasarela: 'Pasarela',
  puente: 'Puente',
};
