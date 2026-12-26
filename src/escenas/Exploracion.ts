import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Pantalla } from '../datos/aventura';
import { Afinador } from '../graficos/Afinador';
import { Criatura } from '../graficos/Criatura';
import { Mano } from '../graficos/Mano';
import { Pensamiento } from '../graficos/Pensamiento';
import { ALTO, ANCHO, COLOR, encuadrar } from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import { irA, pista, superada, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';

/** Línea por la que camina el afinador, por delante de los objetos. */
export const CAMINO = 606;
const ESCALA = 1.3;
const VELOCIDAD = 0.4;
const COLA = 170;
const TAMANO_COMPANERO = 0.5;
const ESPERA_AYUDA = 14000;

interface Objeto {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde se coloca el afinador para usarlo. */
  readonly desde: number;
  readonly alUsar: () => Promise<void> | void;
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
  protected companero: Criatura | null = null;
  /** Hasta dónde se puede caminar. */
  protected limites: readonly [number, number] = [130, 1190];
  private por: NonNullable<Llegada['por']> = 'izquierda';
  private pensamiento!: Pensamiento;
  private zonaAfinador!: Phaser.GameObjects.Zone;
  private ocupado = false;
  private paseo = 0;
  private pistasPedidas = 0;
  private quieto = 0;

  init({ partida, por }: Llegada): void {
    this.partida = partida;
    this.por = por ?? 'izquierda';
    this.companero = null;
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
    if (superada(this.partida, 'cajon')) this.afinador.llevarDiapason();
    if (this.partida.carcoma === 'acompana') {
      const criatura = new Criatura(this, entrada, CAMINO - 14, 'afinada');
      this.children.moveBelow(criatura, this.afinador);
      this.acompanar(criatura);
    }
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
    this.zonaAfinador.setPosition(this.afinador.x, CAMINO - 90);
    this.seguirAlAfinador(delta);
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

  protected objeto({ x, y, ancho, alto, desde, alUsar }: Objeto): Phaser.GameObjects.Zone {
    return zonaTactil(this, x, y, ancho, alto).on(Phaser.Input.Events.POINTER_UP, async () => {
      if (!this.atender()) return;
      this.marcarToque(x, y);
      if (!(await this.caminar(desde))) return;
      this.afinador.mirarA(x);
      await this.actuar(alUsar);
    });
  }

  /** Bloquea los toques mientras ocurre algo. */
  protected async actuar(algo: () => Promise<void> | void): Promise<void> {
    this.ocupado = true;
    await algo();
    this.ocupado = false;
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
  protected acompanar(criatura: Criatura): void {
    criatura.setScale(TAMANO_COMPANERO);
    this.companero = criatura;
  }

  protected esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }

  private atender(): boolean {
    if (this.ocupado) return false;
    this.quieto = 0;
    this.mano.señalar(null);
    this.pensamiento.ocultar();
    return true;
  }

  private pedirPista(): void {
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('boton');
    this.pensar(pista(this.partida, this.pistasPedidas++), 3200);
  }

  private pensar(dibujos: Parameters<Pensamiento['mostrar']>[2], duracion: number): void {
    this.pensamiento.mostrar(this.afinador.x, CAMINO - 176, dibujos, duracion);
  }

  private seguirAlAfinador(delta: number): void {
    const criatura = this.companero;
    if (!criatura) return;
    criatura.actualizar(delta);
    const distancia = this.afinador.x - criatura.x;
    if (Math.abs(distancia) <= COLA) return;
    // Las criaturas están dibujadas mirando a la izquierda.
    criatura.scaleX = TAMANO_COMPANERO * -Math.sign(distancia);
    const paso = Math.min(Math.abs(distancia) - COLA, VELOCIDAD * delta);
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

export const ESCENA: Record<Pantalla, string> = { llegada: 'Llegada', taller: 'Taller' };
