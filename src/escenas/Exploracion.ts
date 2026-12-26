import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo, Pantalla } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Util } from '../datos/objetos';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { Mano } from '../graficos/Mano';
import { abrirMapa } from '../graficos/Mapa';
import { Pensamiento } from '../graficos/Pensamiento';
import { ALTO, ANCHO, COLOR, DENSIDAD, encuadrar, pieza, resplandor } from '../graficos/piezas';
import { Guardiana } from '../graficos/Guardiana';
import { Zancuda } from '../graficos/Zancuda';
import { zonaTactil } from '../graficos/zona';
import { afinacion, herramientas, irA, objetos, pista, type Partida } from '../logica/partida';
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
const PASO_UTIL = 134;

export type Companero = Criatura | Zancuda | Guardiana;

interface Objeto {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde se coloca el afinador para usarlo; null si no hace falta que se mueva. */
  readonly desde: number | (() => number | null);
  readonly alUsar: () => Promise<void> | void;
  /** Lo que ocurre al tocarlo con algo en la mano. Sin esto, se usa con normalidad. */
  readonly con?: { readonly [U in Util]?: () => Promise<void> | void };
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
  protected companeros: (Companero)[] = [];
  /** Lo que se saca de la caja se lleva en la mano hasta que se gasta o se guarda. */
  protected enMano: Util | null = null;
  /** Dónde aparece quien no entra por los lados. */
  protected entrada = 480;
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
    this.enMano = null;
    this.entrada = 480;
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
    const entrada = { izquierda: 0, derecha: ANCHO, dentro: this.entrada }[this.por];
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
    if (carcoma) this.ponerMapa();
    sonido.musica(afinacion(this.partida));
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

  protected objeto({ x, y, ancho, alto, desde, alUsar, con }: Objeto): Phaser.GameObjects.Zone {
    return zonaTactil(this, x, y, ancho, alto).on(Phaser.Input.Events.POINTER_UP, async () => {
      if (!this.atender()) return;
      this.marcarToque(x, y);
      const lugar = typeof desde === 'function' ? desde() : desde;
      if (lugar !== null && !(await this.caminar(lugar))) return;
      this.afinador.mirarA(x);
      await this.actuar((this.enMano && con?.[this.enMano]) ?? alUsar);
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
    this.abrir(destino, lado === 'derecha' ? 'izquierda' : 'derecha');
  }

  /** Sube o baja a otra pantalla: por una escala, una trampilla o un montacargas. */
  protected async trepar(haciaArriba: boolean, destino: Pantalla): Promise<void> {
    sonido.efecto('valvula');
    this.companerosAlPaso = false;
    this.tweens.add({
      targets: this.afinador,
      y: this.afinador.y + (haciaArriba ? -230 : 40),
      alpha: haciaArriba ? 1 : 0,
      duration: 750,
      ease: 'Sine.in',
    });
    await this.esperar(300);
    await this.viajar(destino);
  }

  private async viajar(destino: Pantalla): Promise<void> {
    this.cameras.main.fadeOut(450, 20, 16, 13);
    await this.esperar(480);
    this.abrir(destino, 'dentro');
  }

  private abrir(destino: Pantalla, por: NonNullable<Llegada['por']>): void {
    this.progresar(irA(this.partida, destino));
    this.scene.start(ESCENA[destino], { partida: this.partida, por } satisfies Llegada);
  }

  private ponerMapa(): void {
    new Boton(this, 1216, 64, {
      icono: 'mapa',
      lado: 116,
      escala: 0.72,
      alPulsar: () => {
        if (!this.atender()) return;
        void this.caminar(this.afinador.x);
        sonido.efecto('boton');
        void this.actuar(async () => {
          const destino = await abrirMapa(this, this.partida);
          if (destino) await this.viajar(destino);
        });
      },
    });
  }

  /** A partir de ahora la criatura sigue al afinador. */
  protected acompanar(criatura: Companero): void {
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
  protected async recoger(util: Util, x: number, y: number): Promise<void> {
    const luz = resplandor(this, x, y, 130).setAlpha(0.8);
    const imagen = pieza(this, x, y, util);
    this.tweens.add({ targets: luz, y: y - 140, duration: 700, ease: 'Back.out' });
    this.tweens.add({
      targets: imagen,
      y: y - 120,
      scale: 1.7 / DENSIDAD,
      duration: 700,
      ease: 'Back.out',
    });
    await this.esperar(750);

    sonido.efecto(util === 'diapason' ? 'diapason' : 'fragua');
    if (util === 'diapason') {
      this.tweens.add({ targets: imagen, x: x + 3, duration: 30, yoyo: true, repeat: 30 });
    }
    for (let i = 0; i < 3; i++) {
      this.onda(x, y - 180);
      await this.esperar(330);
    }
    this.tweens.add({ targets: luz, alpha: 0, duration: 300, onComplete: () => luz.destroy() });
    this.tweens.add({
      targets: imagen,
      ...this.afinador.sitioCaja,
      scale: 0.8 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
    });
    await this.esperar(440);
    imagen.destroy();
    if (util === 'diapason') this.afinador.llevarDiapason();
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

  /** Abre la caja, o guarda en ella lo que se lleva en la mano. */
  private tocarCaja(): void {
    const abierta = this.utiles.length > 0;
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('golpeSeco');
    if (abierta) return;
    if (this.enMano) {
      this.empunar(null);
      return;
    }
    const tiene: readonly Util[] = [...herramientas(this.partida), ...objetos(this.partida)];
    const ayuda = this.dibujosPista(0);
    const medio = ((tiene.length - 1) / 2) * PASO_UTIL;
    const centro = Phaser.Math.Clamp(this.afinador.x, 80 + medio, ANCHO - 80 - medio);
    this.utiles = tiene.map((icono, i) => {
      const boton = new Boton(this, centro - medio + i * PASO_UTIL, this.afinador.y - 250, {
        icono,
        lado: 124,
        escala: 0.9,
        alPulsar: () => this.elegirUtil(icono),
      });
      if (icono === ayuda[0]) this.mano.señalar(boton);
      return boton;
    });
    this.children.bringToTop(this.mano.imagen);
  }

  private elegirUtil(util: Util): void {
    if (!this.atender()) return;
    if (util !== 'diapason') {
      sonido.efecto('boton');
      this.empunar(util);
      return;
    }
    void this.actuar(async () => {
      this.empunar(null);
      this.afinador.actuar();
      sonido.efecto('diapason');
      for (let i = 0; i < 3; i++) {
        this.onda(this.afinador.x, this.afinador.y - 90);
        await this.esperar(260);
      }
      await this.alSonar();
    });
  }

  protected empunar(util: Util | null): void {
    this.enMano = util;
    this.afinador.empunar(util);
  }

  private cerrarCaja(): void {
    for (const boton of this.utiles) boton.destroy();
    this.utiles = [];
  }

  private seguir(criatura: Companero, cola: number, delta: number): void {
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
  sotano: 'Sotano',
  desvan: 'Desvan',
  camara: 'Camara',
};
