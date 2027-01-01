import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import type { Util } from '../datos/objetos';
import { Actor, type Acto, type Agarre, type Cara } from './actor';
import { ADEMANES, type Ademan } from './ademanes';
import {
  alargar,
  caerse,
  colgarse,
  descolgarse,
  encajar,
  golpear,
  guardar,
  patalear,
  sacar,
  soplar,
  tocarDiapason,
  volarGorro,
} from './maneras';
import { cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';
import type { Ajena, PiezaTitere, Punto } from './titere';

/** Sus piezas llevan más píxeles que las demás: está casi siempre ampliado (FINURA, en arte/exportar.js). */
const PUNTO = 1 / (DENSIDAD * 1.5);
/** Las del lado de allá, más oscuras. */
const SOMBRA = 0xaea8ac;
const TAMANO_UTIL = 0.72;

/** Cómo lleva cada cosa: lo que cuelga, por arriba, y lo demás, apoyado en la mano. */
const EN_MANO: Record<Util, { readonly agarre: Agarre; readonly y: number }> = {
  ascua: { agarre: 'cuelga', y: -36 },
  farol: { agarre: 'cuelga', y: -60 },
  plomada: { agarre: 'cuelga', y: -50 },
  fuelle: { agarre: 'fuelle', y: 0 },
  diapason: { agarre: 'palma', y: 10 },
  aceitera: { agarre: 'palma', y: 33 },
  manivela: { agarre: 'palma', y: 20 },
  huevo: { agarre: 'palma', y: 23 },
  tapon: { agarre: 'palma', y: 7 },
  patron: { agarre: 'palma', y: 37 },
  parche: { agarre: 'palma', y: 34 },
  retal: { agarre: 'palma', y: 27 },
  rueda: { agarre: 'palma', y: 39 },
  corneta: { agarre: 'palma', y: 17 },
  molde: { agarre: 'palma', y: 21 },
  lengueta: { agarre: 'palma', y: 44 },
  tulipa: { agarre: 'palma', y: 32 },
  aceite: { agarre: 'palma', y: 37 },
  hierro: { agarre: 'palma', y: 12 },
  pano: { agarre: 'palma', y: 30 },
  vela: { agarre: 'palma', y: 37 },
  morrion: { agarre: 'palma', y: 18 },
};

/** Algo de la escena a lo que mira o que va a tocar, con lo que ocupa. */
interface Blanco {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
}

/** Lo que hay de un travesaño a otro en casi todas las escalas, y del centro a donde se agarra. */
const TRAVESANOS = { paso: 31, ancho: 24 };

/**
 * El protagonista: diminuto, con su gorro y su maletín. El origen está entre las botas. Lo que hace lo decide
 * `Actor`; aquí se le ponen los dibujos y se le cuenta cuánto lo mueve la escena.
 */
export class Afinador extends Phaser.GameObjects.Container {
  private readonly actor: Actor;
  private readonly figura: Phaser.GameObjects.Container;
  private readonly sombra: Phaser.GameObjects.Image;
  private readonly imagenes: { readonly imagen: Phaser.GameObjects.Image; nombre: string }[] = [];
  private readonly habilidades: Habilidad[] = [];
  private util: Util | null = null;
  /** De qué color se ve entero, si solo se ve su silueta. */
  private silueta: number | null = null;
  private blanco: Blanco | null = null;
  private antes: { x: number; y: number } | null = null;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);
    this.actor = new Actor({
      soltar: (nombre, x0, y0, hacia, tamano) => this.soltar(nombre, x0, y0, hacia, tamano),
      sonar: (efecto) => sonido.efecto(efecto),
    });
    this.sombra = pieza(scene, -4, 1, 'sombra').setScale(0.24, 0.42);
    this.figura = scene.add.container(0, 0);
    this.add([this.sombra, this.figura]);
    scene.add.existing(this);
    this.pintar();
    // Después de que la escena y sus animaciones lo hayan movido.
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.actualizar, this);
    this.once(Phaser.GameObjects.Events.DESTROY, () =>
      scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.actualizar, this),
    );
  }

  private actualizar(_tiempo: number, delta: number): void {
    const { x, y } = this;
    const mira = this.scaleX < 0 ? -1 : 1;
    if (!this.antes) this.actor.t.mira = mira;
    this.actor.mirar(mira);
    const escala = Math.abs(this.scaleY) || 1;
    const { x: ax, y: ay } = this.antes ?? this;
    this.antes = { x, y };
    this.actor.paso(delta / 1000, (x - ax) / escala, (y - ay) / escala);
    this.pintar();
  }

  /** Coloca las imágenes como dice el títere. */
  private pintar(): void {
    const { actor, figura, imagenes } = this;
    const { t } = actor;
    figura.scaleX = actor.ancho;
    figura.rotation = actor.tumbo;
    this.sombra.setVisible(actor.enElSuelo);
    const piezas = t.piezas();
    for (const [i, [nombre, x, y, angulo, sx, sy, lejos]] of piezas.entries()) {
      const suya = (imagenes[i] ??= { imagen: this.otraImagen(), nombre: '' });
      const { imagen } = suya;
      const suyo = this.dibujoDe(nombre);
      if (!suyo) {
        imagen.setVisible(false);
        continue;
      }
      const { dibujo, escala, alto = 0 } = suyo;
      if (suya.nombre !== dibujo) {
        cambiarPieza(imagen, dibujo);
        suya.nombre = dibujo;
      }
      const [ox, oy] = [Math.sin(angulo) * alto * sx, -Math.cos(angulo) * alto * sy];
      imagen
        .setVisible(true)
        .setPosition(x + ox, y + oy)
        .setRotation(angulo)
        .setScale(sx * escala, sy * escala)
        .setTint(this.silueta ?? (lejos ? SOMBRA : 0xffffff));
    }
    for (let i = piezas.length; i < imagenes.length; i++) imagenes[i]!.imagen.setVisible(false);
  }

  private otraImagen(): Phaser.GameObjects.Image {
    const imagen = this.scene.add.image(0, 0, '__DEFAULT');
    this.figura.add(imagen);
    return imagen;
  }

  /** Qué imagen es cada pieza, a qué tamaño y a qué altura de ella se sujeta. */
  private dibujoDe(nombre: PiezaTitere | Ajena): {
    readonly dibujo: NombrePieza;
    readonly escala: number;
    readonly alto?: number;
  } | null {
    if (nombre === 'util') {
      const { util } = this;
      if (!util) return null;
      const escala = TAMANO_UTIL / DENSIDAD;
      return { dibujo: util, escala, alto: EN_MANO[util].y * TAMANO_UTIL };
    }
    if (nombre === 'nido') return { dibujo: 'nido', escala: 1 / DENSIDAD };
    if (nombre.startsWith('chapa')) {
      const habilidad = this.habilidades[Number(nombre.slice(5))]!;
      return { dibujo: `chapa_${habilidad}`, escala: 0.62 / DENSIDAD };
    }
    return { dibujo: `af_${nombre as PiezaTitere}`, escala: PUNTO };
  }

  private soltar(nombre: NombrePieza, x: number, y: number, [dx, dy]: Punto, tamano: number): void {
    const { scene } = this;
    const suelta = pieza(scene, x, y, nombre).setScale((0.6 * tamano) / DENSIDAD);
    this.add(suelta);
    scene.tweens.add({
      targets: suelta,
      x: x + dx,
      y: y + dy,
      scale: tamano / DENSIDAD,
      alpha: { from: 1, to: 0 },
      duration: 850,
      ease: 'Quad.out',
      onComplete: () => suelta.destroy(),
    });
  }

  // --- Cómo está --------------------------------------------------------------

  /** Pone una cara durante un momento. */
  expresar(cara: Cara, ms = 700): void {
    this.actor.expresar(cara, ms);
  }

  get distraido(): boolean {
    return this.actor.distraido;
  }

  get andando(): boolean {
    return this.actor.andando;
  }

  /** Alguien o algo lo lleva: aunque suba o baje, no está saltando. */
  set llevado(lo: boolean) {
    this.actor.llevado = lo;
  }

  /** Lo deja en silueta. */
  oscurecer(color: number): this {
    this.silueta = color;
    return this;
  }

  /** El maletín se remueve solo: dentro hay algo que no ha visto. */
  removerCaja(): void {
    this.actor.t.inquietud = 1;
  }

  /** Enseña el diapasón asomando del bolsillo. */
  llevarDiapason(lo = true): this {
    this.actor.t.bolsillo = lo;
    return this;
  }

  /** El nido de la Guardiana viaja a su espalda. */
  llevarNido(): void {
    this.actor.t.nido = true;
  }

  /** Se prende en el gorro una chapa por cada cosa que ha aprendido. */
  prender(habilidades: readonly Habilidad[]): this {
    this.habilidades.push(...habilidades);
    this.actor.t.chapas = this.habilidades.length;
    return this;
  }

  private enEscena([x, y]: Punto): { x: number; y: number } {
    return { x: this.x + x * this.scaleX, y: this.y + y * this.scaleY };
  }

  /** Lugar del gorro en la escena. */
  get sitioGorro(): { x: number; y: number } {
    const [x, y] = this.actor.t.coronilla;
    return this.enEscena([x, y - 14]);
  }

  /** Lugar del maletín en la escena, para guardar en él lo que se recoge. */
  get sitioCaja(): { x: number; y: number } {
    return this.enEscena(this.actor.t.centroCaja);
  }

  /** Lugar de la mano libre en la escena. */
  get sitioMano(): { x: number; y: number } {
    return this.enEscena(this.actor.t.mano(1));
  }

  // --- Lo que hace --------------------------------------------------------------

  /** Hace algo por su cuenta. Lo deja a medias en cuanto hay otra cosa que hacer. */
  hacer(ademan: Ademan): Promise<void> {
    return this.actor.empezar(ADEMANES[ademan](this.actor), true);
  }

  /** Deja el ademán que tenga a medias y vuelve a su postura. */
  componer(): void {
    this.actor.dejar();
  }

  mirarA(x: number): void {
    if (Math.abs(x - this.x) < 1) return;
    this.scaleX = Math.abs(this.scaleX) * (x < this.x ? -1 : 1);
    const { blanco } = this;
    if (blanco && Math.abs(blanco.x - x) > blanco.ancho / 2 + 40) this.blanco = null;
  }

  /** Se vuelve hacia algo y se fija en ello. */
  atender({ x, y }: { readonly x: number; readonly y: number }, ancho = 0, alto = 0): void {
    this.mirarA(x);
    this.fijarse(x, y, ancho, alto);
  }

  /** Se fija en algo de la escena: es lo que mira y a donde irá la mano cuando actúe. */
  fijarse(x: number, y: number, ancho = 0, alto = 0): void {
    this.blanco = { x, y, ancho, alto };
    this.actor.fijarse(...this.desdeLasBotas(x, y));
  }

  private desdeLasBotas(x: number, y: number): Punto {
    return [(x - this.x) / this.scaleX, (y - this.y) / this.scaleY];
  }

  /** El punto de lo que mira que le queda más a mano. Si no mira nada, justo delante. */
  private get alcance(): Punto {
    const { blanco } = this;
    if (!blanco) return [40, -66];
    const [x, y] = this.desdeLasBotas(blanco.x, blanco.y);
    const ancho = (blanco.ancho * 0.32) / Math.abs(this.scaleX);
    const alto = (blanco.alto * 0.36) / this.scaleY;
    const cerca = Phaser.Math.Clamp(36, x - ancho, x + ancho);
    return cerca < 4 ? [14, y] : [cerca, Phaser.Math.Clamp(-66, y - alto, y + alto)];
  }

  /** Alarga la mano, con lo que lleve en ella, hacia lo que mira. La promesa se cumple en cuanto llega. */
  actuar(): Promise<void> {
    return this.hasta((seguir) => alargar(this.actor, this.alcance, seguir));
  }

  /** Le da con el mazo a lo que mira. Si tiene la mano ocupada, con lo que lleve. */
  golpear(): Promise<void> {
    if (this.actor.agarre) return this.actuar();
    return this.hasta((seguir) => golpear(this.actor, this.alcance, seguir));
  }

  /** Toca el diapasón. La promesa se cumple cuando suena. */
  sonarDiapason(): Promise<void> {
    return this.hasta((seguir) => tocarDiapason(this.actor, seguir));
  }

  /** Empieza algo y espera a su momento, o a que lo interrumpan. */
  private hasta(acto: (seguir: () => void) => Acto): Promise<void> {
    return new Promise((seguir) => void this.actor.empezar(acto(seguir)).then(seguir));
  }

  /** Cambia lo que lleva en la mano; null la deja libre. */
  empunar(util: Util | null): void {
    const { actor } = this;
    const antes = actor.agarre;
    if (util === (antes && this.util)) return actor.dejar();
    const agarre = util && EN_MANO[util].agarre;
    // Lo último que llevó se recuerda: se le ve hasta que acaba de guardarlo.
    if (util) this.util = util;
    actor.llevar(agarre);
    if (agarre) void actor.empezar(sacar(actor));
    else if (antes) {
      const suyo = antes === 'fuelle' ? null : antes;
      void actor.empezar(guardar(actor, suyo));
    }
  }

  /** Pone la mano para llevar algo que mueve la escena, o la baja. */
  sostener(lo: boolean): void {
    this.util = null;
    this.actor.llevar(lo ? 'palma' : null);
  }

  /**
   * Sopla con el fuelle hacia lo que mira, o hacia un punto. La promesa se cumple cuando sale el aire, y dice de
   * dónde sale y hacia dónde va.
   */
  async soplar(hacia?: { readonly x: number; readonly y: number }): Promise<Soplido> {
    const { actor } = this;
    if (hacia) this.fijarse(hacia.x, hacia.y);
    const { blanco } = this;
    const sitio = blanco ? this.desdeLasBotas(blanco.x, blanco.y) : ([90, -62] as const);
    await this.hasta((seguir) => soplar(actor, sitio, seguir));
    const { x, y, angulo } = actor.t.boquilla;
    const lado = this.scaleX < 0 ? -1 : 1;
    return { ...this.enEscena([x, y]), dx: Math.cos(angulo) * lado, dy: Math.sin(angulo) };
  }

  /** Un soplido le arranca el gorro, que vuelve a caer en su sitio. */
  perderGorro(): void {
    void this.actor.empezar(volarGorro(this.actor));
  }

  /** Da pasos mientras la escena lo mueve. */
  andar(): void {
    this.actor.andar();
  }

  parar(): void {
    this.actor.parar();
  }

  /**
   * Se echa el maletín a la espalda y se agarra a una escala que tiene un travesaño a esa altura. Al cumplirse
   * la promesa ya se le puede subir o bajar: las manos y los pies van solos de travesaño en travesaño.
   */
  async colgarse(
    arriba: boolean,
    travesano: number,
    paso = TRAVESANOS.paso,
    ancho = TRAVESANOS.ancho,
  ): Promise<void> {
    const { actor } = this;
    actor.parar();
    void actor.empezar(colgarse(actor, arriba));
    await actor.cuandoCuelgue(() => ({
      paso: paso / this.scaleY,
      altura: (this.y - travesano) / this.scaleY,
      ancho: ancho / this.scaleY,
    }));
  }

  /** Ya ha llegado: se vuelve y se pasa el maletín a la mano. */
  descolgarse(): Promise<void> {
    const { actor } = this;
    actor.soltarse();
    return actor.empezar(descolgarse(actor));
  }

  /** Algo se lo lleva por los aires. Patalea hasta que `componer` lo deja en el suelo. */
  salirVolando(): void {
    void this.actor.empezar(patalear(this.actor));
  }

  recibirGolpe(): void {
    void this.actor.empezar(encajar(this.actor));
  }

  caer(): void {
    void this.actor.empezar(caerse(this.actor));
  }
}

/** El aire que sale del fuelle: de dónde y hacia dónde. */
export interface Soplido {
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
}
