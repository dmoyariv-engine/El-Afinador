import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import { sacudir } from '../graficos/efectos';
import { montarCamara, NIDO, REGISTRO, type DecoradoCamara } from '../graficos/camara';
import { elegir } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { COLOR, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import {
  completar,
  decidir,
  hallar,
  hayPaso,
  hecho,
  toca,
  tocaDecidir,
  tocaHallar,
} from '../logica/partida';
import { Exploracion, type Maestro } from './Exploracion';

/** Hasta aquí se puede caminar mientras la Guardiana protege el nido. */
const PASO_CORTADO = 490;
/** Donde cuelga la campana que hace de nido nuevo. */
const COLGADO = { x: 560, y: 292 };

/** El agujero que se abre en el suelo cuando el órgano canta: baja al pozo. */
const AGUJERO = { x: 640, y: 566 };
/** Lo que sobró de la tela con la que se colgó el nido. */
const PANO = { x: 986, y: 626 };

/** Cámara del registro: el combate 3, la decisión sobre el nido y el tirón que despierta algo muy abajo. */
export class Camara extends Exploracion {
  private decorado!: DecoradoCamara;
  private guardiana!: Guardiana;
  private agujero!: Phaser.GameObjects.Image;

  constructor() {
    super('Camara', ['fondo_camara']);
  }

  protected override montar(): void {
    this.decorado = montarCamara(this, this.partida);
    const afinada = hecho(this.partida, 'guardiana');
    const terminada = hecho(this.partida, 'registro');
    // Apartado del agujero, para que ni él ni su caja lo tapen.
    this.entrada = terminada ? AGUJERO.x - 180 : 250;
    // Se abre delante del jugador, y también de quien acabó el barrio cuando aún no había nada debajo.
    const recienAbierto = terminada && !this.partida.visitadas.includes('pozo');
    this.agujero = pieza(this, AGUJERO.x, AGUJERO.y, 'trampilla')
      .setScale(1.1 / DENSIDAD)
      .setVisible(terminada && !recienAbierto);
    this.limites = [130, terminada ? 1150 : PASO_CORTADO];
    this.guardiana = new Guardiana(this, SITIO_RIVAL, SUELO, afinada ? 'afinada' : 'oculto');
    if (terminada) this.dejarTerminada();
    if (terminada && tocaHallar(this.partida, 'pano')) this.dejarPano();

    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () =>
        hayPaso(this.partida, 'puente', 'camara')
          ? this.salir('izquierda', 'puente')
          : this.irsePor('izquierda', 'desvan'),
      a: hayPaso(this.partida, 'puente', 'camara') ? 'puente' : 'desvan',
    });
    if (terminada) {
      this.objeto({
        ...AGUJERO,
        ancho: 220,
        alto: 90,
        desde: AGUJERO.x,
        alUsar: () =>
          this.trepar({ hueco: AGUJERO.x, pie: AGUJERO.y + 8, borde: AGUJERO.y + 15 }, 'pozo'),
        a: 'pozo',
        pasa: true,
      }).setDepth(0.5);
    }
    this.objeto({
      ...REGISTRO,
      ancho: 150,
      alto: 200,
      desde: 420,
      alUsar: () => this.tocarRegistro(),
    });
    this.objeto({
      x: SITIO_RIVAL,
      y: SUELO - 120,
      ancho: 260,
      alto: 260,
      desde: PASO_CORTADO,
      alUsar: () => this.tocarGuardiana(),
      con: { huevo: () => this.devolverHuevo() },
    });
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.guardiana.actualizar(delta);
  }

  /** Con el registro abierto, cada cosa está donde se decidió. */
  private dejarTerminada(): void {
    const { nido, registro, tela } = this.decorado;
    tela.setVisible(false);
    registro.setScale(1.5 / DENSIDAD);
    if (this.partida.nido === 'viaje') {
      // Ya va con el afinador, como una compañera más.
      nido.setVisible(false);
      this.guardiana.setVisible(false);
    }
    if (this.partida.nido === 'campana') {
      this.children.moveBelow(this.ponerCampana(COLGADO.y - 252), nido);
      nido.setPosition(COLGADO.x, COLGADO.y).setScale(0.7);
      this.guardiana.setX(820);
    }
    if (this.partida.nido === 'tubo') {
      this.guardiana.setPosition(NIDO.x, NIDO.y).setScale(0.42);
      this.children.bringToTop(nido);
    }
  }

  private dejarPano(): void {
    const pano = pieza(this, PANO.x, PANO.y, 'pano');
    const zona = this.objeto({
      ...PANO,
      ancho: 120,
      alto: 90,
      desde: PANO.x - 70,
      alUsar: async () => {
        await this.afinador.actuar();
        sonido.efecto('tela');
        await this.esperar(200);
        pano.destroy();
        zona.destroy();
        this.progresar(hallar(this.partida, 'pano'));
        await this.recoger('pano', PANO.x, PANO.y);
      },
    }).setDepth(0.5);
  }

  private ponerCampana(y: number): Phaser.GameObjects.Image {
    return pieza(this, COLGADO.x, y, 'campana_sol').setScale(1.5 / DENSIDAD);
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'cuerda')) return AGUJERO;
    return toca(this.partida, 'guardiana') ? { x: SITIO_RIVAL, y: SUELO - 150 } : null;
  }

  protected override maestro(habilidad: Habilidad): Maestro | null {
    if (habilidad !== 'quieto' || !this.guardiana.visible) return null;
    const { x, y } = this.guardiana;
    return { x, y: y - 330 * this.guardiana.scaleY, gesto: () => this.gesticular(this.guardiana) };
  }

  protected override async alEntrar(): Promise<void> {
    if (tocaDecidir(this.partida, 'nido')) await this.decidirNido();
    if (toca(this.partida, 'registro')) await this.terminar();
    if (hecho(this.partida, 'registro') && !this.agujero.visible) await this.abrirSuelo();
    if (!toca(this.partida, 'guardiana')) return;
    this.guardiana.mostrar('chirriar');
    sonido.gesto('chirriar');
    sacudir(this, 400, 0.005);
    this.afinador.recibirGolpe();
    await this.esperar(900);
    this.guardiana.mostrar('oculto');
    await this.esperar(300);
    this.sugerir({ x: SITIO_RIVAL, y: SUELO - 150 });
  }

  /** Lo que respondió desde abajo ha partido el suelo. */
  private async abrirSuelo(): Promise<void> {
    await this.esperar(350);
    sonido.efecto('latido');
    sacudir(this, 700, 0.007);
    this.afinador.recibirGolpe();
    await this.esperar(650);
    sonido.efecto('porton');
    sacudir(this, 420, 0.01);
    this.agujero.setVisible(true).setScale(0.1 / DENSIDAD);
    this.tweens.add({
      targets: this.agujero,
      scale: 1.1 / DENSIDAD,
      duration: 420,
      ease: 'Back.out',
    });
    for (const dx of [-90, 0, 90]) this.polvareda(AGUJERO.x + dx, AGUJERO.y + 8, 1.2);
    await this.esperar(900);
    sonido.efecto('ronquido');
    this.bocanada(AGUJERO.x, AGUJERO.y, 150, 2.4);
    await this.esperar(700);
    this.sugerir(AGUJERO);
  }

  /** La tela no cede mientras la Guardiana la sujete. */
  private async tocarRegistro(): Promise<void> {
    await this.afinador.actuar();
    if (hecho(this.partida, 'guardiana')) {
      sonido.concierto(1, 1);
      this.onda(REGISTRO.x, REGISTRO.y);
      return;
    }
    sonido.efecto('tela');
    this.tweens.add({
      targets: this.decorado.tela,
      scaleX: 1.12 / DENSIDAD,
      duration: 90,
      yoyo: true,
      repeat: 2,
    });
    await this.esperar(400);
    this.guardiana.mostrar('chirriar');
    sonido.gesto('chirriar');
    await this.esperar(600);
    this.guardiana.mostrar('oculto');
    await this.esperar(200);
  }

  private async tocarGuardiana(): Promise<void> {
    if (toca(this.partida, 'guardiana')) await this.combatir('guardiana');
    else sonido.efecto('polluelo');
  }

  /** Con el huevo de vuelta se tranquiliza: el combate ya no se dará la vuelta. */
  private async devolverHuevo(): Promise<void> {
    if (!toca(this.partida, 'consuelo')) return this.tocarGuardiana();
    this.progresar(completar(this.partida, 'consuelo'));
    const huevo = pieza(this, this.afinador.x + 50, this.afinador.y - 70, 'huevo');
    this.empunar(null);
    this.tweens.add({ targets: huevo, x: NIDO.x, duration: 1100 });
    this.tweens.add({ targets: huevo, y: 200, duration: 550, yoyo: true, ease: 'Quad.out' });
    this.guardiana.mostrar('inflarse');
    await this.esperar(1120);
    huevo.setPosition(NIDO.x, NIDO.y - 26);
    sonido.efecto('polluelo');
    await this.esperar(350);
    huevo.destroy();
    const polluelo = pieza(this, NIDO.x + 36, NIDO.y - 18, 'polluelo');
    this.tweens.add({ targets: polluelo, y: NIDO.y - 34, duration: 240, yoyo: true, repeat: 3 });
    sonido.efecto('polluelo');
    this.guardiana.mostrar('afinada');
    sonido.efecto('acierto');
    this.destellar(SITIO_RIVAL, SUELO - 130, 220, 1400);
    await this.esperar(1500);
    this.guardiana.mostrar('oculto');
    await this.esperar(300);
    await this.combatir('guardiana');
  }

  private async decidirNido(): Promise<void> {
    await this.mostrarNido();
    const elegido = await elegir(this, 'nido');
    this.progresar(decidir(this.partida, 'nido', elegido));
    await this.esperar(800);
  }

  /** Se aparta y deja ver qué estaba protegiendo. */
  private async mostrarNido(): Promise<void> {
    await this.esperar(400);
    this.tweens.add({ targets: this.guardiana, x: 820, duration: 700, ease: 'Sine.inOut' });
    await this.esperar(750);
    const luz = resplandor(this, NIDO.x, NIDO.y - 20, 200).setAlpha(0);
    this.tweens.add({ targets: luz, alpha: 0.8, duration: 500, yoyo: true, hold: 1200 });
    for (let i = 0; i < 3; i++) {
      sonido.efecto('polluelo');
      await this.esperar(480);
    }
    await this.esperar(500);
  }

  private async terminar(): Promise<void> {
    const { nido } = this.partida;
    this.guardiana.setX(820);
    if (nido === 'campana') await this.colgarNido();
    if (nido === 'viaje') await this.llevarNido();
    if (nido === 'tubo') await this.dejarNido();
    await this.soltarRegistro();
    this.progresar(completar(this.partida, 'registro'));
    // El órgano canta, y algo lo oye desde abajo.
    await this.contar('ojo', undefined, 440);
  }

  private async colgarNido(): Promise<void> {
    const campana = this.ponerCampana(-240);
    this.children.moveBelow(campana, this.decorado.nido);
    this.tweens.add({ targets: campana, y: COLGADO.y - 252, duration: 900, ease: 'Bounce.out' });
    sonido.efecto('porton');
    await this.esperar(950);
    await this.moverNido(COLGADO.x, COLGADO.y, 0.7);
  }

  private async llevarNido(): Promise<void> {
    await this.moverNido(this.afinador.sitioCaja.x, this.afinador.sitioCaja.y - 6, 0.62);
    this.decorado.nido.setVisible(false);
    this.afinador.llevarNido();
    this.guardiana.mostrar('inflarse');
    await this.esperar(400);
    this.guardiana.mostrar('afinada');
  }

  private async moverNido(x: number, y: number, scale: number): Promise<void> {
    const { nido } = this.decorado;
    this.children.bringToTop(nido);
    this.tweens.add({ targets: nido, x, scale, duration: 1200, ease: 'Sine.inOut' });
    this.tweens.add({ targets: nido, y, duration: 1200, ease: 'Back.in' });
    await this.esperar(1250);
    sonido.efecto('polluelo');
    await this.esperar(300);
  }

  /** El nido se queda donde estaba: ese tubo no volverá a sonar. */
  private async dejarNido(): Promise<void> {
    this.children.moveAbove(this.guardiana, this.decorado.nido);
    this.tweens.add({
      targets: this.guardiana,
      x: NIDO.x,
      y: NIDO.y,
      scale: 0.42,
      duration: 1300,
      ease: 'Sine.inOut',
    });
    await this.esperar(1400);
    this.children.moveAbove(this.decorado.nido, this.guardiana);
    sonido.efecto('polluelo');
    await this.esperar(900);
  }

  /** Fuera la tela y a tirar: el órgano vuelve a respirar. */
  private async soltarRegistro(): Promise<void> {
    const { tela, registro } = this.decorado;
    await this.caminar(420);
    this.afinador.mirarA(REGISTRO.x);
    await this.afinador.actuar();
    sonido.efecto('tela');
    this.tweens.add({
      targets: tela,
      x: 120,
      y: -160,
      angle: -160,
      duration: 900,
      ease: 'Quad.in',
    });
    await this.esperar(900);
    await this.afinador.actuar();
    sonido.efecto('valvula');
    this.tweens.add({ targets: registro, scale: 1.5 / DENSIDAD, duration: 260, ease: 'Back.out' });
    await this.esperar(350);
    sacudir(this, 1500, 0.006);
    sonido.efecto('victoria');
    const tubos = [500, 630, 760, 890];
    if (this.partida.nido !== 'tubo') tubos.push(NIDO.x);
    for (const [i, x] of tubos.entries()) {
      this.destellar(x, 200, 260, 1100, i % 2 ? COLOR.crema : COLOR.luz);
      this.onda(x, 240);
      this.bocanada(x, 150, 120, 2.6);
      await this.esperar(320);
    }
    await this.esperar(600);
  }
}
