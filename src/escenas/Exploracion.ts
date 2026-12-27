import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo, Pantalla } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Util } from '../datos/objetos';
import { elegirAdeman, type Ademan } from '../graficos/ademanes';
import { Afinador } from '../graficos/Afinador';
import { Ambiente } from '../graficos/Ambiente';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { Mano } from '../graficos/Mano';
import { abrirMapa } from '../graficos/Mapa';
import { Pensamiento } from '../graficos/Pensamiento';
import { Polillas } from '../graficos/Polillas';
import {
  ALTO,
  ANCHO,
  borde,
  cargarFondos,
  COLOR,
  DENSIDAD,
  encuadrar,
  pieza,
  resplandor,
  type NombreFondo,
} from '../graficos/piezas';
import { Guardiana } from '../graficos/Guardiana';
import { Zancuda } from '../graficos/Zancuda';
import { zonaTactil } from '../graficos/zona';
import {
  afinacion,
  hecho,
  herramientas,
  irA,
  objetos,
  pista,
  type Partida,
} from '../logica/partida';
import { guardarPartida, type Recuerdo } from '../movil/guardado';
import { verCine } from './Cine';
import { DUELO, type DatosDuelo } from './Duelo';
import { ESCENA } from './nombres';
import { ponerPausa } from './Pausa';

/** Línea por la que camina el afinador, por delante de los objetos. */
export const CAMINO = 606;
const ESCALA = 1.3;
const VELOCIDAD = 0.4;
const COLA = 170;
/** Hueco entre un compañero y el siguiente. */
const FILA = 130;
const TAMANO_COMPANERO = 0.5;
/** Parado tanto rato, piensa en blanco: recuerda que se le puede pedir una pista. */
const ESPERA_AYUDA = 26000;
/** Rato de exploración libre antes de que la mano señale nada, y cuánto hay que llevar sin tocar. */
const ESPERA_MANO = 22000;
const SOSIEGO = 5000;
/** Parado, primero mira lo que tiene cerca y luego se entretiene con lo suyo. */
const CURIOSEA_TRAS = 1300;
const SE_ENTRETIENE_TRAS = 5000;
const ENTRE_ADEMANES = { min: 3000, max: 6000 };
const PASO_UTIL = 134;
/** Con tantas pistas pedidas en el mismo sitio, la mano ya señala qué tocar. */
const PISTAS_ANTES_DE_LA_MANO = 3;
const SUAVIDAD_CAMARA = 260;

export type Puerta = 'izquierda' | 'derecha' | 'dentro';

export type Companero = Criatura | Zancuda | Guardiana;

interface Objeto {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde se coloca el afinador para usarlo; null si no hace falta que se mueva. */
  readonly desde: number | null | (() => number | null);
  readonly alUsar: () => Promise<void> | void;
  /** Lo que ocurre al tocarlo con algo en la mano. Sin esto, se usa con normalidad. */
  readonly con?: { readonly [U in Util]?: () => Promise<void> | void };
}

export interface Llegada {
  readonly partida: Partida;
  /** Puerta por la que entra el afinador. */
  readonly por?: Puerta;
  /** Sitio en el que estaba, si vuelve de una cinemática. */
  readonly x?: number;
}

/** Lo común a las pantallas de la aventura: caminar, tocar objetos y pedir pistas. */
export abstract class Exploracion extends Phaser.Scene {
  protected partida!: Partida;
  protected afinador!: Afinador;
  protected mano!: Mano;
  /** Si es falso, los compañeros no suben ni bajan con el afinador. */
  protected companerosAlPaso = true;
  protected companeros: Companero[] = [];
  /** Las polillas no andan detrás: revolotean encima. */
  protected enjambre: Polillas | null = null;
  /** Si es verdadero, los compañeros esperan fuera: por aquí no caben. */
  protected aSolas = false;
  /** Tamaño del afinador. En los sitios enormes se le ve de lejos. */
  protected escala = ESCALA;
  /** Lo que se saca de la caja se lleva en la mano hasta que se gasta o se guarda. */
  protected enMano: Util | null = null;
  /** Dónde aparece quien no entra por los lados. */
  protected entrada = 480;
  /** Hasta dónde se puede caminar. */
  protected limites: readonly [number, number] = [130, 1190];
  /** Punto que enfoca la cámara; null si sigue al afinador. */
  protected foco: number | null = null;
  protected por: Puerta = 'izquierda';
  /** Sitio en el que estaba antes de una cinemática. */
  protected vuelveA: number | null = null;
  private pensamiento!: Pensamiento;
  private zonaAfinador!: Phaser.GameObjects.Zone;
  private zonaCaja!: Phaser.GameObjects.Zone;
  private utiles: Boton[] = [];
  private ocupado = false;
  private paseo = 0;
  private pistasPedidas = 0;
  /** Tiempo parado y sin tocar nada. */
  private quieto = 0;
  private hastaAyuda = 0;
  private proximoAdeman = 0;
  private ultimoAdeman: Ademan | null = null;
  private ambiente!: Ambiente;
  /** Lo que señalará la mano si pasa el rato y no se avanza. */
  private sugerencia: { readonly x: number; readonly y: number } | null = null;
  private explorado = 0;

  constructor(
    clave: string,
    private readonly fondos: readonly NombreFondo[],
    /** Las pantallas más anchas que el móvil se recorren con la cámara. */
    protected readonly ancho = ANCHO,
  ) {
    super(clave);
  }

  init({ partida, por, x }: Llegada): void {
    this.partida = partida;
    this.por = por ?? 'izquierda';
    this.vuelveA = x ?? null;
    this.companeros = [];
    this.companerosAlPaso = true;
    this.enjambre = null;
    this.aSolas = false;
    this.escala = ESCALA;
    this.enMano = null;
    this.entrada = 480;
    this.utiles = [];
    this.limites = [130, this.ancho - 90];
    this.foco = null;
    this.ocupado = false;
    this.pistasPedidas = 0;
    this.quieto = 0;
    this.hastaAyuda = ESPERA_AYUDA;
    this.proximoAdeman = SE_ENTRETIENE_TRAS;
    this.ultimoAdeman = null;
    this.sugerencia = null;
    this.explorado = 0;
  }

  preload(): void {
    cargarFondos(this, this.fondos);
  }

  create(): void {
    encuadrar(this);
    this.add
      .zone(this.ancho / 2, ALTO / 2, this.ancho, ALTO)
      .setInteractive()
      .on(Phaser.Input.Events.POINTER_UP, (dedo: Phaser.Input.Pointer) => {
        if (!this.atender()) return;
        this.marcarToque(dedo.worldX, dedo.worldY);
        void this.caminar(dedo.worldX);
      });
    this.montar();
    this.ambiente = new Ambiente(this, this.partida.pantalla, this.partida, this.ancho, (x, y) => {
      if (!this.atender()) return false;
      this.marcarToque(x, y);
      void this.caminar(x);
      return true;
    });

    const entrada = { izquierda: 0, derecha: this.ancho, dentro: this.vuelveA ?? this.entrada }[this.por];
    this.afinador = new Afinador(this, entrada, CAMINO).setScale(this.escala);
    if (herramientas(this.partida).includes('diapason')) this.afinador.llevarDiapason();
    const { carcoma, zancuda, nido, polillas } = this.partida;
    const viaja = nido === 'viaje' && hecho(this.partida, 'registro');
    if (viaja) this.afinador.llevarNido();
    if (!this.aSolas) {
      if (carcoma === 'acompana') {
        const criatura = new Criatura(this, entrada, CAMINO, 'afinada');
        this.acompanar(hecho(this.partida, 'remiendo') ? criatura.remendar() : criatura);
      }
      if (zancuda === 'acompana') this.acompanar(new Zancuda(this, entrada, CAMINO, 'afinada'));
      if (viaja) this.acompanar(new Guardiana(this, entrada, CAMINO, 'afinada'));
    }
    if (polillas === 'acompana') this.enjambre = new Polillas(this, entrada, CAMINO - 190);
    this.zonaCaja = zonaTactil(this, entrada, CAMINO - 40, 96).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.tocarCaja(),
    );
    // De lejos, la caja es tan pequeña que solo estorbaría al dedo.
    if (this.escala < 1) this.zonaCaja.disableInteractive();
    const alto = this.escala < 1 ? 96 : 170;
    this.zonaAfinador = zonaTactil(this, entrada, CAMINO - alto / 2, 96, alto).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.pedirPista(),
    );
    this.pensamiento = new Pensamiento(this);
    this.mano = new Mano(this);
    ponerPausa(this);
    if (carcoma) this.ponerMapa();
    this.enfocar(1);
    sonido.musica(afinacion(this.partida));
    this.cameras.main.fadeIn(350, 20, 16, 13);
    void this.actuar(async () => {
      await this.entrar();
      await this.alEntrar();
    });
  }

  /** Aparece por un lado y da unos pasos. */
  protected async entrar(): Promise<void> {
    const [minimo, maximo] = this.limites;
    if (this.por === 'izquierda') await this.caminar(minimo + 90);
    if (this.por === 'derecha') await this.caminar(maximo - 90);
  }

  /** Acerca la cámara a lo que toca mirar; con 1 va de golpe. */
  private enfocar(parte: number): void {
    if (this.ancho === ANCHO) return;
    const centro = Phaser.Math.Clamp(
      this.foco ?? this.afinador.x,
      ANCHO / 2,
      this.ancho - ANCHO / 2,
    );
    const camara = this.cameras.main;
    const actual = borde(this) + ANCHO / 2;
    camara.centerOn(actual + (centro - actual) * parte, ALTO / 2);
  }

  override update(_tiempo: number, delta: number): void {
    const { x, y } = this.afinador;
    this.zonaAfinador.setPosition(x, y - 5 - this.zonaAfinador.height / 2);
    this.zonaCaja.setPosition(this.afinador.sitioCaja.x, y - 40);
    this.companeros.forEach((criatura, i) => this.seguir(criatura, COLA + i * FILA, delta));
    this.enjambre?.rondar(x, y - 150 * this.escala, delta);
    this.enfocar(1 - Math.exp(-delta / SUAVIDAD_CAMARA));
    this.ambiente.actualizar(x, borde(this) + ANCHO / 2);
    this.descansar(delta);
  }

  /** Lo que pasa cuando nadie toca nada: se entretiene solo y, mucho después, llega la ayuda. */
  private descansar(delta: number): void {
    if (this.ocupado || this.afinador.andando) {
      this.quieto = 0;
      this.proximoAdeman = SE_ENTRETIENE_TRAS;
      this.hastaAyuda = ESPERA_AYUDA;
      return;
    }
    this.quieto += delta;
    this.explorado += delta;
    if (this.sugerencia && this.explorado > ESPERA_MANO && this.quieto > SOSIEGO) {
      this.mano.señalar(this.sugerencia);
      this.explorado = 0;
    }
    if (this.quieto > this.hastaAyuda) {
      this.hastaAyuda = this.quieto + ESPERA_AYUDA;
      this.pensar([], 900);
    }
    if (this.afinador.distraido || this.utiles.length > 0 || this.quieto < CURIOSEA_TRAS) return;
    const visto = this.ambiente.curiosidad(this.afinador.x);
    if (visto) {
      this.afinador.mirarA(visto.x);
      this.entretenerse(visto.ademan);
    } else if (this.quieto > this.proximoAdeman) {
      this.entretenerse(elegirAdeman(this.quieto, this.ultimoAdeman, this.enMano === null));
    }
  }

  private entretenerse(ademan: Ademan): void {
    this.ultimoAdeman = ademan;
    void this.afinador.hacer(ademan).then(() => {
      this.proximoAdeman = this.quieto + Phaser.Math.Between(ENTRE_ADEMANES.min, ENTRE_ADEMANES.max);
    });
  }

  /**
   * Lo que hay que tocar ahora. La mano no lo señala hasta que ha habido un buen rato para descubrirlo;
   * avanzar o cambiar de pantalla la deja sin nada que decir.
   */
  protected sugerir(punto: { readonly x: number; readonly y: number }): void {
    this.sugerencia = punto;
    this.explorado = 0;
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

  /** Arco de un lado por el que se sale a otra pantalla. */
  protected arco(lado: 'izquierda' | 'derecha', destino: Pantalla): void {
    const x = lado === 'izquierda' ? 66 : this.ancho - 74;
    this.objeto({
      x,
      y: 380,
      ancho: 130,
      alto: 240,
      desde: lado === 'izquierda' ? 130 : this.ancho - 90,
      alUsar: () => this.salir(lado, destino),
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

  /** Lo siguiente que hay que tocar en el puzle de esta pantalla, si lo hay. */
  protected siguiente(): { readonly x: number; readonly y: number } | null {
    return null;
  }

  protected progresar(partida: Partida): void {
    this.partida = partida;
    this.pistasPedidas = 0;
    this.sugerencia = null;
    guardarPartida(partida);
    this.afinador.expresar('feliz', 1300);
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
  protected async salir(lado: 'izquierda' | 'derecha', destino: Pantalla): Promise<void> {
    this.limites = [0, this.ancho];
    this.cameras.main.fadeOut(500, 20, 16, 13);
    await this.caminar(lado === 'derecha' ? this.ancho : 0);
    await this.esperar(150);
    this.abrir(destino, lado === 'derecha' ? 'izquierda' : 'derecha');
  }

  /** Sube o baja a otra pantalla: por una escala, una trampilla o un montacargas. */
  protected async trepar(haciaArriba: boolean, destino: Pantalla, x?: number): Promise<void> {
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
    await this.viajar(destino, 'dentro', x);
  }

  protected async viajar(destino: Pantalla, por: Puerta = 'dentro', x?: number): Promise<void> {
    this.cameras.main.fadeOut(450, 20, 16, 13);
    await this.esperar(480);
    this.abrir(destino, por, x);
  }

  /** Cuenta una cinemática y vuelve a esta pantalla, ya cambiada. */
  protected async contar(
    recuerdo: Recuerdo,
    luego?: string,
    x: number = this.afinador.x,
  ): Promise<void> {
    this.cameras.main.fadeOut(500, 13, 8, 5);
    await this.esperar(540);
    verCine(this, {
      recuerdo,
      partida: this.partida,
      luego: {
        escena: luego ?? this.scene.key,
        datos: { partida: this.partida, por: 'dentro', x } satisfies Llegada,
      },
    });
  }

  private abrir(destino: Pantalla, por: Puerta, x?: number): void {
    this.progresar(irA(this.partida, destino));
    this.scene.start(ESCENA[destino], {
      partida: this.partida,
      por,
      ...(x === undefined ? {} : { x }),
    } satisfies Llegada);
  }

  private ponerMapa(): void {
    new Boton(this, 1112, 58, {
      icono: 'mapa',
      lado: 104,
      escala: 0.6,
      alPulsar: () => {
        if (!this.atender()) return;
        void this.caminar(this.afinador.x);
        sonido.efecto('boton');
        void this.actuar(async () => {
          const destino = await abrirMapa(this, this.partida);
          if (destino) await this.viajar(destino);
        });
      },
    })
      .fijar()
      .setDepth(1);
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
    this.scene.start(DUELO[criatura], { partida: this.partida } satisfies DatosDuelo);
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

  /** Luz que se enciende de golpe y se va apagando. */
  protected destellar(x: number, y: number, radio: number, ms = 700, color?: number): void {
    const luz = resplandor(this, x, y, radio, color);
    this.tweens.add({ targets: luz, alpha: 0, duration: ms, onComplete: () => luz.destroy() });
  }

  /** Vapor que sube desde un punto. */
  protected bocanada(x: number, y: number, altura = 90, tamano = 1.8): void {
    for (let i = 0; i < 3; i++) {
      const nube = pieza(this, x + (i - 1) * 16, y, 'vapor');
      this.tweens.add({
        targets: nube,
        y: y - altura,
        scale: tamano / DENSIDAD,
        alpha: 0,
        delay: i * 70,
        duration: 750,
        onComplete: () => nube.destroy(),
      });
    }
  }

  /** Polvo al chocar algo contra el suelo. */
  protected polvareda(x: number, y: number, tamano = 1): void {
    for (const lado of [-1, 0, 1]) {
      const nube = pieza(this, x, y, 'nube').setScale((0.4 * tamano) / DENSIDAD);
      this.tweens.add({
        targets: nube,
        x: x + lado * 70 * tamano,
        y: y - 26 * tamano,
        scale: (1.1 * tamano) / DENSIDAD,
        alpha: 0,
        duration: 650,
        ease: 'Quad.out',
        onComplete: () => nube.destroy(),
      });
    }
  }

  /** Llama a `paso` en cada fotograma con un valor de 0 a 1. */
  protected durante(ms: number, paso: (t: number) => void, ease = 'Linear'): Promise<void> {
    return new Promise((seguir) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        ease,
        onUpdate: (tween) => paso(tween.getValue() ?? 1),
        onComplete: () => {
          paso(1);
          seguir();
        },
      });
    });
  }

  /** Salto en arco. */
  protected async saltar(x: number, y: number, altura = 90): Promise<void> {
    const antes = { x: this.afinador.x, y: this.afinador.y };
    this.afinador.mirarA(x);
    await this.durante(480, (t) => {
      this.afinador.setPosition(
        antes.x + (x - antes.x) * t,
        antes.y + (y - antes.y) * t - altura * Math.sin(Math.PI * t),
      );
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

  /** Deja paso a un toque, salvo que esté ocurriendo algo. */
  protected atender(): boolean {
    if (this.ocupado) return false;
    this.quieto = 0;
    this.mano.señalar(null);
    this.pensamiento.ocultar();
    this.cerrarCaja();
    return true;
  }

  /** Lo que pasa al tocar al afinador. */
  protected pedirPista(): void {
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('boton');
    this.pensar(this.dibujosPista(this.pistasPedidas), 3200);
    if (++this.pistasPedidas > PISTAS_ANTES_DE_LA_MANO) {
      this.mano.señalar(this.siguiente() ?? this.sugerencia);
    }
  }

  protected pensar(dibujos: Parameters<Pensamiento['mostrar']>[2], duracion: number): void {
    this.pensamiento.mostrar(this.afinador.x, this.afinador.y - 135 * this.escala, dibujos, duracion);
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
    const izquierda = borde(this);
    const centro = Phaser.Math.Clamp(
      this.afinador.x,
      izquierda + 80 + medio,
      izquierda + ANCHO - 80 - medio,
    );
    this.utiles = tiene.map((icono, i) => {
      const boton = new Boton(this, centro - medio + i * PASO_UTIL, this.afinador.y - 250, {
        icono,
        lado: 124,
        escala: 0.9,
        alPulsar: () => this.elegirUtil(icono),
      });
      // Solo si ya ha pedido una pista: elegir la herramienta es parte del juego.
      if (this.pistasPedidas > 0 && icono === ayuda[0]) this.mano.señalar(boton);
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
