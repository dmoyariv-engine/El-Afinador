import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ORDEN_CAMPANAS, SIGNOS, type Signo } from '../datos/aventura';
import { lampara, polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza } from '../graficos/piezas';
import { signoConOrden } from '../graficos/signos';
import { Zancuda } from '../graficos/Zancuda';
import { completar, hayPaso, hecho, toca } from '../logica/partida';
import { tocarEnOrden } from '../logica/secuencia';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const CAMPANA_X: Record<Signo, number> = { sol: 440, luna: 580, gota: 770, estrella: 920 };
const VIGA = 138;
const CLARABOYA = { x: 675, y: 14 };
const NIDO = { x: 333, y: 250 };
const MANIVELA = { x: 1080, y: 356 };
const VENTANUCO = { x: 676, y: 408 };

/**
 * Desván. Puzle: tocar las campanas en un orden de cinco repartido entre el mural del taller y los tejados.
 * Sin vapor están mudas.
 */
export class Desvan extends Exploracion {
  private campanas!: Record<Signo, Imagen>;
  private hoja!: Imagen;
  private luz!: Imagen;
  private manivela!: Imagen;
  private huevo!: Imagen;
  private luces: readonly Imagen[] = [];
  private aciertos = 0;

  constructor() {
    super('Desvan', ['fondo_desvan']);
  }

  protected override montar(): void {
    this.aciertos = 0;
    this.entrada = 210;
    const abierta = hecho(this.partida, 'campanas');
    pieza(this, 0, 0, 'fondo_desvan');
    this.luz = pieza(this, CLARABOYA.x, CLARABOYA.y, 'claraboya_hueco').setAlpha(abierta ? 1 : 0);
    this.hoja = pieza(this, CLARABOYA.x, CLARABOYA.y, 'claraboya').setScale(
      1 / DENSIDAD,
      (abierta ? 0.12 : 1) / DENSIDAD,
    );
    for (const x of [300, 1040]) lampara(this, x, 30, this.partida.carcoma === 'seQueda');
    const campana = (signo: Signo): Imagen =>
      pieza(this, CAMPANA_X[signo], VIGA, `campana_${signo}`);
    this.campanas = {
      sol: campana('sol'),
      luna: campana('luna'),
      gota: campana('gota'),
      estrella: campana('estrella'),
    };
    // Una luz por campana acertada: así se sabe cuántas faltan.
    this.luces = ORDEN_CAMPANAS.map((_, i) =>
      pieza(
        this,
        CLARABOYA.x + (i - (ORDEN_CAMPANAS.length - 1) / 2) * 34,
        VIGA - 8,
        abierta ? 'accion_si' : 'accion_no',
      ),
    );
    pieza(this, VENTANUCO.x, VENTANUCO.y, 'ventanuco');
    this.huevo = pieza(this, NIDO.x - 14, NIDO.y - 26, 'huevo').setVisible(
      !hecho(this.partida, 'huevo'),
    );
    pieza(this, NIDO.x - 14, NIDO.y, 'nido').setScale(0.72 / DENSIDAD);
    this.manivela = pieza(this, MANIVELA.x, abierta ? MANIVELA.y : -60, 'manivela').setVisible(
      !hecho(this.partida, 'manivela') && this.partida.zancuda !== 'acompana',
    );
    polvo(this);

    for (const signo of SIGNOS) {
      this.objeto({
        x: CAMPANA_X[signo],
        y: 240,
        ancho: 136,
        alto: 230,
        desde: CAMPANA_X[signo] - 80,
        alUsar: () => this.tocarCampana(signo),
        con: { oreja: () => this.oirCampana(signo) },
      });
    }
    const zumban = (): boolean => toca(this.partida, 'campanas') && this.partida.vapor === 'organo';
    this.interesa('oreja', CLARABOYA.x, zumban);
    this.objeto({
      x: 121,
      y: 390,
      ancho: 140,
      alto: 240,
      desde: 160,
      alUsar: () => this.bajar(),
      a: hayPaso(this.partida, 'galeria', 'desvan') ? 'galeria' : 'sotano',
    });
    this.objeto({
      ...VENTANUCO,
      ancho: 110,
      alto: 110,
      desde: VENTANUCO.x,
      alUsar: () => this.salirAlTejado(),
      a: 'tejados',
      pasa: true,
    });
    this.objeto({
      x: NIDO.x - 14,
      y: NIDO.y,
      ancho: 120,
      alto: 120,
      desde: 300,
      alUsar: () => this.mirarNido(),
      con: { fuelle: () => this.soplarNido(), zancuda: () => this.estirarse() },
    });
    this.interesa('zancuda', NIDO.x, () => toca(this.partida, 'huevo'));
    this.objeto({
      x: CLARABOYA.x,
      y: CLARABOYA.y + 46,
      ancho: 150,
      alto: 100,
      desde: CLARABOYA.x,
      alUsar: () => this.usarClaraboya(),
      a: 'camara',
    });
    this.objeto({
      x: MANIVELA.x + 10,
      y: MANIVELA.y,
      ancho: 130,
      alto: 150,
      desde: MANIVELA.x - 60,
      alUsar: () => this.cogerManivela(),
    });
  }

  protected override alEntrar(): void {}

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'campanas')) {
      return { x: CAMPANA_X[ORDEN_CAMPANAS[this.aciertos]!], y: 250 };
    }
    return toca(this.partida, 'manivela') ? MANIVELA : null;
  }

  private async bajar(): Promise<void> {
    const abajo = (['galeria', 'sotano'] as const).find((p) => hayPaso(this.partida, p, 'desvan'));
    if (abajo) {
      await this.irsePor('izquierda', abajo);
      return;
    }
    // Se ha llegado por los tejados: por aquí aún no hay escala ni montacargas.
    await this.afinador.actuar();
    sonido.efecto('golpeSeco');
    this.pensar(['cano'], 2200);
    await this.esperar(300);
  }

  private async salirAlTejado(): Promise<void> {
    if (hayPaso(this.partida, 'tejados', 'desvan')) {
      await this.viajar('tejados', 'derecha');
      return;
    }
    await this.afinador.actuar();
    sonido.efecto('golpeSeco');
    this.pensar(['farola'], 2200);
    await this.esperar(300);
  }

  private async tocarCampana(signo: Signo): Promise<void> {
    const campana = this.campanas[signo];
    await this.afinador.golpear();
    if (!this.partida.vapor) {
      // Sin vapor el badajo ni se mueve.
      sonido.efecto('golpeSeco');
      this.tweens.add({ targets: campana, angle: 3, duration: 90, yoyo: true, repeat: 1 });
      this.polvareda(campana.x, VIGA + 170, 0.6);
      await this.esperar(400);
      this.pensar(['cano', 'campana'], 2200);
      return;
    }
    sonido.efecto(signo);
    this.tweens.killTweensOf(campana);
    campana.setAngle(15);
    this.tweens.add({ targets: campana, angle: 0, duration: 1500, ease: 'Elastic.out' });
    this.destellar(campana.x, VIGA + 90, 110);
    await this.esperar(420);
    if (!toca(this.partida, 'campanas')) return;
    const { aciertos, resultado } = tocarEnOrden(ORDEN_CAMPANAS, this.aciertos, signo);
    this.aciertos = aciertos;
    this.luces.forEach((luz, i) => cambiarPieza(luz, i < aciertos ? 'accion_si' : 'accion_no'));
    if (resultado === 'fallo') await this.fallar();
    if (resultado === 'resuelto') await this.abrirClaraboya();
  }

  /**
   * Si el vapor mueve el órgano, el metal zumba por dentro: con la oreja pegada se oye en qué lugares le
   * toca a cada una. Si no, solo se oye el viento.
   */
  private async oirCampana(signo: Signo): Promise<void> {
    void this.afinador.hacer('escucha');
    await this.esperar(420);
    if (this.partida.vapor !== 'organo') {
      sonido.efecto('viento');
      await this.esperar(700);
      await this.afinador.hacer('ni');
      return;
    }
    const campana = this.campanas[signo];
    const lugares = ORDEN_CAMPANAS.flatMap((otro, i) => (otro === signo ? [i + 1] : []));
    this.tweens.add({
      targets: campana,
      angle: { from: -1.2, to: 1.2 },
      duration: 50,
      yoyo: true,
      repeat: 9,
      onComplete: () => campana.setAngle(0),
    });
    for (const [n, lugar] of lugares.entries()) {
      const x = CAMPANA_X[signo] + (n - (lugares.length - 1) / 2) * 104;
      const partes = signoConOrden(this, x, VIGA + 196, signo, lugar).setScale(0);
      sonido.efecto(signo);
      this.tweens.chain({
        targets: partes,
        tweens: [
          { scale: 1.1, duration: 260, ease: 'Back.out' },
          { alpha: 0, delay: 2600, duration: 300, onComplete: () => partes.destroy() },
        ],
      });
      await this.esperar(560);
    }
    await this.esperar(400);
  }

  /** El eco le tira polvo encima, y a empezar. */
  private async fallar(): Promise<void> {
    sonido.efecto('fallo');
    const { x, y } = this.afinador;
    for (let i = 0; i < 3; i++) {
      const nube = pieza(this, x + (i - 1) * 26, VIGA, 'nube').setScale(0.6 / DENSIDAD);
      this.tweens.add({
        targets: nube,
        y: y - 130,
        delay: i * 70,
        duration: 420,
        ease: 'Quad.in',
        onComplete: () => nube.destroy(),
      });
    }
    await this.esperar(480);
    this.afinador.recibirGolpe();
    await this.esperar(400);
  }

  private async abrirClaraboya(): Promise<void> {
    this.progresar(completar(this.partida, 'campanas'));
    await this.esperar(300);
    sonido.efecto('victoria');
    await this.esperar(400);
    sonido.efecto('porton');
    this.tweens.add({
      targets: this.hoja,
      scaleY: 0.12 / DENSIDAD,
      duration: 800,
      ease: 'Bounce.out',
    });
    this.tweens.add({ targets: this.luz, alpha: 1, duration: 800 });
    await this.esperar(800);
    if (this.partida.zancuda !== 'acompana') {
      // Con el golpe se descuelga la manivela.
      this.tweens.add({
        targets: this.manivela,
        y: MANIVELA.y,
        duration: 700,
        ease: 'Bounce.out',
      });
      sonido.efecto('golpeSeco');
    }
    await this.esperar(800);
  }

  private async cogerManivela(): Promise<void> {
    if (!toca(this.partida, 'manivela') || !this.manivela.visible) return;
    await this.afinador.actuar();
    this.manivela.setVisible(false);
    this.progresar(completar(this.partida, 'manivela'));
    await this.recoger('manivela', MANIVELA.x, MANIVELA.y);
  }

  private async mirarNido(): Promise<void> {
    if (hecho(this.partida, 'huevo')) return;
    // Queda demasiado alto para alcanzarlo.
    await this.afinador.actuar();
    sonido.efecto('golpeSeco');
    this.pensar([this.companero('zancuda') ? 'zancuda' : 'fuelle', 'nido'], 2400);
    await this.esperar(400);
  }

  /** Zancuda se estira, coge el huevo con dos patas y se lo baja. */
  private async estirarse(): Promise<void> {
    if (!toca(this.partida, 'huevo')) return this.mirarNido();
    const zancuda = this.mandar('zancuda');
    await this.adelantar(zancuda, NIDO.x + 60);
    const plana = zancuda.scaleY;
    zancuda.mostrar('embestir');
    sonido.gesto('inflarse');
    this.tweens.add({ targets: zancuda, scaleY: plana * 1.7, duration: 520, ease: 'Back.out' });
    await this.esperar(620);
    this.progresar(completar(this.partida, 'huevo'));
    sonido.efecto('polluelo');
    this.tweens.add({ targets: zancuda, scaleY: plana, duration: 520, ease: 'Sine.inOut' });
    this.tweens.add({
      targets: this.huevo,
      x: this.afinador.x + 40,
      y: CAMINO - 90,
      duration: 620,
      ease: 'Sine.inOut',
    });
    await this.esperar(640);
    zancuda.mostrar('afinada');
    this.huevo.setVisible(false);
    await this.recoger('huevo', this.afinador.x + 40, CAMINO - 60);
    this.licenciar('zancuda');
  }

  private async soplarNido(): Promise<void> {
    if (!toca(this.partida, 'huevo')) return;
    await this.soplar();
    this.progresar(completar(this.partida, 'huevo'));
    this.tweens.add({ targets: this.huevo, x: 410, duration: 900 });
    this.tweens.add({ targets: this.huevo, y: CAMINO - 20, duration: 900, ease: 'Sine.in' });
    this.tweens.add({ targets: this.huevo, angle: 380, duration: 900 });
    await this.esperar(920);
    sonido.efecto('polluelo');
    this.huevo.setVisible(false);
    this.empunar(null);
    await this.recoger('huevo', 410, CAMINO - 30);
  }

  private async usarClaraboya(): Promise<void> {
    if (!hayPaso(this.partida, 'desvan', 'camara')) {
      sonido.efecto('golpeSeco');
      await this.afinador.actuar();
      this.pensar(this.dibujosPista(0), 2600);
      await this.esperar(400);
      return;
    }
    // Zancuda se estira hasta el techo con el afinador en la cabeza.
    const zancuda = this.companeros.find((c): c is Zancuda => c instanceof Zancuda)!;
    this.companerosAlPaso = false;
    this.companeros = this.companeros.filter((c) => c !== zancuda);
    this.tweens.add({ targets: zancuda, x: CLARABOYA.x, y: CAMINO, scale: 0.8, duration: 600 });
    const estirar = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => zancuda.actualizar(16),
    });
    await this.esperar(620);
    zancuda.mostrar('chirriar');
    this.tweens.add({ targets: this.afinador, y: 262, duration: 500, ease: 'Back.out' });
    sonido.gesto('inflarse');
    await this.esperar(700);
    this.tweens.add({ targets: zancuda, scaleY: 1.1, duration: 500, ease: 'Sine.inOut' });
    await this.trepar({ sube: [] }, 'camara');
    estirar.remove();
  }
}
