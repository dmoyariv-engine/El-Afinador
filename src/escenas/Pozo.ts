import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { completar, hecho, irA, toca } from '../logica/partida';
import {
  FONDO,
  LAMPARAS,
  moverPozo,
  planPozo,
  POZO_INICIAL,
  polillasEn,
  type AccionPozo,
  type EstadoPozo,
} from '../logica/pozo';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const CENTRO = 640;
const POLEA = 70;
/** Suelo de la cesta en cada nivel. */
const nivel = (n: number): number => 252 + n * 126;
/** Balda en la que está cada lámpara. */
const sitio = (lampara: number): { readonly x: number; readonly y: number } => {
  const { lado, nivel: n } = LAMPARAS[lampara]!;
  return { x: lado === 'izquierda' ? 250 : 1030, y: 222 + n * 130 };
};
/** Altura de la llama sobre la balda. */
const LLAMA = 74;
const TAMANO_CESTA = 0.8;
/** De la base de la cesta al nudo del que cuelga. */
const NUDO = 196 * TAMANO_CESTA;
const FLECHAS = { x: 792, sube: -118, baja: -8 };

/**
 * El pozo del viento. Puzle: bajar en la cesta sin que las polillas se coman la cuerda. Van siempre a la
 * última lámpara avivada, y solo se puede bajar hasta donde haya luz.
 */
export class Pozo extends Exploracion {
  private pozo: EstadoPozo = POZO_INICIAL;
  private cesta!: Imagen;
  private cuerda!: Phaser.GameObjects.Rectangle;
  private lamparas!: readonly Imagen[];
  private luces!: readonly Imagen[];
  private nube!: Polillas;
  private sube!: Imagen;
  private baja!: Imagen;
  private zonas!: { readonly sube: Phaser.GameObjects.Zone; readonly baja: Phaser.GameObjects.Zone };

  constructor() {
    super('Pozo', ['fondo_pozo']);
  }

  /** Mientras no se llegue abajo, las polillas siguen rondando la cuerda. */
  private get resuelto(): boolean {
    return hecho(this.partida, 'cuerda');
  }

  protected override montar(): void {
    this.aSolas = true;
    this.escala = 0.62;
    this.entrada = CENTRO;
    this.limites = [CENTRO, CENTRO];
    this.pozo = this.resuelto
      ? { cesta: this.por === 'derecha' ? FONDO : 0, encendidas: [1, 0] }
      : POZO_INICIAL;
    pieza(this, 0, 0, 'fondo_pozo');
    const lomo = pieza(this, CENTRO, 706, 'lomo_pozo');
    // Lo que tapa el fondo del pozo sube y baja: también respira.
    this.tweens.add({
      targets: lomo,
      scaleY: 1.22 / DENSIDAD,
      y: 700,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.luces = LAMPARAS.map((_, i) => {
      const { x, y } = sitio(i);
      return resplandor(this, x + (CENTRO - x) * 0.4, y - LLAMA, 330);
    });
    this.lamparas = LAMPARAS.map((_, i) => pieza(this, sitio(i).x, sitio(i).y, 'quinque_no'));
    polvo(this);
    this.cuerda = this.add.rectangle(CENTRO, POLEA, 7, 10, 0x9a7a48).setOrigin(0.5, 0);
    this.cuerda.setStrokeStyle(2, 0x1a0f07);
    const cola = sitio(polillasEn(this.pozo));
    this.nube = new Polillas(this, cola.x, cola.y - LLAMA, 13, 74, 0.42);
    // Cuando ya van a otra luz, en el pozo no queda ninguna.
    this.nube.setVisible(!this.partida.polillas);
    this.sube = pieza(this, FLECHAS.x, 0, 'salida').setAngle(-90);
    this.baja = pieza(this, FLECHAS.x, 0, 'salida').setAngle(90);

    LAMPARAS.forEach((_, i) => {
      const { x, y } = sitio(i);
      this.objeto({
        x,
        y: y - 56,
        ancho: 180,
        alto: 150,
        desde: null,
        alUsar: () => this.avivar(i),
      });
    });
    const flecha = (y: number, alUsar: () => Promise<void>): Phaser.GameObjects.Zone =>
      this.objeto({ x: FLECHAS.x, y, ancho: 120, alto: 106, desde: null, alUsar });
    this.zonas = {
      sube: flecha(0, () => this.subir()),
      baja: flecha(0, () => this.bajar()),
    };
  }

  protected override async entrar(): Promise<void> {
    // La cesta se dibuja por delante de quien va dentro.
    this.cesta = pieza(this, CENTRO, nivel(this.pozo.cesta), 'cesta').setScale(
      TAMANO_CESTA / DENSIDAD,
    );
    this.children.moveBelow(this.cuerda, this.afinador);
    this.children.moveAbove(this.nube, this.cesta);
    this.colocar(nivel(this.pozo.cesta));
    this.pintar();
    await this.esperar(300);
  }

  /** La primera vez se ve a quién le gusta la cuerda, y qué le gusta aún más. */
  protected override async alEntrar(): Promise<void> {
    if (!toca(this.partida, 'cuerda') || this.partida.visitadas.includes('plaza')) return;
    const { x, y } = sitio(0);
    cambiarPieza(this.lamparas[0]!, 'quinque_no');
    this.luces[0]!.setAlpha(0);
    this.nube.setPosition(CENTRO, POLEA + 46);
    this.nube.ensanchar(38, 10);
    for (let i = 0; i < 3; i++) {
      sonido.efecto('aleteo');
      this.pelusa(POLEA + 40);
      this.tweens.add({ targets: this.cuerda, x: CENTRO + 3, duration: 40, yoyo: true, repeat: 4 });
      await this.esperar(430);
    }
    this.afinador.mirarA(x);
    this.afinador.actuar();
    await this.esperar(200);
    this.pintar();
    sonido.efecto('farol');
    this.destellar(x, y - LLAMA, 200);
    await this.esperar(250);
    sonido.efecto('aleteo');
    this.nube.ensanchar(74, 500);
    await this.nube.volar(x, y - LLAMA, 800);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.nube.actualizar(delta);
  }

  protected override siguiente(): { x: number; y: number } | null {
    const accion = toca(this.partida, 'cuerda') ? planPozo(this.pozo)?.[0] : undefined;
    if (!accion) return null;
    if (accion.tipo === 'bajar') return this.zonas.baja;
    const { x, y } = sitio(accion.lampara);
    return { x, y: y - 40 };
  }

  /** Pone la cesta, la cuerda y las flechas a una altura. */
  private colocar(y: number): void {
    this.cesta.setY(y);
    this.afinador.setPosition(CENTRO, y - 34);
    this.cuerda.setSize(7, y - NUDO - POLEA);
    for (const [flecha, zona, dy] of [
      [this.sube, this.zonas.sube, FLECHAS.sube],
      [this.baja, this.zonas.baja, FLECHAS.baja],
    ] as const) {
      flecha.setY(y + dy);
      zona.setY(y + dy);
    }
  }

  private pintar(): void {
    this.lamparas.forEach((lampara, i) => {
      const encendida = this.pozo.encendidas.includes(i);
      cambiarPieza(lampara, encendida ? 'quinque_si' : 'quinque_no');
      this.tweens.add({ targets: this.luces[i]!, alpha: encendida ? 0.42 : 0, duration: 260 });
    });
  }

  private async mover(hasta: number, ms: number, ease = 'Sine.inOut'): Promise<void> {
    const desde = this.cesta.y;
    await this.durante(ms, (t) => this.colocar(desde + (hasta - desde) * t), ease);
  }

  private async avivar(lampara: number): Promise<void> {
    if (this.resuelto) {
      // Ya no hay a quién engañar.
      this.afinador.mirarA(sitio(lampara).x);
      this.afinador.actuar();
      sonido.efecto('farol');
      this.destellar(sitio(lampara).x, sitio(lampara).y - LLAMA, 160);
      return;
    }
    await this.jugar({ tipo: 'avivar', lampara });
  }

  private async subir(): Promise<void> {
    if (this.pozo.cesta === 0) {
      await this.trepar(true, 'camara');
      return;
    }
    sonido.efecto('valvula');
    await this.mover(nivel(0), 500 + this.pozo.cesta * 350);
    this.pozo = this.resuelto ? { ...this.pozo, cesta: 0 } : POZO_INICIAL;
    if (this.resuelto) return;
    this.pintar();
    await this.recogerPolillas();
  }

  private async bajar(): Promise<void> {
    if (!this.resuelto) {
      await this.jugar({ tipo: 'bajar' });
      return;
    }
    sonido.efecto('valvula');
    await this.mover(nivel(FONDO), 500 + (FONDO - this.pozo.cesta) * 450);
    await this.viajar('plaza');
  }

  private async jugar(accion: AccionPozo): Promise<void> {
    const antes = this.pozo;
    const { estado, efecto } = moverPozo(antes, accion);
    this.pozo = estado;
    if (accion.tipo === 'avivar') {
      const { x, y } = sitio(accion.lampara);
      this.afinador.mirarA(x);
      this.afinador.actuar();
      sonido.efecto('aceite');
      await this.esperar(260);
      this.destellar(x, y - LLAMA, 180);
      sonido.efecto('farol');
      cambiarPieza(this.lamparas[accion.lampara]!, 'quinque_si');
      if (efecto === 'nada') return;
      await this.esperar(160);
      sonido.efecto('aleteo');
      if (efecto === 'comida') {
        await this.nube.volar(CENTRO, this.cesta.y - NUDO - 24, 520);
        await this.roer();
        return;
      }
      this.pintar();
      await this.nube.volar(x, y - LLAMA, 760);
      return;
    }
    if (efecto === 'oscuro') {
      // Baja un palmo, no ve nada y vuelve a subir.
      const { y } = this.cesta;
      await this.mover(y + 24, 320);
      sonido.efecto('golpeSeco');
      this.pensar(['lampara'], 2000);
      await this.mover(y, 320);
      return;
    }
    sonido.efecto('valvula');
    if (efecto === 'comida') {
      await this.mover(nivel(antes.cesta) + 90, 700);
      sonido.efecto('aleteo');
      await this.nube.volar(CENTRO, this.cesta.y - NUDO - 24, 420);
      await this.roer();
      return;
    }
    await this.mover(nivel(estado.cesta), 1000);
    this.tweens.add({ targets: this.cesta, angle: { from: -3, to: 3 }, duration: 240, yoyo: true });
    if (efecto === 'llega') await this.llegar();
  }

  /** Deshilachan la cuerda. El torno recoge la cesta antes de que se parta, y a empezar. */
  private async roer(): Promise<void> {
    this.nube.ensanchar(36, 200);
    for (let i = 0; i < 4; i++) {
      sonido.efecto('aleteo');
      this.pelusa(this.cesta.y - NUDO - 24);
      this.cuerda.setSize(6 - i, this.cuerda.height);
      this.tweens.add({ targets: this.cesta, angle: i % 2 ? 7 : -7, duration: 170 });
      await this.esperar(240);
    }
    sonido.efecto('fallo');
    sacudir(this, 260, 0.006);
    this.afinador.recibirGolpe();
    this.tweens.add({ targets: this.cesta, angle: 0, duration: 500, ease: 'Elastic.out' });
    await this.mover(nivel(0), 620, 'Back.in');
    sonido.efecto('golpeSeco');
    this.pintar();
    await this.recogerPolillas();
  }

  private async recogerPolillas(): Promise<void> {
    const { x, y } = sitio(polillasEn(this.pozo));
    this.nube.ensanchar(74, 500);
    await this.nube.volar(x, y - LLAMA, 700);
  }

  /** Hebras que se sueltan de la cuerda. */
  private pelusa(y: number): void {
    for (let i = 0; i < 4; i++) {
      const hebra = this.add
        .rectangle(CENTRO, y + i * 7, 14, 3, 0xc9a566)
        .setAngle((i * 67) % 180);
      this.tweens.add({
        targets: hebra,
        x: CENTRO + (i % 2 ? 1 : -1) * (24 + i * 12),
        y: y + 130,
        angle: '+=240',
        alpha: 0,
        duration: 900,
        ease: 'Quad.in',
        onComplete: () => hebra.destroy(),
      });
    }
  }

  /** Al tocar fondo se abre el barrio entero. */
  private async llegar(): Promise<void> {
    this.progresar(irA(completar(this.partida, 'cuerda'), 'plaza'));
    sonido.efecto('acierto');
    sacudir(this, 200, 0.003);
    await this.esperar(500);
    await this.contar('descenso', 'Plaza', 400);
  }
}
