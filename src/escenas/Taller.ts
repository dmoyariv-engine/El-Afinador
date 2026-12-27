import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { ORDEN_CAMPANAS, SIGNOS_EN_MURAL } from '../datos/aventura';
import { Criatura } from '../graficos/Criatura';
import { elegir } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { DENSIDAD, pieza } from '../graficos/piezas';
import { signoConOrden } from '../graficos/signos';
import {
  abrirCajon,
  CAJON_ACEITERA,
  CAJON_DIAPASON,
  montarTaller,
  type Taller as Decorado,
} from '../graficos/taller';
import { completar, decidir, hecho, toca, tocaDecidir } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

const FRAGUA = { x: 836, tamano: 0.75, boca: 1010 };
/** Hasta aquí se puede caminar mientras Carcoma tapa el paso. */
const PASO_CORTADO = 500;
const MARCAS = { x: 432, y: 492 };
const TELA_MURAL = { x: 782, y: 112 };
/** Notas pintadas en lo alto del mural: cada una es una campana del desván. */
const NOTAS_X = [545, 621];

/** El taller de la Maestra: las marcas de cuando el afinador era un niño, el combate 1 y la primera decisión. */
export class Taller extends Exploracion {
  private decorado!: Decorado;
  private carcoma!: Criatura;
  private zonaCarcoma: Phaser.GameObjects.Zone | null = null;
  private telaMural!: Phaser.GameObjects.Image;
  private ronquido = 0;

  constructor() {
    super('Taller', ['fondo_taller']);
  }

  protected override montar(): void {
    this.ronquido = 0;
    this.zonaCarcoma = null;
    this.decorado = montarTaller(this, this.partida);
    pieza(this, MARCAS.x, MARCAS.y, 'marcas');
    this.telaMural = pieza(this, TELA_MURAL.x, TELA_MURAL.y, 'mural_tela');
    const { carcoma } = this.partida;
    if (this.partida.carcoma === null) this.limites = [130, PASO_CORTADO];

    if (carcoma !== 'acompana') {
      const quieta = toca(this.partida, 'cajon')
        ? 'dormida'
        : toca(this.partida, 'carcoma')
          ? 'oculto'
          : 'afinada';
      this.carcoma = new Criatura(this, SITIO_RIVAL, SUELO, quieta);
    }
    if (carcoma === 'seQueda') {
      this.carcoma.setPosition(FRAGUA.x, SUELO).setScale(-FRAGUA.tamano, FRAGUA.tamano);
      if (hecho(this.partida, 'remiendo')) this.carcoma.remendar();
      this.soplarSiempre();
    }

    this.decorado.cajones.forEach((cajon, i) => {
      this.objeto({
        x: cajon.x,
        y: 343 + i * 60,
        ancho: 150,
        alto: 60,
        desde: 450,
        alUsar: () => this.usarCajon(cajon, i),
      });
    });
    if (toca(this.partida, 'cajon')) this.temblar(this.decorado.cajones[CAJON_DIAPASON]!);
    this.objeto({
      x: 690,
      y: 200,
      ancho: 440,
      alto: 190,
      desde: 480,
      alUsar: () => this.mirarMural(),
    });
    this.objeto({
      x: MARCAS.x,
      y: 420,
      ancho: 96,
      alto: 150,
      desde: MARCAS.x - 70,
      alUsar: () => this.recordar(),
    });
    if (carcoma !== 'acompana') this.situarZonaCarcoma();
    this.arco('izquierda', 'calle');
    if (carcoma) this.arco('derecha', 'galeria');
    if (carcoma === 'seQueda') this.abrirFragua();
  }

  protected override async alEntrar(): Promise<void> {
    if (tocaDecidir(this.partida, 'carcoma')) await this.decidirCarcoma();
    if (toca(this.partida, 'carcoma')) this.mano.señalar({ x: SITIO_RIVAL, y: SUELO - 110 });
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.partida.carcoma !== 'acompana') this.carcoma.actualizar(delta);
    if (!toca(this.partida, 'cajon')) return;
    this.ronquido += delta;
    if (this.ronquido > 3900) {
      this.ronquido = 0;
      sonido.efecto('ronquido');
    }
  }

  private situarZonaCarcoma(): void {
    this.zonaCarcoma?.destroy();
    this.zonaCarcoma = this.objeto({
      x: this.carcoma.x,
      y: SUELO - 100,
      ancho: 220,
      alto: 220,
      desde: this.carcoma.x - 230,
      alUsar: () => this.tocarCarcoma(),
      con: { retal: () => this.coserRemiendo() },
    });
  }

  /** Con la fragua encendida se puede llevar un ascua a otra parte. */
  private abrirFragua(): void {
    this.objeto({
      x: FRAGUA.boca,
      y: 440,
      ancho: 140,
      alto: 170,
      desde: FRAGUA.boca - 10,
      alUsar: () => this.cogerAscua(),
    });
  }

  private async cogerAscua(): Promise<void> {
    this.afinador.actuar();
    if (!toca(this.partida, 'ascua')) {
      sonido.efecto('fragua');
      await this.esperar(400);
      return;
    }
    this.progresar(completar(this.partida, 'ascua'));
    await this.recoger('ascua', FRAGUA.boca, 450);
  }

  private temblar(cajon: Phaser.GameObjects.Image): void {
    this.tweens.add({
      targets: cajon,
      angle: { from: -1.6, to: 1.6 },
      x: { from: cajon.x - 2, to: cajon.x + 2 },
      duration: 55,
      yoyo: true,
      repeat: 7,
      loop: -1,
      loopDelay: 900,
    });
  }

  private async usarCajon(cajon: Phaser.GameObjects.Image, i: number): Promise<void> {
    this.afinador.actuar();
    sonido.efecto('golpeSeco');
    await this.esperar(130);
    if (i === CAJON_DIAPASON && toca(this.partida, 'cajon')) {
      await this.cogerDiapason(cajon);
      return;
    }
    if (i === CAJON_ACEITERA && toca(this.partida, 'aceitera')) {
      abrirCajon(cajon);
      this.progresar(completar(this.partida, 'aceitera'));
      await this.recoger('aceitera', cajon.x, cajon.y);
      return;
    }
    // El resto solo guarda polvo.
    const nube = pieza(this, cajon.x, cajon.y, 'nube').setScale(0.3 / DENSIDAD);
    this.tweens.add({
      targets: nube,
      y: cajon.y - 70,
      scale: 1.1 / DENSIDAD,
      alpha: 0,
      duration: 800,
      onComplete: () => nube.destroy(),
    });
    await this.esperar(300);
  }

  private async cogerDiapason(cajon: Phaser.GameObjects.Image): Promise<void> {
    this.tweens.killTweensOf(cajon);
    cajon.setAngle(0).setX(310);
    abrirCajon(cajon);
    this.progresar(completar(this.partida, 'cajon'));
    await this.recoger('diapason', cajon.x, cajon.y);
    await this.despertar();
  }

  private async despertar(): Promise<void> {
    this.afinador.mirarA(SITIO_RIVAL);
    await this.esperar(350);
    this.carcoma.mostrar('chirriar');
    sonido.efecto('despertar');
    sacudir(this, 500, 0.006);
    this.afinador.recibirGolpe();
    await this.esperar(1000);
    this.carcoma.mostrar('oculto');
    await this.esperar(700);
    await this.combatir('carcoma');
  }

  private async tocarCarcoma(): Promise<void> {
    this.afinador.actuar();
    if (toca(this.partida, 'carcoma')) {
      await this.combatir('carcoma');
      return;
    }
    if (toca(this.partida, 'cajon')) {
      // Está profundamente dormida: solo resopla.
      sonido.efecto('ronquido');
      this.carcoma.mostrar('inflarse');
      await this.esperar(500);
      this.carcoma.mostrar('dormida');
    } else {
      sonido.efecto('acierto');
      if (toca(this.partida, 'remiendo')) this.pensar(['retal', 'carcoma'], 2400);
    }
    await this.esperar(400);
  }

  /** Un retal bien cosido: Carcoma ya no pierde aire y sopla más fuerte. */
  private async coserRemiendo(): Promise<void> {
    if (!toca(this.partida, 'remiendo')) return this.tocarCarcoma();
    this.empunar(null);
    await this.caminar(this.carcoma.x - 130);
    this.afinador.mirarA(this.carcoma.x);
    for (let i = 0; i < 4; i++) {
      this.afinador.actuar();
      sonido.efecto('tictac');
      await this.esperar(280);
    }
    this.carcoma.remendar();
    this.progresar(completar(this.partida, 'remiendo'));
    this.carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    this.destellar(this.carcoma.x, SUELO - 100, 170);
    await this.esperar(850);
    this.carcoma.mostrar('afinada');
    sonido.efecto('fragua');
    this.destellar(FRAGUA.boca, 440, 260, 1400);
    await this.esperar(500);
    sonido.efecto('victoria');
    await this.esperar(900);
  }

  /** Por un momento se le ve de niño, creciendo de marca en marca junto a la Maestra. */
  private async recordar(): Promise<void> {
    sonido.nana();
    const maestra = pieza(this, MARCAS.x + 96, MARCAS.y + 14, 'maestra').setAlpha(0);
    const nino = pieza(this, MARCAS.x + 4, MARCAS.y + 14, 'nino').setAlpha(0);
    this.destellar(MARCAS.x + 30, MARCAS.y - 90, 230, 5200);
    this.tweens.add({ targets: [maestra, nino], alpha: 0.62, duration: 500 });
    for (const tamano of [0.62, 0.82, 1.02]) {
      nino.setScale(tamano / DENSIDAD);
      sonido.efecto('escuchar');
      await this.esperar(1150);
    }
    await this.esperar(900);
    this.tweens.add({
      targets: [maestra, nino],
      alpha: 0,
      duration: 700,
      onComplete: () => [maestra, nino].forEach((figura) => figura.destroy()),
    });
    await this.esperar(750);
  }

  private async mirarMural(): Promise<void> {
    sonido.efecto('mural');
    this.destellar(600, 220, 240, 1600);
    await this.esperar(700);
    // Solo se ven los dos primeros signos, con las rayas que dicen qué lugar ocupan.
    for (const [i, signo] of ORDEN_CAMPANAS.slice(0, SIGNOS_EN_MURAL).entries()) {
      const partes = signoConOrden(this, NOTAS_X[i]!, 176, signo, i + 1);
      sonido.efecto(signo);
      partes.setScale(0);
      this.tweens.chain({
        targets: partes,
        tweens: [
          { scale: 1.1, duration: 260, ease: 'Back.out' },
          { alpha: 0, delay: 2800, duration: 300, onComplete: () => partes.destroy() },
        ],
      });
      await this.esperar(620);
    }
    // El resto lo tapó alguien con una tela clavada. La torre de los tejados también los tiene.
    this.afinador.actuar();
    sonido.efecto('tela');
    this.tweens.add({
      targets: this.telaMural,
      scaleX: 1.04 / DENSIDAD,
      angle: { from: -1.4, to: 1.4 },
      duration: 90,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.telaMural.setAngle(0).setScale(1 / DENSIDAD),
    });
    await this.esperar(900);
  }

  /** Dos viñetas: Carcoma se queda en la fragua o se marcha con el afinador. */
  private async decidirCarcoma(): Promise<void> {
    await this.esperar(500);
    const elegido = await elegir(this, 'carcoma');
    this.progresar(decidir(this.partida, 'carcoma', elegido));
    await this.esperar(800);
    if (elegido === 'seQueda') await this.encenderFragua();
    else await this.encoger();
    await this.esperar(400);
    // El barrio entero lo nota.
    await this.contar('despertar');
  }

  private async encenderFragua(): Promise<void> {
    this.carcoma.scaleX = -1;
    this.tweens.add({
      targets: this.carcoma,
      x: FRAGUA.x,
      scaleX: -FRAGUA.tamano,
      scaleY: FRAGUA.tamano,
      duration: 900,
      ease: 'Sine.inOut',
    });
    await this.esperar(1000);
    this.carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(750);
    this.carcoma.mostrar('afinada');
    sonido.efecto('fragua');
    this.decorado.encender(700);
    await this.esperar(700);
    sonido.efecto('victoria');
    await this.esperar(700);
  }

  private soplarSiempre(): void {
    this.time.addEvent({
      delay: 4200,
      loop: true,
      callback: () => {
        this.carcoma.mostrar('inflarse');
        this.time.delayedCall(800, () => this.carcoma.mostrar('afinada'));
      },
    });
  }

  /** Se desinfla hasta caber detrás del afinador. */
  private async encoger(): Promise<void> {
    this.zonaCarcoma?.destroy();
    this.zonaCarcoma = null;
    this.carcoma.mostrar('aflojarse');
    sonido.gesto('aflojarse');
    this.tweens.add({
      targets: this.carcoma,
      scale: 0.5,
      y: CAMINO - 14,
      duration: 800,
      ease: 'Back.in',
    });
    await this.esperar(850);
    this.carcoma.mostrar('afinada');
    sonido.efecto('victoria');
    await this.esperar(800);
  }
}
