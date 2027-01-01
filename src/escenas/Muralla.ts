import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { Boton } from '../graficos/Boton';
import { cambiarPieza, DENSIDAD, pieza } from '../graficos/piezas';
import { completar, hayPaso, sabe, toca, viajan } from '../logica/partida';
import {
  ADARVE,
  alOtroLado,
  iniciarViento,
  moverViento,
  planViento,
  soplan,
  type AccionViento,
  type EstadoViento,
} from '../logica/viento';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const enX = (sitio: number): number => 130 + sitio * 127.5;
const BOCA_Y = 498;
const TROMPETAS = Object.keys(ADARVE.soplos).map(Number);
/** Cuántos pasos por delante se ven, en una fila de bombillas sobre cada trompeta. */
const COLA = 4;
const BOMBILLAS_Y = 428;
const LLAVE = { x: 1106, y: 388 };
const PUENTE = { x: 250, y: 690 };
/** Dónde esperan los compañeros mientras cruza. */
const ESPERA = { x: 34, paso: 40 };

/**
 * Adarve de la muralla. Puzle: por las trompetas sale a bocanadas el aire del barrio, y hay que cruzar entre
 * soplido y soplido. El tiempo solo corre cuando él hace algo. La sordina tapa una trompeta, pero su aire
 * sale por la de al lado. Con aguante se encaja una bocanada, Carcoma tapa otra trompeta y, si Bostezo es el
 * pulmón del órgano, al oír el diapasón contiene la respiración.
 */
export class Muralla extends Exploracion {
  private viento: EstadoViento = iniciarViento();
  private bocas!: ReadonlyMap<number, { readonly boca: Imagen; readonly luces: readonly Imagen[] }>;
  private sordina!: Imagen;
  private cordel!: Phaser.GameObjects.Graphics;
  private llave!: Imagen;
  private pasar!: Boton;
  /** Se mueve por su cuenta: cada paso no cuenta como una jugada. */
  private suelto = false;
  private sordinaEnElAire = false;

  constructor() {
    super('Muralla', ['fondo_muralla']);
  }

  private get pendiente(): boolean {
    return toca(this.partida, 'rafagas');
  }

  protected override montar(): void {
    const { partida } = this;
    this.escala = 1.08;
    this.suelto = false;
    this.sordinaEnElAire = false;
    this.viento = iniciarViento({
      aguante: sabe(partida, 'aguante'),
      carcoma: viajan(partida).includes('carcoma'),
      bostezo: partida.bostezo === 'pulmon',
    });
    this.entrada = this.pendiente ? enX(0) : 640;
    this.limites = [enX(0), enX(8)];
    pieza(this, 0, 0, 'fondo_muralla');
    if (hayPaso(partida, 'muralla', 'pasarela')) {
      pieza(this, PUENTE.x, PUENTE.y, 'trompeta_puente')
        .setScale(0.86 / DENSIDAD)
        .setAngle(-4);
    }
    this.bocas = new Map(
      TROMPETAS.map((i) => [
        i,
        {
          boca: pieza(this, enX(i), BOCA_Y, 'boca_adarve'),
          luces: Array.from({ length: COLA }, (_, n) =>
            pieza(this, enX(i) - 36 + n * 24 + (n ? 4 : 0), BOMBILLAS_Y, 'accion_no').setScale(
              (n ? 0.72 : 1.05) / DENSIDAD,
            ),
          ),
        },
      ]),
    );
    this.llave = pieza(this, LLAVE.x, LLAVE.y, 'valvula').setAngle(this.pendiente ? 0 : 90);
    this.cordel = this.add.graphics();
    this.sordina = pieza(this, enX(ADARVE.sordina), BOCA_Y, 'sordina_tapon');

    this.arco('izquierda', 'entonadores');
    this.objeto({
      x: 1220,
      y: 400,
      ancho: 120,
      alto: 260,
      desde: 1150,
      alUsar: () => this.salir('derecha', 'patio'),
      a: 'patio',
      pasa: true,
    });
    for (const i of TROMPETAS) {
      this.objeto({
        x: enX(i),
        y: 476,
        ancho: 112,
        alto: 128,
        desde: () => (this.pendiente ? null : enX(i)),
        alUsar: () => this.tocarTrompeta(i),
        con: { carcoma: () => this.jugar({ tipo: 'carcoma', en: i }) },
      });
    }
    this.interesa('carcoma', enX(2), () => this.pendiente && this.viento.carcoma === null);
    this.interesa('aguante', enX(3), () => this.pendiente);
    if (hayPaso(partida, 'muralla', 'pasarela')) {
      this.objeto({
        x: 430,
        y: 676,
        ancho: 420,
        alto: 84,
        desde: 300,
        alUsar: () => this.cruzarPuente(),
        a: 'pasarela',
        pasa: true,
      });
    }
    this.pasar = new Boton(this, 1210, 650, {
      icono: 'esperar',
      lado: 116,
      escala: 0.72,
      alPulsar: () => {
        if (this.atender()) void this.actuar(() => this.jugar({ tipo: 'esperar' }));
      },
    })
      .setDepth(1)
      .setVisible(this.pendiente);
    this.pintar();
  }

  protected override async entrar(): Promise<void> {
    this.suelto = true;
    if (!this.pendiente) await super.entrar();
    else if (this.por === 'izquierda') await super.caminar(enX(0));
    this.suelto = false;
  }

  protected override async alEntrar(): Promise<void> {
    if (!this.pendiente) return;
    // Los demás esperan bajo el arco: por aquí se cruza de uno en uno.
    this.presentes()
      .filter((quien) => quien !== 'polillas')
      .forEach((quien, i) => {
        const criatura = this.mandar(quien);
        void this.adelantar(criatura, ESPERA.x + i * ESPERA.paso, CAMINO - 14, 300);
      });
    this.afinador.mirarA(1000);
    await this.esperar(350);
    // Un papel intenta cruzar antes que él.
    const papel = pieza(this, enX(1), 590, 'hoja_suelta').setScale(1.3 / DENSIDAD);
    await this.durante(700, (t) =>
      papel.setPosition(enX(1) + (enX(3) - enX(1)) * t, 590 + Math.sin(t * 14) * 10),
    );
    void this.bufar([3]);
    this.tweens.add({
      targets: papel,
      x: -60,
      y: 380,
      angle: -720,
      duration: 700,
      ease: 'Quad.out',
      onComplete: () => papel.destroy(),
    });
    this.afinador.expresar('asombro', 900);
    await this.esperar(650);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.atarSordina();
  }

  /** La sordina va atada a su muñeca: en la mano o en una trompeta. */
  private atarSordina(): void {
    const { afinador, cordel, sordina } = this;
    const { sordina: en } = this.viento;
    const mano = {
      x: afinador.x + 26 * Math.sign(afinador.scaleX),
      y: afinador.y - 64,
    };
    if (!this.sordinaEnElAire) {
      if (en === null) sordina.setPosition(mano.x, mano.y - 6).setScale(0.72 / DENSIDAD);
      else sordina.setPosition(enX(en), BOCA_Y).setScale(1 / DENSIDAD);
    }
    cordel.clear();
    if (!this.pendiente) {
      sordina.setVisible(en !== null);
      return;
    }
    const lejos = Math.abs(sordina.x - mano.x);
    if (lejos < 20) return;
    const cae = Math.min(620, Math.max(sordina.y, mano.y) + 60 + lejos * 0.1);
    const puntos = Array.from({ length: 15 }, (_, i) => {
      const t = i / 14;
      return new Phaser.Math.Vector2(
        mano.x + (sordina.x - mano.x) * t,
        mano.y * (1 - t) ** 2 + 2 * cae * t * (1 - t) + sordina.y * t ** 2,
      );
    });
    cordel.lineStyle(5, 0x1a0f07, 0.8).strokePoints(puntos);
    cordel.lineStyle(2.4, 0xc9a566).strokePoints(puntos);
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = super.dibujosPista(veces);
    if (!this.pendiente || veces < 2) return generales;
    const accion = planViento(this.viento)?.[0];
    switch (accion?.tipo) {
      case 'andar':
        return [accion.a > this.viento.sitio ? 'derecha' : 'izquierda'];
      case 'sordina':
        return ['sordina', accion.en > this.viento.sitio ? 'derecha' : 'izquierda'];
      case 'carcoma':
        return ['carcoma', 'trompeta'];
      case 'diapason':
        return ['diapason', 'bostezo'];
      default:
        return generales;
    }
  }

  protected override siguiente(): { x: number; y: number } | null {
    const accion = this.pendiente ? planViento(this.viento)?.[0] : undefined;
    switch (accion?.tipo) {
      case 'andar':
        return { x: enX(accion.a), y: 610 };
      case 'sordina':
        return { x: enX(accion.en), y: BOCA_Y };
      case 'esperar':
        return this.pasar;
      case 'carcoma':
        if (this.enMano !== 'carcoma') return this.paraLlamar('carcoma');
        return accion.en === null ? null : { x: enX(accion.en), y: BOCA_Y };
      case 'diapason':
        return this.afinador.sitioCaja;
      default:
        return null;
    }
  }

  /** Mientras sopla, tocar el suelo es dar un paso hacia allí. */
  protected override async caminar(x: number): Promise<boolean> {
    if (this.suelto || !this.pendiente) return super.caminar(x);
    if (Math.abs(x - this.afinador.x) < 40) return true;
    const a = this.viento.sitio + Math.sign(x - this.afinador.x);
    await this.actuar(() => this.jugar({ tipo: 'andar', a }));
    return false;
  }

  protected override async salir(...datos: Parameters<Exploracion['salir']>): Promise<void> {
    this.suelto = true;
    await super.salir(...datos);
  }

  /** Bostezo oye el diapasón desde allá abajo. */
  protected override async alSonar(): Promise<void> {
    if (!this.pendiente) return;
    await this.jugar({ tipo: 'diapason' });
  }

  protected override alQuedarse(): Promise<void> | void {
    if (this.pendiente) return this.jugar({ tipo: 'esperar' });
  }

  private async tocarTrompeta(i: number): Promise<void> {
    if (!this.pendiente) {
      await this.afinador.actuar();
      sonido.corneta(i % 7, 0.06);
      await this.esperar(200);
      return;
    }
    const { sitio, sordina, carcoma } = this.viento;
    const cerca = Math.abs(i - sitio) === 1;
    if (cerca && i !== carcoma && (sordina === null || sordina === i)) {
      await this.jugar({ tipo: 'sordina', en: i });
    } else await this.jugar({ tipo: 'andar', a: sitio + Math.sign(i - sitio) });
  }

  private async jugar(accion: AccionViento): Promise<void> {
    if (!this.pendiente) return;
    const { estado, efecto, soplan: ahora } = moverViento(this.viento, accion);
    if (efecto === 'nada') {
      if (accion.tipo !== 'diapason') await this.afinador.hacer('ni');
      return;
    }
    const antes = this.viento;
    this.viento = estado;
    switch (accion.tipo) {
      case 'andar':
        this.suelto = true;
        await super.caminar(enX(accion.a));
        this.suelto = false;
        break;
      case 'sordina':
        this.afinador.mirarA(enX(accion.en));
        await this.afinador.actuar();
        await this.lanzarSordina(antes.sordina === null ? accion.en : null);
        break;
      case 'carcoma':
        await this.mandarCarcoma(accion.en);
        break;
      case 'diapason':
        sonido.efecto('bostezo');
        await this.esperar(500);
        this.pintar();
        return;
      case 'esperar':
        await this.esperar(120);
        break;
    }
    if (ahora.length) await this.bufar(ahora);
    if (efecto === 'aguanta') await this.aguantar();
    if (efecto === 'vuela') await this.volar(enX(estado.sitio));
    this.pintar();
    if (alOtroLado(estado)) await this.llegar();
  }

  /** Un golpe de aire por cada trompeta que toca. */
  private async bufar(cuales: readonly number[]): Promise<void> {
    sonido.efecto('rafaga');
    for (const i of cuales) {
      const { boca } = this.bocas.get(i)!;
      this.tweens.add({ targets: boca, scale: 1.24 / DENSIDAD, duration: 90, yoyo: true });
      for (let n = 0; n < 4; n++) {
        const aire = pieza(this, enX(i), BOCA_Y, 'vapor')
          .setScale(0.5 / DENSIDAD)
          .setAlpha(0.9);
        this.tweens.add({
          targets: aire,
          x: enX(i) + (n - 1.5) * 26,
          y: 640,
          scale: 1.7 / DENSIDAD,
          alpha: 0,
          delay: n * 34,
          duration: 430,
          ease: 'Quad.out',
          onComplete: () => aire.destroy(),
        });
      }
    }
    await this.esperar(260);
  }

  /** Enseña los próximos pasos: la primera bombilla es la que viene. */
  private pintar(): void {
    for (const [i, { luces }] of this.bocas) {
      luces.forEach((luz, n) => {
        luz.setVisible(this.pendiente);
        cambiarPieza(luz, soplan(this.viento, n).includes(i) ? 'accion_si' : 'accion_no');
      });
    }
  }

  private async lanzarSordina(en: number | null): Promise<void> {
    const { sordina } = this;
    const desde = { x: sordina.x, y: sordina.y };
    const hasta = en === null ? { x: this.afinador.x, y: 540 } : { x: enX(en), y: BOCA_Y };
    this.sordinaEnElAire = true;
    await this.durante(220, (t) => {
      sordina.setPosition(
        desde.x + (hasta.x - desde.x) * t,
        desde.y + (hasta.y - desde.y) * t - 30 * Math.sin(Math.PI * t),
      );
    });
    this.sordinaEnElAire = false;
    sonido.efecto(en === null ? 'corcho' : 'golpeSeco');
  }

  /** Carcoma se encaja de un salto en la boca de una trompeta y la tapa con la tripa. */
  private async mandarCarcoma(en: number | null): Promise<void> {
    const carcoma = this.companero('carcoma');
    if (!carcoma) return;
    carcoma.mostrar('afinada');
    if (en === null) {
      await this.adelantar(carcoma, ESPERA.x, CAMINO - 14, 600);
      return;
    }
    await this.adelantar(carcoma, enX(en), CAMINO - 14, 700);
    this.tweens.add({ targets: carcoma, y: 546, duration: 240, ease: 'Back.out' });
    await this.esperar(250);
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(250);
  }

  private async aguantar(): Promise<void> {
    void this.afinador.hacer('viento');
    this.tweens.add({
      targets: this.afinador,
      x: this.afinador.x + 5,
      duration: 45,
      yoyo: true,
      repeat: 5,
    });
    sonido.efecto('suspiro');
    await this.esperar(560);
  }

  /** Se lo lleva por los aires hasta la última garita, con la sordina detrás. */
  private async volar(x: number): Promise<void> {
    const { afinador } = this;
    const desde = afinador.x;
    afinador.salirVolando();
    sonido.efecto('soplido');
    await this.durante(760, (t) => {
      afinador.setPosition(desde + (x - desde) * t, CAMINO - 190 * Math.sin(Math.PI * t));
      afinador.setAngle(-540 * t);
    });
    afinador.setAngle(0).setPosition(x, CAMINO);
    this.polvareda(x, CAMINO, 0.7);
    sonido.efecto('golpeSeco');
    await afinador.hacer('susto');
  }

  /** Al otro lado hay una llave de paso. */
  private async llegar(): Promise<void> {
    this.afinador.mirarA(LLAVE.x);
    await this.esperar(200);
    await this.afinador.actuar();
    sonido.efecto('valvula');
    this.tweens.add({ targets: this.llave, angle: 450, duration: 700, ease: 'Sine.inOut' });
    await this.esperar(720);
    sonido.efecto('espira');
    this.progresar(completar(this.partida, 'rafagas'));
    this.pasar.setVisible(false);
    this.pintar();
    for (const i of TROMPETAS) this.bocanada(enX(i), BOCA_Y, 50, 1);
    await this.esperar(420);
    sonido.efecto('acierto');
    for (const quien of this.presentes()) {
      if (quien === 'polillas') continue;
      this.companero(quien)?.mostrar('afinada');
      this.licenciar(quien);
    }
  }

  private async cruzarPuente(): Promise<void> {
    this.suelto = true;
    sonido.corneta(0);
    await this.saltar(330, 660, 50);
    await this.viajar('pasarela', 'derecha');
  }
}
