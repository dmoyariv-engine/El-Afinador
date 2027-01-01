import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import {
  alumbrar,
  colocar,
  girarPieza,
  soluciones,
  TORRE,
  torreVacia,
  type DatosTorre,
  type EstadoTorre,
} from '../logica/espejos';
import { completar, hecho, hayPaso, toca, viajan } from '../logica/partida';
import type { Punto } from '../datos/criaturas';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const enX = (i: number): number => 361 + i * 93;
const enY = (j: number): number => 94 + j * 80;
const enTorre = ([x, y]: Punto): { readonly x: number; readonly y: number } => ({
  x: x < 0 ? 262 : x >= TORRE.columnas ? 1018 : enX(x),
  y: y < 0 ? 26 : enY(y),
});
const CAJA = { x: 640, y: 540 };
const hueco = (i: number, cuantas: number): { readonly x: number; readonly y: number } => ({
  x: CAJA.x + (i - (cuantas - 1) / 2) * (cuantas > 3 ? 76 : 98),
  y: CAJA.y - 4,
});
const TRAMPILLA = 170;
const TULIPA = { x: 1094, y: 520 };
/** Moverse menos que esto es un toque. */
const TOQUE = 14;
const LUZ = 0xfff0b0;

/** Con Zancuda hay un espejo más: el que sostiene ella en alto. */
const CON_ZANCUDA: DatosTorre = { ...TORRE, piezas: [...TORRE.piezas, 'espejo'] };

/**
 * La torre de señales. Puzle: por el tejado entra un rayo, y con un espejo y dos prismas hay que llevarlo a
 * la vez a las tres ventanas. Las piezas se arrastran a los soportes y giran con un toque. Zancuda sostiene
 * otro espejo, y la Guardiana puede alumbrar una ventana con su farol.
 */
export class Torre extends Exploracion {
  private torre: EstadoTorre = torreVacia();
  private piezas: readonly Imagen[] = [];
  private zonas: readonly Phaser.GameObjects.Zone[] = [];
  private ventanas!: readonly Imagen[];
  private rayos!: Phaser.GameObjects.Graphics;
  private polvo!: readonly Imagen[];
  private marca!: Imagen;
  private tulipa!: Imagen;
  private guardiana: number | null = null;
  private latido = 0;
  private cogida: { i: number; x: number; y: number; movida: boolean } | null = null;
  private meta: EstadoTorre | null = null;
  /** Arriba hay una ventana. */
  protected override readonly sitioMapa = { x: 1222, y: 172 };

  constructor() {
    super('Torre', ['fondo_torre']);
  }

  private get apagada(): boolean {
    return toca(this.partida, 'senal');
  }

  private get datos(): DatosTorre {
    return this.apagada && viajan(this.partida).includes('zancuda') ? CON_ZANCUDA : TORRE;
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 250;
    this.escala = 1.02;
    this.guardiana = null;
    this.cogida = null;
    this.latido = 0;
    // Una vez dada la señal, los espejos se quedan como estaban.
    this.torre = hecho(partida, 'senal') ? this.resuelta() : torreVacia(this.datos);
    pieza(this, 0, 0, 'fondo_torre');
    for (const en of TORRE.muros) pieza(this, enTorre(en).x, enTorre(en).y, 'muro_torre');
    for (const en of TORRE.soportes) pieza(this, enTorre(en).x, enTorre(en).y, 'soporte_torre');
    this.rayos = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    for (const { en, giro } of TORRE.fijos) {
      pieza(this, enTorre(en).x, enTorre(en).y, 'espejo_fijo').setFlipX(giro === 'baja');
    }
    this.ventanas = TORRE.ventanas.map((en) =>
      pieza(this, enTorre(en).x, enTorre(en).y, 'ventana_torre_no').setScale(0.78 / DENSIDAD),
    );
    this.polvo = TORRE.ventanas.map((en) =>
      resplandor(this, enTorre(en).x, enTorre(en).y, 90, LUZ).setAlpha(0),
    );
    pieza(this, CAJA.x, CAJA.y, 'caja_espejos').setScale(1.06 / DENSIDAD);
    this.marca = resplandor(this, 0, 0, 58, LUZ).setVisible(false);
    this.piezas = this.datos.piezas.map((que) =>
      pieza(this, 0, 0, que === 'espejo' ? 'espejo_torre' : 'prisma_torre'),
    );
    this.tulipa = pieza(this, TULIPA.x, TULIPA.y, 'tulipa').setVisible(toca(partida, 'tulipa'));

    this.objeto({
      x: TRAMPILLA,
      y: 540,
      ancho: 170,
      alto: 130,
      desde: 240,
      alUsar: () => this.trepar({ hueco: TRAMPILLA, pie: 568, borde: 577 }, 'fundicion', 1150),
      a: 'fundicion',
      pasa: true,
    });
    this.objeto({
      x: 1206,
      y: 400,
      ancho: 130,
      alto: 240,
      desde: 1180,
      alUsar: () => this.salirAlBastion(),
      a: 'bastion',
      pasa: hayPaso(partida, 'torre', 'bastion'),
    });
    TORRE.ventanas.forEach((en, i) => {
      this.objeto({
        x: enTorre(en).x,
        y: enTorre(en).y,
        ancho: 84,
        alto: 80,
        desde: null,
        alUsar: () => this.mirarVentana(i),
        con: { guardiana: () => this.posarGuardiana(i) },
      });
    });
    this.objeto({
      x: 1060,
      y: 440,
      ancho: 130,
      alto: 190,
      desde: 990,
      alUsar: () => this.mirarCatalejo(),
    });
    if (this.apagada) this.zonas = this.piezas.map((_, i) => this.arrastrable(i));
    else this.zonas = [];
    this.interesa('guardiana', 300, () => this.apagada && this.guardiana === null);
    this.interesa('zancuda', 640, () => this.apagada && !this.torre[3]);
    this.colocarTodas(0);
    this.pintar(true);
  }

  protected override alEntrar(): void {
    if (!this.apagada) return;
    const { x, y } = hueco(0, this.piezas.length);
    this.sugerir({ x, y });
  }

  private resuelta(): EstadoTorre {
    return (this.meta ??= soluciones()[0]!);
  }

  /** Las piezas se cogen con el dedo; con un toque, giran. */
  private arrastrable(i: number): Phaser.GameObjects.Zone {
    const zona = zonaTactil(this, 0, 0, 82, 82).setDepth(0.6);
    zona.on(Phaser.Input.Events.POINTER_DOWN, (dedo: Phaser.Input.Pointer) => {
      if (this.cogida || !this.atender()) return;
      this.cogida = { i, x: dedo.worldX, y: dedo.worldY, movida: false };
    });
    return zona;
  }

  override create(): void {
    super.create();
    const { input } = this;
    input.on(Phaser.Input.Events.POINTER_MOVE, (dedo: Phaser.Input.Pointer) => {
      const { cogida } = this;
      if (!cogida) return;
      if (!cogida.movida) {
        if (Math.hypot(dedo.worldX - cogida.x, dedo.worldY - cogida.y) < TOQUE) return;
        cogida.movida = true;
        this.children.bringToTop(this.piezas[cogida.i]!);
        sonido.efecto('toque');
      }
      this.tweens.killTweensOf(this.piezas[cogida.i]!);
      this.piezas[cogida.i]!.setPosition(dedo.worldX, dedo.worldY - 30).setScale(1.15 / DENSIDAD);
      const soporte = this.bajo(dedo.worldX, dedo.worldY - 30, cogida.i);
      this.marca.setVisible(soporte !== null);
      if (soporte !== null) {
        const { x, y } = enTorre(TORRE.soportes[soporte]!);
        this.marca.setPosition(x, y);
      }
    });
    const soltar = (dedo: Phaser.Input.Pointer): void => {
      const { cogida } = this;
      if (!cogida) return;
      this.marca.setVisible(false);
      // Se olvida al acabar este toque, para que el suelo no se lo tome como un paseo.
      this.time.delayedCall(1, () => (this.cogida = null));
      void this.actuar(() => this.soltarPieza(cogida.i, cogida.movida, dedo));
    };
    input.on(Phaser.Input.Events.POINTER_UP, soltar);
    input.on(Phaser.Input.Events.POINTER_UP_OUTSIDE, soltar);
  }

  protected override atender(): boolean {
    return this.cogida === null && super.atender();
  }

  /** Soporte libre más cercano, si está a tiro. */
  private bajo(x: number, y: number, i: number): number | null {
    let mejor: number | null = null;
    let cerca = 62;
    TORRE.soportes.forEach((en, soporte) => {
      if (this.torre.some((p, n) => n !== i && p?.soporte === soporte)) return;
      const lejos = Math.hypot(enTorre(en).x - x, enTorre(en).y - y);
      if (lejos < cerca) [mejor, cerca] = [soporte, lejos];
    });
    return mejor;
  }

  private async soltarPieza(i: number, movida: boolean, dedo: Phaser.Input.Pointer): Promise<void> {
    if (movida) {
      const soporte = this.bajo(dedo.worldX, dedo.worldY - 30, i);
      this.torre = colocar(this.torre, i, soporte);
      sonido.efecto(soporte === null ? 'toque' : 'golpeSeco');
    } else if (this.torre[i]) {
      this.torre = girarPieza(this.torre, i);
      sonido.efecto('valvula');
    } else {
      // En la caja, un toque la pone en el primer soporte libre: también se puede jugar sin arrastrar.
      const libre = TORRE.soportes.findIndex(
        (_, soporte) => !this.torre.some((p) => p?.soporte === soporte),
      );
      this.torre = colocar(this.torre, i, libre);
      sonido.efecto('golpeSeco');
    }
    this.colocarTodas(150);
    await this.esperar(170);
    this.pintar();
    if (this.completa()) await this.darSenal();
  }

  private colocarTodas(ms: number): void {
    this.piezas.forEach((imagen, i) => {
      const puesta = this.torre[i];
      const { x, y } = puesta
        ? enTorre(TORRE.soportes[puesta.soporte]!)
        : hueco(i, this.piezas.length);
      imagen.setFlipX(puesta?.giro === 'baja');
      this.tweens.add({
        targets: imagen,
        x,
        y,
        scale: (puesta ? 1 : 0.92) / DENSIDAD,
        duration: ms,
        ease: 'Quad.out',
      });
      this.zonas[i]?.setPosition(x, y);
    });
  }

  private get encendidas(): ReadonlySet<number> {
    const { ventanas } = alumbrar(this.torre, this.datos);
    return new Set([...ventanas, ...(this.guardiana === null ? [] : [this.guardiana])]);
  }

  private completa(): boolean {
    return this.apagada && this.encendidas.size === TORRE.ventanas.length;
  }

  private pintar(callado = false): void {
    const { encendidas } = this;
    this.ventanas.forEach((ventana, i) => {
      const luce = encendidas.has(i);
      const lucia = this.polvo[i]!.alpha > 0;
      cambiarPieza(ventana, luce ? 'ventana_torre_si' : 'ventana_torre_no');
      this.polvo[i]!.setAlpha(luce ? 0.7 : 0);
      if (luce && !lucia && !callado) sonido.efecto('farol');
    });
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.latido += delta / 1000;
    const { rayos } = this;
    const brillo = 0.75 + 0.18 * Math.sin(this.latido * 3.1);
    rayos.clear();
    for (const { de, a } of alumbrar(this.torre, this.datos).tramos) {
      const desde = enTorre(de);
      const hasta = enTorre(a);
      for (const [ancho, alfa] of [
        [26, 0.12],
        [13, 0.26],
        [5, 0.95],
      ] as const) {
        rayos.lineStyle(ancho, LUZ, alfa * brillo).lineBetween(desde.x, desde.y, hasta.x, hasta.y);
      }
    }
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = super.dibujosPista(veces);
    return this.apagada && veces >= 2 ? ['espejo', 'torre'] : generales;
  }

  /** La primera pieza que no está donde debería. */
  protected override siguiente(): { x: number; y: number } | null {
    if (!this.apagada) {
      return toca(this.partida, 'tulipa') ? TULIPA : null;
    }
    const meta = this.resuelta();
    const encaja = (i: number): boolean =>
      meta.some(
        (p, n) =>
          p &&
          p.soporte === this.torre[i]?.soporte &&
          TORRE.piezas[n] === this.datos.piezas[i] &&
          p.giro === this.torre[i]?.giro,
      );
    // Primero, lo que está puesto donde no debe.
    const mal = this.torre.findIndex((p, i) => p && !encaja(i));
    if (mal >= 0) return this.piezas[mal]!;
    const falta = meta.find((p) => p && !this.torre.some((q) => q?.soporte === p.soporte));
    if (!falta) return null;
    // Alterna entre la pieza y el soporte en el que va.
    const cual = this.torre.findIndex(
      (p, i) => !p && this.datos.piezas[i] === TORRE.piezas[meta.indexOf(falta)],
    );
    this.senalaSoporte = !this.senalaSoporte;
    return this.senalaSoporte ? this.piezas[cual]! : enTorre(TORRE.soportes[falta.soporte]!);
  }

  private senalaSoporte = false;

  /** La torre entera se enciende y contesta el bastión. */
  private async darSenal(): Promise<void> {
    for (const zona of this.zonas) zona.destroy();
    this.zonas = [];
    sonido.efecto('acierto');
    for (const i of this.ventanas.keys()) {
      const { x, y } = this.ventanas[i]!;
      this.destellar(x, y, 240, 1200, LUZ);
      await this.esperar(160);
    }
    sonido.efecto('fanfarria');
    this.destellar(640, 250, 620, 1500, LUZ);
    this.cameras.main.flash(500, 255, 240, 190, false);
    await this.esperar(900);
    this.progresar(completar(this.partida, 'senal'));
    // Desde el bastión llega un grito: Trompetón ha visto la luz.
    sonido.efecto('trompetazo');
    this.cameras.main.shake(260, 0.005);
    this.afinador.mirarA(1280);
    await this.afinador.hacer('susto');
    if (this.guardiana !== null) this.licenciar('guardiana');
    this.tulipa.setVisible(toca(this.partida, 'tulipa')).setY(TULIPA.y - 200);
    this.tweens.add({ targets: this.tulipa, y: TULIPA.y, duration: 500, ease: 'Bounce.out' });
    this.time.delayedCall(300, () => sonido.efecto('toque'));
    await this.esperar(520);
  }

  private async salirAlBastion(): Promise<void> {
    if (hayPaso(this.partida, 'torre', 'bastion')) {
      await this.salir('derecha', 'bastion');
      return;
    }
    // A oscuras no se ve la escalera.
    sonido.efecto('fallo');
    this.pensar(['espejo', 'torre'], 2200);
    await this.afinador.hacer('ni');
  }

  private async mirarVentana(i: number): Promise<void> {
    if (this.guardiana === i) {
      this.licenciar('guardiana');
      this.guardiana = null;
      this.pintar();
      await this.esperar(200);
      return;
    }
    sonido.efecto('toque');
    await this.afinador.hacer('mirar');
  }

  private async posarGuardiana(i: number): Promise<void> {
    if (!this.apagada) {
      await this.afinador.hacer('ni');
      return;
    }
    const buho = this.mandar('guardiana');
    const { x, y } = enTorre(TORRE.ventanas[i]!);
    sonido.efecto('aleteo');
    await this.adelantar(buho, x + (x < 640 ? -56 : 56), y + 46, 700);
    buho.scaleX = Math.abs(buho.scaleX) * (x < 640 ? -1 : 1);
    this.guardiana = i;
    this.pintar();
    await this.esperar(250);
    if (this.completa()) await this.darSenal();
  }

  private async mirarCatalejo(): Promise<void> {
    if (toca(this.partida, 'tulipa')) {
      this.tulipa.setVisible(false);
      await this.recoger('tulipa', TULIPA.x, TULIPA.y);
      this.progresar(completar(this.partida, 'tulipa'));
      if (viajan(this.partida).includes('polillas')) this.pensar(['tulipa', 'polillas'], 2400);
      return;
    }
    this.pensar(['trompeton'], 2200);
    await this.afinador.hacer('mirar');
  }
}
