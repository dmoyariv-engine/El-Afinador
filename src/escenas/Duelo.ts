import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Pantalla } from '../datos/aventura';
import type { IdCompanero } from '../datos/companeros';
import type { IdCriatura } from '../datos/criaturas';
import type { Recurso } from '../datos/objetos';
import { PRESENTACION } from '../datos/textos';
import type { Ademan } from '../graficos/ademanes';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import type { Cadena } from '../graficos/Cadena';
import { Criatura } from '../graficos/Criatura';
import { Mano } from '../graficos/Mano';
import { Marcador } from '../graficos/Marcador';
import { presentar } from '../graficos/Presentacion';
import { cargarFondos, cargarGrupos, COLOR, DENSIDAD, encuadrar, pieza } from '../graficos/piezas';
import { Zancuda } from '../graficos/Zancuda';
import { zonaTactil } from '../graficos/zona';
import { completar, hecho, sabe, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';
import { ESCENA, grupoDe } from './nombres';
import { ponerPausa } from './Pausa';

export interface DatosDuelo {
  readonly partida: Partida;
  /** Con quién se entra. */
  readonly equipo: readonly IdCompanero[];
}

/** Nombre de la escena de cada combate. */
export const DUELO: Record<IdCriatura, string> = {
  carcoma: 'CombateCarcoma',
  zancuda: 'CombateZancuda',
  guardiana: 'CombateGuardiana',
  polillas: 'CombatePolillas',
  bostezo: 'CombateBostezo',
  trompeton: 'CombateTrompeton',
};

/** Lo que hace el afinador mientras se piensa la jugada: gestos cortos y casi sin ruido. */
const PENSANDO: readonly Ademan[] = ['gorro', 'mazo', 'rascarse', 'mirar'];
const PIENSA_TRAS = 7000;
const TIC = 500;
/** Tamaño de los compañeros cuando entran a echar una mano. */
const TAMANO_COMPANERO = 0.42;
const FUERA = -110;

interface Casilla {
  readonly recurso: Recurso;
  readonly boton: Boton;
  /** Un punto por uso, si empieza con más de uno. */
  readonly puntos: readonly Phaser.GameObjects.Arc[];
}

interface Rejilla {
  readonly paso?: number;
  readonly porFila?: number;
  readonly escala?: number;
}

/** Sitio que se puede elegir para una orden. */
export interface Destino<T> {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  readonly valor: T;
}

type Sitio = { readonly x: number; readonly y: number };

/** Lo que cada combate sabe señalar cuando se le pide ayuda. */
export interface Ayuda {
  /** Si tocar al afinador ya sirve para algo, eso es lo que hace. */
  readonly actuar?: () => boolean;
  /** Dónde se va a perder algo si se deja pasar el turno. */
  readonly peligro: () => readonly Sitio[];
  /** Dónde está lo próximo que hay que tocar. */
  readonly meta: () => Sitio | null;
  readonly jugada: () => void;
}
const PELIGRO = 0xd8482e;

/** Siguiendo un plan, en qué sitio estará cuando haga por primera vez algo que no sea andar o esperar. */
export function dondeActua(
  plan: readonly { readonly tipo: string; readonly a?: number }[] | null,
  sitio: number,
): number | null {
  for (const { tipo, a } of plan ?? []) {
    if (tipo === 'mover') sitio = a ?? sitio;
    else if (tipo !== 'esperar') return sitio;
  }
  return null;
}

/** Lo común a todos los combates: temple, acciones, herramientas, compañeros, ayuda y salida. */
export abstract class Duelo extends Phaser.Scene {
  protected partida!: Partida;
  protected equipo!: readonly IdCompanero[];
  protected afinador!: Afinador;
  protected mano!: Mano;
  protected temple!: Marcador;
  protected acciones!: Marcador;
  protected ocupado = true;
  /** Carcoma, sentada en medio del tablero. */
  protected plantada: Criatura | null = null;
  /** Compañeros que están ahora en escena: hay que moverlos en cada fotograma. */
  protected readonly invitados = new Set<{ actualizar(delta: number): void }>();
  /** Termina cuando el afinador vuelve a su sitio tras tocar algo del de al lado. */
  protected devuelta: Promise<void> = Promise.resolve();
  private casillas: Casilla[] = [];
  private destinos: readonly Phaser.GameObjects.GameObject[] = [];
  /** De qué botón son los destinos que se están ofreciendo. */
  private pidiendo: Recurso | null = null;
  /** Pistas pedidas desde la última jugada. */
  private pedidas = 0;

  constructor(
    private readonly criatura: IdCriatura,
    private readonly pantalla: Pantalla,
    private readonly fondo: Parameters<typeof cargarFondos>[1][number],
  ) {
    super(DUELO[criatura]);
  }

  init({ partida, equipo }: DatosDuelo): void {
    this.partida = partida;
    this.equipo = equipo;
    this.casillas = [];
    this.destinos = [];
    this.pidiendo = null;
    this.pedidas = 0;
    this.plantada = null;
    this.invitados.clear();
    this.ocupado = true;
    this.devuelta = Promise.resolve();
  }

  preload(): void {
    cargarGrupos(this, [grupoDe(this.partida)]);
    cargarFondos(this, [this.fondo]);
  }

  create(): void {
    encuadrar(this);
    this.montar();
    this.mano = new Mano(this);
    ponerPausa(this, PRESENTACION[this.criatura].meta);
    sonido.duelo(this.criatura, 0);
    sonido.ambiente(null);
    this.cameras.main.fadeIn(300, 20, 16, 13);
    void presentar(this, this.criatura).then(() => this.empezar());
    this.entretener();
  }

  override update(_tiempo: number, delta: number): void {
    for (const invitado of this.invitados) invitado.actualizar(delta);
  }

  /** Con las chapas de lo que ha aprendido. */
  protected ponerAfinador(x: number, y: number): Afinador {
    return new Afinador(this, x, y)
      .setScale(0.92)
      .llevarDiapason()
      .prender(this.partida.habilidades);
  }

  protected sabe(habilidad: Parameters<typeof sabe>[1]): boolean {
    return sabe(this.partida, habilidad);
  }

  /** Si se tarda en decidir, el afinador se entretiene. Cualquier jugada lo interrumpe. */
  private entretener(): void {
    let quieto = 0;
    let ultimo: Ademan | null = null;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => (quieto = 0));
    this.time.addEvent({
      delay: TIC,
      loop: true,
      callback: () => {
        quieto = this.ocupado || this.afinador.distraido ? 0 : quieto + TIC;
        if (quieto < PIENSA_TRAS) return;
        quieto = 0;
        ultimo = Phaser.Utils.Array.GetRandom(PENSANDO.filter((ademan) => ademan !== ultimo));
        void this.afinador.hacer(ultimo);
      },
    });
  }

  /** Dibuja el tablero y sus botones. */
  protected abstract montar(): void;

  /** Primer turno, con todo ya en pantalla. */
  protected abstract empezar(): Promise<void> | void;

  /** Clavijas de temple, arriba a la izquierda. */
  protected ponerTemple(total: number): void {
    pieza(this, 160, 41, 'liston');
    this.temple = new Marcador(this, 160, 48, 'temple', total);
    this.temple.poner(total);
  }

  /** Un botón por cada cosa distinta que se puede usar o a quien se puede llamar. */
  protected ponerRecursos(
    recursos: readonly Recurso[],
    x: number,
    y: number,
    alPulsar: (recurso: Recurso) => void,
    { paso = 118, porFila = Infinity, escala = 0.7 }: Rejilla = {},
  ): void {
    [...new Set(recursos)].forEach((recurso, i) => {
      const px = x + (i % porFila) * paso;
      const py = y + Math.floor(i / porFila) * (paso - 4);
      const usos = recursos.filter((otro) => otro === recurso).length;
      const boton = new Boton(this, px, py, {
        icono: recurso,
        lado: Math.min(112, paso - 4),
        escala,
        alPulsar: () => {
          if (!this.ocupado) alPulsar(recurso);
        },
      });
      const puntos = Array.from({ length: usos > 1 ? usos : 0 }, (_, n) =>
        this.add
          .circle(px + (n - (usos - 1) / 2) * 20, py - 74 * escala, 7, 0xffe2a0)
          .setStrokeStyle(3, 0x2a180c),
      );
      this.casillas.push({ recurso, boton, puntos });
    });
  }

  /** Esconde lo que ya se ha gastado y apaga lo que ahora no se puede usar. */
  protected activarRecursos(
    quedan: readonly Recurso[],
    puede: (recurso: Recurso) => boolean,
  ): void {
    for (const { recurso, boton, puntos } of this.casillas) {
      const usos = quedan.filter((otro) => otro === recurso).length;
      boton.setVisible(usos > 0).activar(usos > 0 && puede(recurso));
      puntos.forEach((punto, i) => punto.setVisible(usos > 0).setAlpha(i < usos ? 1 : 0.25));
    }
  }

  /** Enciende los sitios posibles de una orden. Volver a tocar su botón la deja sin efecto. */
  protected elegirDestino<T>(
    recurso: Recurso,
    destinos: readonly Destino<T>[],
    alElegir: (valor: T) => void,
  ): void {
    const otra = this.pidiendo !== recurso;
    this.cerrarDestinos();
    if (!otra) return;
    this.mano.señalar(null);
    this.pidiendo = recurso;
    this.destinos = destinos.flatMap(({ x, y, ancho, alto, valor }) => {
      const luz = pieza(this, x, y, 'onda_elegir').setDepth(3);
      this.tweens.add({
        targets: luz,
        scale: 1.25 / DENSIDAD,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      const zona = zonaTactil(this, x, y, ancho, alto).setDepth(3);
      zona.on(Phaser.Input.Events.POINTER_UP, () => {
        this.cerrarDestinos();
        alElegir(valor);
      });
      return [luz, zona];
    });
  }

  protected cerrarDestinos(): void {
    for (const cosa of this.destinos) {
      this.tweens.killTweensOf(cosa);
      cosa.destroy();
    }
    this.destinos = [];
    this.pidiendo = null;
  }

  /** Camina al sitio de al lado, o llega de una zancada a uno más lejano. */
  protected async desplazar(x: number, ms: number, deUnaZancada = false): Promise<void> {
    const { afinador } = this;
    afinador.mirarA(x);
    this.tweens.add({ targets: afinador, x, duration: ms });
    if (deUnaZancada) {
      sonido.efecto('zancada');
      this.tweens.add({
        targets: afinador,
        y: afinador.y - 90,
        duration: ms / 2,
        yoyo: true,
        ease: 'Quad.out',
      });
    } else afinador.andar();
    await this.esperar(ms + 10);
    afinador.parar();
  }

  /** Coge la anilla de una cadena y le da un tirón. */
  protected async tirarDe(cadena: Cadena): Promise<void> {
    cadena.latir(false);
    this.afinador.atender(cadena.asa);
    await this.afinador.actuar();
    cadena.bajar();
  }

  /**
   * Se arrima a lo que tiene en el sitio de al lado, le pone la mano y vuelve al suyo. Termina cuando lo
   * toca; `devuelta` espera a que haya vuelto.
   */
  protected async tocarDeCerca(cosa: Sitio, pies: Sitio, hueco: number): Promise<void> {
    const { afinador } = this;
    const casa = { x: afinador.x, y: afinador.y };
    const [dx, dy] = [pies.x - casa.x, pies.y - casa.y];
    const d = Math.hypot(dx, dy);
    const parte = Math.max(0, d - hueco) / (d || 1);
    const ms = parte * d * 2.4;
    const ir = async (x: number, y: number): Promise<void> => {
      if (Math.abs(x - afinador.x) > 1) afinador.mirarA(x);
      afinador.andar();
      this.tweens.add({ targets: afinador, x, y, duration: ms, ease: 'Sine.inOut' });
      await this.esperar(ms + 10);
      afinador.parar();
    };
    await ir(casa.x + dx * parte, casa.y + dy * parte);
    afinador.atender(cosa);
    await afinador.actuar();
    this.devuelta = this.esperar(150).then(() => ir(casa.x, casa.y));
  }

  /** Carcoma entra a saltitos y se sienta en un sitio del tablero, por detrás del afinador. */
  protected async sentarCarcoma(x: number, y: number, desde = FUERA): Promise<void> {
    this.plantada ??= this.vestirCarcoma(desde, y);
    const { plantada } = this;
    this.children.moveBelow(plantada, this.afinador);
    plantada.scaleX = TAMANO_COMPANERO * (plantada.x < x ? -1 : 1);
    const ms = Math.max(380, Math.min(900, Math.abs(x - plantada.x) * 1.4));
    this.tweens.add({ targets: plantada, x, duration: ms, ease: 'Sine.inOut' });
    this.tweens.add({ targets: plantada, y: y - 34, duration: ms / 6, yoyo: true, repeat: 2 });
    await this.esperar(ms + 20);
    plantada.y = y;
    plantada.mostrar('inflarse');
    sonido.gesto('inflarse');
    this.onda(x, y - 60, COLOR.crema);
    await this.esperar(420);
  }

  protected vestirCarcoma(x: number, y: number): Criatura {
    const carcoma = new Criatura(this, x, y, 'afinada').setScale(TAMANO_COMPANERO);
    this.invitados.add(carcoma);
    return hecho(this.partida, 'remiendo') ? carcoma.remendar() : carcoma;
  }

  /** Se cansa y se va por donde vino. */
  protected async levantarCarcoma(hasta = FUERA, y?: number): Promise<void> {
    const { plantada } = this;
    if (!plantada) return;
    plantada.mostrar('afinada');
    plantada.scaleX = TAMANO_COMPANERO * Math.sign(plantada.x - hasta);
    this.tweens.add({
      targets: plantada,
      x: hasta,
      y: y ?? plantada.y,
      duration: 620,
      ease: 'Sine.in',
    });
    await this.esperar(640);
    if (hasta !== FUERA) return;
    this.plantada = null;
    this.invitados.delete(plantada);
    plantada.destroy();
  }

  /** Zancuda pasa de una zancada, lo levanta y lo deja en otro sitio. */
  protected async llevarEnZancos(x: number, hasta = this.afinador.y): Promise<void> {
    const { afinador } = this;
    const suelo = afinador.y;
    const zancuda = new Zancuda(this, FUERA, suelo, 'afinada').setScale(-0.62, 0.62);
    this.children.moveBelow(zancuda, afinador);
    this.invitados.add(zancuda);
    this.tweens.add({ targets: zancuda, x: afinador.x, duration: 480, ease: 'Sine.inOut' });
    sonido.efecto('golpeSeco');
    await this.esperar(500);
    this.tweens.add({ targets: afinador, y: suelo - 150, duration: 240, ease: 'Back.out' });
    await this.esperar(250);
    afinador.llevado = true;
    sonido.efecto('zancada');
    this.tweens.add({ targets: zancuda, x, y: hasta, duration: 460, ease: 'Sine.inOut' });
    this.tweens.add({ targets: afinador, x, y: hasta - 150, duration: 460, ease: 'Sine.inOut' });
    await this.esperar(480);
    afinador.llevado = false;
    this.tweens.add({ targets: afinador, y: hasta, duration: 240, ease: 'Quad.in' });
    this.tweens.add({
      targets: zancuda,
      x: x < 640 ? FUERA : 1390,
      scaleX: x < 640 ? 0.62 : -0.62,
      duration: 560,
      ease: 'Sine.in',
      onComplete: () => {
        this.invitados.delete(zancuda);
        zancuda.destroy();
      },
    });
    await this.esperar(260);
  }

  /** Se queda tan quieto que nada repara en él. */
  protected async hacerEstatua(): Promise<void> {
    void this.afinador.hacer('estatua');
    sonido.efecto('golpeSeco');
    await this.esperar(420);
  }

  /**
   * Tocar al afinador da una pista, cada vez más clara: primero, lo que le va a pasar si no hace nada;
   * luego, a dónde hay que ir; y a la tercera, la jugada. Con cada jugada se vuelve a empezar.
   */
  protected ponerAyuda(ancho: number, alto: number, ayuda: Ayuda): Phaser.GameObjects.Zone {
    return zonaTactil(this, 0, 0, ancho, alto).on(Phaser.Input.Events.POINTER_UP, () => {
      if (this.ocupado || ayuda.actuar?.()) return;
      const [peligro, meta] = [ayuda.peligro(), ayuda.meta()];
      if (this.pedidas === 0 && peligro.length > 0) {
        this.pedidas = 1;
        sonido.efecto('latido');
        for (const sitio of peligro) this.latir(sitio, PELIGRO);
      } else if (this.pedidas <= 1 && meta) {
        this.pedidas = 2;
        sonido.efecto('escuchar');
        this.latir(meta, COLOR.luz);
      } else {
        sonido.efecto('boton');
        ayuda.jugada();
      }
    });
  }

  private latir({ x, y }: Sitio, color: number): void {
    for (const espera of [0, 280, 560]) {
      this.time.delayedCall(espera, () => this.onda(x, y, color));
    }
  }

  /** Toca el diapasón, que se oye y se ve. */
  protected async tocarDiapason(): Promise<void> {
    await this.afinador.sonarDiapason();
    sonido.efecto('diapason');
    for (const espera of [60, 240]) {
      this.time.delayedCall(espera, () => {
        const { x, y } = this.afinador.sitioMano;
        this.onda(x, y - 24, COLOR.crema);
      });
    }
    await this.esperar(520);
  }

  /** Apunta con el fuelle y el aire sale de su boca hacia donde haga falta. */
  protected async usarFuelle(...hacia: readonly Sitio[]): Promise<void> {
    const [primero] = hacia;
    if (primero) this.afinador.mirarA(primero.x);
    const boca = await this.afinador.soplar(primero);
    sonido.efecto('soplido');
    for (const sitio of hacia) this.soplar(boca, sitio);
  }

  /** Bocanadas de aire de un punto a otro. */
  protected soplar(desde: { x: number; y: number }, hasta: { x: number; y: number }): void {
    for (let i = 0; i < 5; i++) {
      const aire = pieza(this, desde.x, desde.y, 'vapor')
        .setScale(0.7 / DENSIDAD)
        .setDepth(5);
      this.tweens.add({
        targets: aire,
        x: hasta.x + (i - 2) * 26,
        y: hasta.y,
        scale: 2.2 / DENSIDAD,
        alpha: 0,
        delay: i * 60,
        duration: 520,
        onComplete: () => aire.destroy(),
      });
    }
  }

  protected onda(x: number, y: number, color = COLOR.luz): void {
    const circulo = this.add.circle(x, y, 60).setStrokeStyle(9, color).setDepth(4);
    this.tweens.add({
      targets: circulo,
      scale: 3.4,
      alpha: 0,
      duration: 650,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  /** Algo ha fallado: el combate empieza otra vez. */
  recomenzar(): void {
    this.scene.restart({ partida: this.partida, equipo: this.equipo } satisfies DatosDuelo);
  }

  /** Después de cada jugada: cuánto se ha afinado ya la criatura, de 0 a 1. Se oye en su música. */
  protected afina(parte: number): void {
    this.pedidas = 0;
    sonido.duelo(this.criatura, parte);
  }

  protected async ganado(): Promise<void> {
    this.partida = completar(this.partida, this.criatura);
    guardarPartida(this.partida);
    await this.volver();
  }

  protected async perdido(): Promise<void> {
    this.afinador.caer();
    sonido.efecto('derrota');
    await this.esperar(900);
    await this.volver();
  }

  private async volver(): Promise<void> {
    this.cameras.main.fadeOut(600, 20, 16, 13);
    await this.esperar(650);
    this.scene.start(ESCENA[this.pantalla], { partida: this.partida, por: 'dentro' });
  }

  protected esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }
}
