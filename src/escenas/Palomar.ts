import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { Boton } from '../graficos/Boton';
import { cambiarPieza, DENSIDAD, pieza } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import {
  atrapado,
  huida,
  iniciarPalomar,
  moverPalomar,
  PALOMAR,
  planPalomar,
  puedeTapar,
  type AccionPalomar,
  type EstadoPalomar,
} from '../logica/palomar';
import { completar, toca, viajan } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

/** Quien tapa un agujero: la tapa de madera o un compañero. */
type Amigo = 'polillas' | 'guardiana';
type Tapador = 'tapa' | Amigo;

const agujero = (i: number): { readonly x: number; readonly y: number } => ({
  x: 420 + (i % 3) * 200,
  y: 150 + Math.floor(i / 3) * 138,
});
const TAPA = { x: 1010, y: 566 };
const NIDO = { x: 1112, y: 556 };
const TRAMPILLA = 170;
/** Marcas en el tubo por el que va a salir, para verlo venir. */
const HUELLAS = 4;

/**
 * El palomar. Puzle: a Pío lo asusta todo, y sale siempre por el tubo que le queda más a la derecha. Se ve
 * a dónde irá. Tapando agujeros se le lleva hasta el de abajo, donde está tendido el gorro. Quien se queda
 * quieto puede tapar uno sin que se mueva; las polillas y la Guardiana tapan otros.
 */
export class Palomar extends Exploracion {
  private palomar: EstadoPalomar = iniciarPalomar();
  private pio!: Imagen;
  private huellas!: readonly Imagen[];
  private gorro!: Imagen;
  private nido!: Imagen;
  private tapa!: Imagen;
  private palmada!: Boton;
  private nube: Polillas | null = null;
  private puestos = new Map<Tapador, number>();
  /** Lo siguiente que haga no asustará a Pío. */
  private sigilo = false;

  constructor() {
    super('Palomar', ['fondo_palomar']);
  }

  private get suelto(): boolean {
    return toca(this.partida, 'pio');
  }

  private get amigos(): readonly Amigo[] {
    return viajan(this.partida).filter((quien) => quien === 'polillas' || quien === 'guardiana');
  }

  protected override montar(): void {
    this.entrada = 260;
    this.sigilo = false;
    this.nube = null;
    this.puestos = new Map();
    this.palomar = iniciarPalomar(this.amigos.length);
    pieza(this, 0, 0, 'fondo_palomar');
    this.nido = pieza(this, NIDO.x, NIDO.y, 'nido_tesoro');
    this.huellas = Array.from({ length: HUELLAS }, () =>
      pieza(this, 0, 0, 'accion_si')
        .setScale(0.66 / DENSIDAD)
        .setVisible(false),
    );
    const { x, y } = this.suelto ? agujero(this.palomar.pio) : { x: NIDO.x, y: NIDO.y - 44 };
    this.pio = pieza(this, x, y, this.suelto ? 'pio_diapason' : 'pio_asoma').setScale(
      1.05 / DENSIDAD,
    );
    this.tweens.add({
      targets: this.pio,
      angle: { from: -4, to: 4 },
      duration: 520,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    const meta = agujero(PALOMAR.gorro);
    this.gorro = pieza(this, meta.x, meta.y, 'gorro_red')
      .setScale(1.15 / DENSIDAD)
      .setVisible(this.suelto);
    this.tapa = pieza(this, TAPA.x, TAPA.y, 'tapa_nido').setScale(1 / DENSIDAD);

    this.objeto({
      x: TRAMPILLA,
      y: 520,
      ancho: 190,
      alto: 130,
      desde: 240,
      alUsar: () => this.trepar({ hueco: TRAMPILLA, pie: 568, borde: 577 }, 'banda', 1090),
      a: 'banda',
      pasa: true,
    });
    PALOMAR.tubos.forEach((_, i) => {
      const { x: hx, y: hy } = agujero(i);
      this.objeto({
        x: hx,
        y: hy,
        ancho: 124,
        alto: 124,
        desde: null,
        alUsar: () => this.tocarAgujero(i, 'tapa'),
        con: {
          polillas: () => this.tocarAgujero(i, 'polillas'),
          guardiana: () => this.tocarAgujero(i, 'guardiana'),
          chispa: () => this.deslumbrar(i),
        },
      });
    });
    this.objeto({
      x: NIDO.x,
      y: 530,
      ancho: 190,
      alto: 100,
      desde: NIDO.x - 110,
      alUsar: () => this.mirarNido(),
    });
    this.interesa('polillas', 640, () => this.suelto && !this.puestos.has('polillas'));
    this.interesa('guardiana', 640, () => this.suelto && !this.puestos.has('guardiana'));
    this.interesa('quieto', 640, () => this.suelto && !this.sigilo);
    this.palmada = new Boton(this, 1210, 650, {
      icono: 'palmada',
      lado: 116,
      escala: 0.72,
      alPulsar: () => {
        if (this.atender()) void this.actuar(() => this.jugar({ tipo: 'palmada' }));
      },
    })
      .setDepth(1)
      .setVisible(this.suelto);
    this.pintar();
  }

  protected override async alEntrar(): Promise<void> {
    if (!this.suelto) return;
    // Se quita el gorro y lo tiende bajo el agujero de abajo.
    const { y } = this.gorro;
    this.gorro.setAlpha(0).setY(y + 60);
    await this.esperar(300);
    this.afinador.mirarA(agujero(PALOMAR.gorro).x);
    this.tweens.add({ targets: this.gorro, y, alpha: 1, duration: 380, ease: 'Back.out' });
    sonido.efecto('tela');
    await this.esperar(420);
    sonido.efecto('polluelo');
    this.sugerir(this.palmada);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.nube?.actualizar(delta);
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = super.dibujosPista(veces);
    if (!this.suelto || veces < 2) return generales;
    const accion = this.plan();
    if (!accion) return generales;
    if (accion.tipo === 'palmada') return ['palmada', 'pajaro'];
    return [this.falta(accion.en) ?? 'tapa', 'pajaro'];
  }

  private plan(): AccionPalomar | undefined {
    return planPalomar(this.palomar)?.[0];
  }

  protected override siguiente(): { x: number; y: number } | null {
    const accion = this.suelto ? this.plan() : undefined;
    if (!accion) return null;
    if (accion.tipo === 'palmada') return this.palmada;
    const amigo = this.falta(accion.en);
    return amigo && this.enMano !== amigo ? this.paraLlamar(amigo) : agujero(accion.en);
  }

  /** Quién puede tapar ese agujero cuando la tapa ya está puesta en otro. */
  private falta(en: number): Amigo | undefined {
    if (this.palomar.tapados.includes(en) || !this.puestos.has('tapa')) return undefined;
    return this.amigos.find((quien) => !this.puestos.has(quien));
  }

  private async tocarAgujero(en: number, quien: Tapador): Promise<void> {
    if (!this.suelto) return;
    if (en === this.palomar.pio) {
      // De un manotazo no se coge a un pájaro.
      await this.afinador.actuar();
      await this.jugar({ tipo: 'palmada' });
      return;
    }
    const puesto = this.quienTapa(en);
    const usa = puesto ?? quien;
    if (!puesto && (this.puestos.has(usa) || !puedeTapar(this.palomar, en))) {
      sonido.efecto('fallo');
      await this.afinador.hacer('ni');
      return;
    }
    if (puesto) this.puestos.delete(puesto);
    else this.puestos.set(usa, en);
    await this.mover(usa, puesto ? null : en);
    await this.jugar({ tipo: this.sigilo ? 'quieto' : 'tapa', en });
  }

  private quienTapa(en: number): Tapador | undefined {
    return [...this.puestos].find(([, donde]) => donde === en)?.[0];
  }

  /** Pone o quita lo que tapa un agujero. */
  private async mover(quien: Tapador, en: number | null): Promise<void> {
    const destino = en === null ? null : agujero(en);
    if (quien === 'tapa') {
      const { x, y } = destino ?? TAPA;
      await this.afinador.actuar();
      this.tweens.add({ targets: this.tapa, x, y, angle: '+=180', duration: 260 });
      await this.esperar(270);
      sonido.efecto('golpeSeco');
      return;
    }
    if (quien === 'polillas') {
      sonido.efecto('aleteo');
      this.nube?.destroy();
      this.nube = destino ? new Polillas(this, destino.x, destino.y, 13, 40, 0.42) : null;
      this.enjambre?.setVisible(!destino);
      await this.esperar(260);
      return;
    }
    const buho = this.companero('guardiana');
    if (!buho) return;
    if (destino) {
      this.mandar('guardiana');
      await this.adelantar(buho, destino.x, destino.y + 46, 520);
    } else this.licenciar('guardiana');
    sonido.efecto('aleteo');
  }

  /** Una chispa delante del pico lo deja embobado: no se va cuando pase lo siguiente. */
  private async deslumbrar(en: number): Promise<void> {
    if (!this.suelto || en !== this.palomar.pio) {
      await this.afinador.hacer('ni');
      return;
    }
    void this.afinador.hacer('chispazo');
    await this.esperar(260);
    sonido.efecto('chispa');
    this.destellar(this.pio.x + 20, this.pio.y, 120, 900);
    this.empunar(null);
    this.calmar();
  }

  protected override async alQuedarse(): Promise<void> {
    if (!this.suelto) return;
    await this.esperar(300);
    this.calmar();
  }

  private calmar(): void {
    this.sigilo = true;
    this.pintar();
    sonido.efecto('polluelo');
  }

  /** Se ve por qué tubo saldrá, y Pío mira hacia allí. */
  private pintar(): void {
    const { pio } = this.palomar;
    const a = this.suelto && !this.sigilo ? huida(this.palomar) : null;
    const desde = agujero(pio);
    const hasta = a === null ? desde : agujero(a);
    this.huellas.forEach((huella, i) => {
      const t = 0.32 + (i / (HUELLAS - 1)) * 0.36;
      this.tweens.killTweensOf(huella);
      huella
        .setVisible(a !== null)
        .setAlpha(0.35)
        .setPosition(desde.x + (hasta.x - desde.x) * t, desde.y + (hasta.y - desde.y) * t);
      if (a === null) return;
      this.tweens.add({
        targets: huella,
        alpha: 1,
        delay: i * 130,
        duration: 260,
        yoyo: true,
        repeat: -1,
        repeatDelay: 500,
      });
    });
    if (a !== null && hasta.x !== desde.x) this.pio.setFlipX(hasta.x < desde.x);
  }

  private async jugar(accion: AccionPalomar): Promise<void> {
    const antes = this.palomar.pio;
    const { sigilo } = this;
    this.sigilo = false;
    if (accion.tipo === 'palmada') sonido.efecto('palmada');
    // Embobado o confiado, ni la palmada lo mueve.
    if (!sigilo || accion.tipo !== 'palmada') this.palomar = moverPalomar(this.palomar, accion);
    if (this.palomar.pio !== antes) await this.volar(this.palomar.pio);
    else await this.esperar(120);
    this.pintar();
    if (atrapado(this.palomar)) await this.atrapar();
  }

  /** Se mete en el agujero, corre por el tubo y asoma por el otro. */
  private async volar(a: number): Promise<void> {
    const { pio } = this;
    const { x, y } = agujero(a);
    sonido.efecto('polluelo');
    this.huellas.forEach((huella) => huella.setVisible(false));
    this.tweens.add({ targets: pio, scale: 0.1 / DENSIDAD, duration: 130, ease: 'Quad.in' });
    await this.esperar(140);
    pio.setVisible(false);
    sonido.efecto('aleteo');
    await this.esperar(240);
    pio.setVisible(true).setPosition(x, y);
    this.tweens.add({ targets: pio, scale: 1.05 / DENSIDAD, duration: 200, ease: 'Back.out' });
    await this.esperar(210);
  }

  private async atrapar(): Promise<void> {
    const { afinador, gorro, pio } = this;
    this.palmada.setVisible(false);
    pio.setVisible(false);
    sonido.efecto('polluelo');
    this.tweens.add({ targets: gorro, scaleY: 1.4 / DENSIDAD, duration: 130, yoyo: true });
    this.tweens.add({ targets: gorro, angle: 8, duration: 90, yoyo: true, repeat: 5 });
    await this.esperar(1100);
    const { x, y } = gorro;
    cambiarPieza(pio, 'pio_asoma')
      .setVisible(true)
      .setPosition(x, y + 6);
    pio.setScale(0.9 / DENSIDAD).setFlipX(false);
    await this.recoger('diapason', x, y + 40);
    // Pío agacha la cabeza. No quería hacer daño: colecciona cosas que brillan.
    this.tweens.add({ targets: pio, angle: 26, duration: 300 });
    await this.esperar(500);
    await this.caminar(900);
    afinador.mirarA(x);
    // Le da una bombilla de la caja a cambio.
    const luz = pieza(this, afinador.sitioCaja.x, afinador.sitioCaja.y, 'accion_si');
    this.tweens.add({ targets: luz, x: x + 52, y: y + 4, duration: 520, ease: 'Sine.out' });
    sonido.efecto('farol');
    await this.esperar(560);
    this.destellar(luz.x, luz.y, 120, 900);
    this.progresar(completar(this.partida, 'pio'));
    sonido.efecto('silbido');
    await this.durante(800, (t) => {
      pio.setPosition(
        x + (NIDO.x - x) * t,
        y + 6 + (NIDO.y - 40 - y) * t - 150 * Math.sin(Math.PI * t),
      );
      luz.setPosition(pio.x + 40, pio.y + 6);
    });
    this.destellar(NIDO.x, NIDO.y - 30, 190, 1400);
    this.tweens.add({ targets: gorro, y: '+=80', alpha: 0, duration: 400 });
    this.tweens.add({ targets: luz, x: NIDO.x + 30, y: NIDO.y - 30, duration: 200 });
    pio.setAngle(0);
    this.soltarTapas();
    await this.esperar(700);
    // El trapo rojo del nido es el mismo de las sordinas de la muralla.
    await afinador.hacer('mirar');
  }

  /** Los compañeros vuelven a la fila. */
  private soltarTapas(): void {
    if (this.puestos.has('guardiana')) this.licenciar('guardiana');
    this.nube?.destroy();
    this.nube = null;
    this.enjambre?.setVisible(true);
    this.puestos.clear();
  }

  private async piar(): Promise<void> {
    sonido.efecto('polluelo');
    this.tweens.add({ targets: this.pio, y: '-=14', duration: 110, yoyo: true, repeat: 1 });
    await this.afinador.hacer('silbar');
  }

  private async mirarNido(): Promise<void> {
    if (!this.suelto) return this.piar();
    this.tweens.add({ targets: this.nido, angle: 3, duration: 90, yoyo: true, repeat: 2 });
    sonido.efecto('tintineo');
    this.pensar(['pajaro', 'diapason'], 2200);
    await this.esperar(400);
  }
}
