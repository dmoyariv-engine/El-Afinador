import type * as Phaser from 'phaser';
import { APUNTE } from '../datos/textos';
import { sonido } from '../audio/sonido';
import { ORDEN_TUBOS, type Tubo } from '../datos/aventura';
import { sacudir } from '../graficos/efectos';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { completar, hecho, toca } from '../logica/partida';
import { tocarEnOrden } from '../logica/secuencia';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const BASE = 474;
const PAJARO = { x: 560, y: 506 };
const PORTON = { x: 1110, y: 500 };
const VENTANA = { x: 372, y: 176 };
const TUBOS: Record<Tubo, { readonly x: number; readonly alto: number }> = {
  corto: { x: 704, alto: 112 },
  largo: { x: 798, alto: 250 },
  mediano: { x: 892, alto: 178 },
};
/** El fieltro asoma por la boca del tubo largo. */
const FIELTRO = { x: TUBOS.largo.x - 4, y: BASE - 74 };
const TIRONES = 3;
const ROJO = 0xd8452e;

/**
 * La boca del órgano. Puzle: repetir en los tubos el orden que señala el pájaro. El largo está mudo: hay
 * que sacarle a tirones el fieltro rojo que alguien le ha metido dentro.
 */
export class Llegada extends Exploracion {
  private tubos!: Record<Tubo, Imagen>;
  private tela!: Imagen;
  private cabeza!: Imagen;
  private pajaro!: Phaser.GameObjects.Container;
  private hoja!: Imagen;
  private vecina!: Imagen;
  private postigos!: readonly [Imagen, Imagen];
  private fieltro!: Imagen;
  private tirones = 0;
  private aciertos = 0;

  constructor() {
    super('Llegada', ['fondo_llegada']);
  }

  protected override montar(): void {
    this.aciertos = 0;
    this.tirones = 0;
    pieza(this, 0, 0, 'fondo_llegada');
    this.montarVentana();
    this.montarPorton();

    const tubo = (nombre: Tubo): Imagen => pieza(this, TUBOS[nombre].x, BASE, `tubo_${nombre}`);
    this.tubos = { corto: tubo('corto'), mediano: tubo('mediano'), largo: tubo('largo') };
    this.fieltro = pieza(this, FIELTRO.x, FIELTRO.y, 'jiron')
      .setAngle(80)
      .setVisible(!hecho(this.partida, 'fieltro'));
    this.cabeza = pieza(this, 26, -76, 'pajaro_cabeza');
    this.pajaro = this.add.container(PAJARO.x, PAJARO.y, [
      pieza(this, 0, 0, 'pajaro'),
      this.cabeza,
    ]);
    this.tela = pieza(this, PAJARO.x, PAJARO.y, 'tela');
    const destapado = hecho(this.partida, 'tela');
    this.tela.setVisible(!destapado);
    this.pajaro.setVisible(destapado);
    // Algo se mueve debajo de la tela.
    this.tweens.add({
      targets: this.tela,
      scaleY: 1.06 / DENSIDAD,
      angle: { from: -2, to: 2 },
      duration: 150,
      yoyo: true,
      repeat: 3,
      loop: -1,
      loopDelay: 1500,
    });

    for (const x of [500, 700, 930]) lampara(this, x, -20, this.partida.carcoma === 'seQueda');
    polvo(this);

    this.objeto({
      ...VENTANA,
      ancho: 110,
      alto: 130,
      desde: 372,
      alUsar: () => this.asomarVecina(),
    });
    this.objeto({
      x: PAJARO.x,
      y: PAJARO.y - 56,
      ancho: 130,
      alto: 140,
      desde: 420,
      alUsar: () => (hecho(this.partida, 'tela') ? this.cantar() : this.destapar()),
    });
    for (const nombre of ['corto', 'mediano', 'largo'] as const) {
      const { x, alto } = TUBOS[nombre];
      this.objeto({
        x,
        y: BASE - alto / 2,
        ancho: 88,
        alto: alto + 20,
        desde: x - 90,
        alUsar: () => this.tocar(nombre),
      });
    }
    this.objeto({
      x: PORTON.x,
      y: PORTON.y - 120,
      ancho: 180,
      alto: 260,
      desde: PORTON.x,
      alUsar: () => this.cruzar(),
      a: 'calle',
    });
  }

  protected override async alEntrar(): Promise<void> {
    if (hecho(this.partida, 'tela')) return;
    await this.asomarVecina();
    this.sugerir({ x: PAJARO.x, y: PAJARO.y - 70 });
  }

  private get hayAlegria(): boolean {
    return this.partida.carcoma === 'seQueda' || this.partida.vapor === 'casas';
  }

  private montarVentana(): void {
    const { x, y } = VENTANA;
    this.vecina = pieza(this, x, y, 'vecina').setVisible(false);
    // Con la fragua encendida o con vapor en casa, la ventana se queda abierta.
    const conLuz = this.hayAlegria;
    if (conLuz) {
      this.add.rectangle(x, y, 72, 84, 0xd9a04a);
      resplandor(this, x, y, 150).setAlpha(0.4);
    }
    this.postigos = [pieza(this, x - 38, y, 'postigo'), pieza(this, x + 38, y, 'postigo')];
    this.girarPostigos(conLuz ? -0.5 : 1);
  }

  private montarPorton(): void {
    const abierto = hecho(this.partida, 'tubos');
    this.hoja = pieza(this, PORTON.x, PORTON.y, 'hoja').setVisible(!abierto);
  }

  private girarPostigos(apertura: number): void {
    this.postigos[0].scaleX = apertura / DENSIDAD;
    this.postigos[1].scaleX = -apertura / DENSIDAD;
  }

  /** Abre, se tapa los oídos y cierra de golpe: así se entiende que el órgano suena mal. */
  private async asomarVecina(): Promise<void> {
    if (this.hayAlegria) {
      sonido.efecto('mural');
      return;
    }
    this.vecina.setVisible(true);
    await this.moverPostigos(1, -0.5, 260);
    this.tweens.add({
      targets: this.vecina,
      x: { from: VENTANA.x - 3, to: VENTANA.x + 3 },
      duration: 60,
      yoyo: true,
      repeat: 6,
    });
    sonido.gesto('chirriar');
    await this.esperar(900);
    await this.moverPostigos(-0.5, 1, 110);
    sonido.efecto('golpeSeco');
    sacudir(this, 90, 0.002);
    this.vecina.setVisible(false);
  }

  private moverPostigos(desde: number, hasta: number, ms: number): Promise<void> {
    return this.durante(ms, (t) => this.girarPostigos(desde + (hasta - desde) * t));
  }

  private async destapar(): Promise<void> {
    await this.afinador.actuar();
    sonido.efecto('tela');
    this.pajaro.setVisible(true);
    this.tweens.killTweensOf(this.tela);
    this.tweens.add({
      targets: this.tela,
      x: PAJARO.x - 260,
      y: PAJARO.y - 330,
      angle: -140,
      alpha: 0,
      duration: 800,
      ease: 'Quad.out',
    });
    await this.esperar(700);
    this.progresar(completar(this.partida, 'tela'));
    this.rotulos.apuntar(APUNTE.tela);
    await this.cantar();
  }

  /** El pájaro mira cada tubo y el tubo responde. */
  private async cantar(): Promise<void> {
    this.aciertos = 0;
    for (const nombre of ORDEN_TUBOS) {
      this.tweens.add({ targets: this.cabeza, angle: { from: -24, to: 10 }, duration: 170 });
      this.tweens.add({ targets: this.pajaro, y: PAJARO.y - 12, duration: 120, yoyo: true });
      this.sonar(nombre);
      await this.esperar(720);
    }
    this.tweens.add({ targets: this.cabeza, angle: 0, duration: 200 });
  }

  private sonar(nombre: Tubo): void {
    const { x, alto } = TUBOS[nombre];
    if (this.mudo(nombre)) {
      // Con el fieltro dentro solo se oye un golpe sordo.
      sonido.efecto('golpeSeco');
      this.tweens.add({ targets: this.fieltro, angle: 92, duration: 70, yoyo: true, repeat: 2 });
      return;
    }
    sonido.efecto(nombre);
    this.tweens.add({
      targets: this.tubos[nombre],
      angle: { from: -2.5, to: 2.5 },
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.tubos[nombre].setAngle(0),
    });
    this.destellar(x, BASE - alto * 0.5, alto * 0.8, 620);
    this.bocanada(x, BASE - alto - 10, 70, 1.4);
  }

  private mudo(nombre: Tubo): boolean {
    return nombre === 'largo' && !hecho(this.partida, 'fieltro');
  }

  private async tocar(nombre: Tubo): Promise<void> {
    if (nombre === 'largo' && toca(this.partida, 'fieltro')) {
      await this.tirarDelFieltro();
      return;
    }
    await this.afinador.golpear();
    this.sonar(nombre);
    await this.esperar(320);
    if (!toca(this.partida, 'tubos')) return;
    const { aciertos, resultado } = tocarEnOrden(ORDEN_TUBOS, this.aciertos, nombre);
    this.aciertos = aciertos;
    if (resultado === 'fallo') await this.negar();
    if (resultado === 'resuelto') await this.abrirPorton();
  }

  /** Cada tirón saca un poco más; con el último cae de espaldas, y ve que es la tela de su bufanda. */
  private async tirarDelFieltro(): Promise<void> {
    this.tirones++;
    await this.afinador.actuar();
    sonido.efecto('tela');
    if (this.tirones < TIRONES) {
      this.tweens.add({
        targets: this.fieltro,
        x: FIELTRO.x - 16 * this.tirones,
        y: FIELTRO.y + 9 * this.tirones,
        scaleX: (1 + 0.45 * this.tirones) / DENSIDAD,
        duration: 260,
        ease: 'Back.out',
      });
      await this.esperar(420);
      return;
    }
    const { x, y } = this.afinador;
    this.tweens.add({
      targets: this.fieltro,
      x: x + 62,
      y: y - 86,
      angle: 10,
      scaleX: 1 / DENSIDAD,
      duration: 300,
      ease: 'Quad.out',
    });
    this.afinador.caer();
    this.children.bringToTop(this.fieltro);
    await this.esperar(420);
    sonido.efecto('largo');
    this.bocanada(TUBOS.largo.x, BASE - TUBOS.largo.alto - 10, 130, 2.2);
    await this.esperar(900);
    for (const lugar of [this.fieltro, { x: x - 12, y: y - 96 }]) {
      this.destellar(lugar.x, lugar.y, 70, 900, ROJO);
      sonido.efecto('escuchar');
      await this.esperar(600);
    }
    this.progresar(completar(this.partida, 'fieltro'));
    this.tweens.add({
      targets: this.fieltro,
      ...this.afinador.sitioCaja,
      scale: 0.6 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
      onComplete: () => this.fieltro.setVisible(false),
    });
    await this.esperar(700);
    await this.cantar();
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'tela')) return { x: PAJARO.x, y: PAJARO.y - 70 };
    const nombre = toca(this.partida, 'fieltro') ? 'largo' : ORDEN_TUBOS[this.aciertos]!;
    if (!toca(this.partida, 'fieltro') && !toca(this.partida, 'tubos')) return null;
    return { x: TUBOS[nombre].x, y: BASE - TUBOS[nombre].alto / 2 };
  }

  private async negar(): Promise<void> {
    await this.esperar(200);
    sonido.efecto('fallo');
    this.tweens.add({
      targets: this.cabeza,
      scaleX: { from: 1 / DENSIDAD, to: -1 / DENSIDAD },
      duration: 130,
      yoyo: true,
      repeat: 2,
    });
    await this.esperar(1000);
    await this.cantar();
  }

  private async abrirPorton(): Promise<void> {
    this.progresar(completar(this.partida, 'tubos'));
    await this.esperar(300);
    sonido.efecto('victoria');
    await this.esperar(500);
    sonido.efecto('porton');
    sacudir(this, 900, 0.003);
    // Sube sin salirse del marco: se ve cada vez menos por arriba.
    const { width, height } = this.hoja;
    await this.durante(
      1000,
      (t) => this.hoja.setY(PORTON.y - 250 * t).setCrop(0, height * t, width, height),
      'Quad.in',
    );
    this.hoja.setVisible(false);
  }

  private async cruzar(): Promise<void> {
    if (hecho(this.partida, 'tubos')) {
      await this.salir('derecha', 'calle');
      return;
    }
    sonido.efecto('golpeSeco');
    await this.afinador.actuar();
    this.tweens.add({
      targets: this.hoja,
      x: { from: PORTON.x - 3, to: PORTON.x + 3 },
      duration: 50,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.hoja.setX(PORTON.x),
    });
    await this.esperar(350);
  }
}
