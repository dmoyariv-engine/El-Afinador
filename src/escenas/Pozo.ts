import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Guardiana } from '../graficos/Guardiana';
import { Polillas } from '../graficos/Polillas';
import { completar, hecho, irA, tiene, toca, viajan } from '../logica/partida';
import {
  FONDO,
  iniciarPozo,
  LAMPARAS,
  moverPozo,
  planPozo,
  polillasEn,
  type AccionPozo,
  type AyudasPozo,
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
/** Lo que se puede usar aquí, abajo a la izquierda. */
const ATAJO = { x: 78, y: 642, paso: 118 };
const GUARDIANA = { x: 400, tamano: 0.4 };

/**
 * El pozo del viento. Puzle: bajar en la cesta sin que las polillas se coman la cuerda. Van siempre a la
 * última lámpara avivada, y solo se puede bajar hasta donde haya luz. El aceite del taller, el farol de la
 * Guardiana o el aire del tubo que se quedó mudo lo hacen de otra manera.
 */
export class Pozo extends Exploracion {
  private pozo: EstadoPozo = iniciarPozo();
  private cesta!: Imagen;
  private cuerda!: Phaser.GameObjects.Rectangle;
  private lamparas!: readonly Imagen[];
  private luces!: readonly Imagen[];
  private nube!: Polillas;
  private sube!: Imagen;
  private baja!: Imagen;
  private guardiana: Guardiana | null = null;
  private luzGuardiana!: Imagen;
  private botonFarol!: Boton;
  private hastaRafaga = 0;
  private zonas!: {
    readonly sube: Phaser.GameObjects.Zone;
    readonly baja: Phaser.GameObjects.Zone;
  };

  constructor() {
    super('Pozo', ['fondo_pozo']);
  }

  /** Mientras no se llegue abajo, las polillas siguen rondando la cuerda. */
  private get resuelto(): boolean {
    return hecho(this.partida, 'cuerda');
  }

  private get ayudas(): AyudasPozo {
    const { partida } = this;
    return {
      brisa: partida.nido === 'tubo',
      // Con su huevo de vuelta se fía más, y baja dos veces.
      farol: viajan(partida).includes('guardiana') ? (hecho(partida, 'consuelo') ? 2 : 1) : 0,
    };
  }

  protected override montar(): void {
    this.aSolas = true;
    this.escala = 0.62;
    this.entrada = CENTRO;
    this.limites = [CENTRO, CENTRO];
    this.guardiana = null;
    this.hastaRafaga = 0;
    const inicial = iniciarPozo(this.ayudas);
    this.pozo = this.resuelto
      ? { ...inicial, cesta: this.por === 'derecha' ? FONDO : 0, encendidas: [1, 0] }
      : inicial;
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
        con: { aceite: () => this.avivar(i, true) },
      });
    });
    const flecha = (y: number, alUsar: () => Promise<void>): Phaser.GameObjects.Zone =>
      this.objeto({ x: FLECHAS.x, y, ancho: 120, alto: 106, desde: null, alUsar });
    this.zonas = {
      sube: flecha(0, () => this.subir()),
      baja: flecha(0, () => this.bajar()),
    };
    const pendiente = (): boolean => toca(this.partida, 'cuerda');
    this.ponerAtajo('aceite', ATAJO.x, ATAJO.y, () => pendiente() && tiene(this.partida, 'aceite'));
    this.botonFarol = this.ponerAtajo(
      'guardiana',
      ATAJO.x + (tiene(this.partida, 'aceite') ? ATAJO.paso : 0),
      ATAJO.y,
      () => pendiente() && this.pozo.farol > 0 && !this.pozo.alumbrado && this.pozo.cesta < FONDO,
      () => this.jugar({ tipo: 'farol' }),
    );
    if (this.ayudas.farol === 0) return;
    this.guardiana = new Guardiana(this, GUARDIANA.x, -30, 'afinada').setScale(GUARDIANA.tamano);
    this.luzGuardiana = resplandor(this, GUARDIANA.x + 60, 0, 300, 0xbfe0e8).setAlpha(0);
  }

  protected override async entrar(): Promise<void> {
    // La cesta se dibuja por delante de quien va dentro.
    this.cesta = pieza(this, CENTRO, nivel(this.pozo.cesta), 'cesta').setScale(
      TAMANO_CESTA / DENSIDAD,
    );
    this.children.moveBelow(this.cuerda, this.afinador);
    this.afinador.llevado = true;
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
    await this.afinador.actuar();
    await this.esperar(50);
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
    this.guardiana?.actualizar(delta);
    if (!this.ayudas.brisa || this.resuelto) return;
    this.hastaRafaga -= delta;
    if (this.hastaRafaga > 0) return;
    this.hastaRafaga = 260;
    this.rafaga();
  }

  /** Por la mitad de arriba baja el aire que ya no pasa por el tubo del nido. */
  private rafaga(): void {
    const x = CENTRO + Phaser.Math.Between(-230, 230);
    const hoja = Phaser.Math.Between(0, 3) === 0;
    const aire = pieza(this, x, 20, hoja ? 'hoja_suelta' : 'racha').setAlpha(0);
    aire.setScale((hoja ? 0.8 : 1) / DENSIDAD);
    this.children.moveBelow(aire, this.cuerda);
    this.tweens.add({
      targets: aire,
      alpha: { from: 0, to: 0.75 },
      duration: 260,
      yoyo: true,
      hold: 420,
    });
    this.tweens.add({
      targets: aire,
      x: x + Phaser.Math.Between(-30, 30),
      y: nivel(1) + 90,
      angle: hoja ? 220 : 0,
      duration: 940,
      ease: 'Sine.in',
      onComplete: () => aire.destroy(),
    });
  }

  protected override siguiente(): { x: number; y: number } | null {
    const conAceite = this.enMano === 'aceite';
    const accion = toca(this.partida, 'cuerda') ? planPozo(this.pozo, conAceite)?.[0] : undefined;
    if (!accion) return null;
    if (accion.tipo === 'bajar') return this.zonas.baja;
    if (accion.tipo === 'farol') return this.botonFarol.sitio;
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

  private async avivar(lampara: number, aceite = false): Promise<void> {
    if (this.resuelto) {
      // Ya no hay a quién engañar.
      this.afinador.mirarA(sitio(lampara).x);
      await this.afinador.actuar();
      sonido.efecto('farol');
      this.destellar(sitio(lampara).x, sitio(lampara).y - LLAMA, 160);
      return;
    }
    await this.jugar({ tipo: 'avivar', lampara, aceite });
  }

  private async subir(): Promise<void> {
    if (this.pozo.cesta === 0) {
      // Lo que falta, por la cuerda.
      const { afinador } = this;
      await afinador.colgarse(true, afinador.y - 20, 30, 5);
      this.tweens.add({ targets: afinador, y: '-=120', duration: 800 });
      await this.viajar('camara', 'dentro', undefined, true);
      return;
    }
    sonido.efecto('valvula');
    await this.mover(nivel(0), 500 + this.pozo.cesta * 350);
    this.pozo = this.resuelto ? { ...this.pozo, cesta: 0 } : iniciarPozo(this.ayudas);
    this.apartar();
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
      await this.afinador.actuar();
      sonido.efecto('aceite');
      if (accion.aceite && !antes.llenas.includes(accion.lampara)) await this.llenar(x, y);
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
    if (accion.tipo === 'farol') {
      if (efecto === 'alumbra') await this.alumbrarPiso();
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
    this.apartar();
    this.tweens.add({ targets: this.cesta, angle: { from: -3, to: 3 }, duration: 240, yoyo: true });
    if (efecto === 'llega') await this.llegar();
  }

  /** Un buen chorro del frasco: esa ya no se apaga. */
  private async llenar(x: number, y: number): Promise<void> {
    const gota = pieza(this, this.afinador.x, this.afinador.y - 60, 'aceite').setScale(
      0.7 / DENSIDAD,
    );
    await this.durante(420, (t) => {
      gota.setPosition(
        this.afinador.x + (x - this.afinador.x) * t,
        this.afinador.y - 60 + (y - 110 - this.afinador.y + 60) * t - 70 * Math.sin(Math.PI * t),
      );
    });
    this.tweens.add({ targets: gota, angle: x < CENTRO ? -115 : 115, duration: 200 });
    await this.esperar(210);
    sonido.efecto('goteo');
    await this.esperar(240);
    this.tweens.add({ targets: gota, alpha: 0, duration: 200, onComplete: () => gota.destroy() });
    this.onda(x, y - LLAMA);
  }

  /** La Guardiana baja con su farol al piso de abajo. Esa luz no les gusta a las polillas. */
  private async alumbrarPiso(): Promise<void> {
    const { guardiana, luzGuardiana } = this;
    if (!guardiana) return;
    const abajo = this.pozo.cesta + 1;
    // Al otro lado de la lámpara de ese piso.
    const x = sitio(abajo).x > CENTRO ? GUARDIANA.x : 2 * CENTRO - GUARDIANA.x;
    const y = nivel(abajo) + 4;
    guardiana.setPosition(x, guardiana.y);
    guardiana.scaleX = GUARDIANA.tamano * (x < CENTRO ? -1 : 1);
    sonido.efecto('aleteo');
    this.tweens.add({ targets: guardiana, y, duration: 800, ease: 'Sine.out' });
    await this.esperar(820);
    luzGuardiana.setPosition((x + CENTRO) / 2, y - 60);
    this.tweens.add({ targets: luzGuardiana, alpha: 0.7, duration: 260 });
    sonido.efecto('farol');
    await this.esperar(300);
  }

  /** Y vuelve a subir. */
  private apartar(): void {
    if (!this.guardiana || this.guardiana.y < 0) return;
    this.tweens.add({ targets: this.luzGuardiana, alpha: 0, duration: 260 });
    this.tweens.add({ targets: this.guardiana, y: -30, duration: 900, ease: 'Sine.in' });
    sonido.efecto('aleteo');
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
    this.apartar();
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
      const hebra = this.add.rectangle(CENTRO, y + i * 7, 14, 3, 0xc9a566).setAngle((i * 67) % 180);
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
    this.empunar(null);
    this.progresar(irA(completar(this.partida, 'cuerda'), 'plaza'));
    sonido.efecto('acierto');
    sacudir(this, 200, 0.003);
    await this.esperar(500);
    await this.contar('descenso', 'Plaza', 400);
  }
}
