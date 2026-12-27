import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { DECISIONES } from '../datos/aventura';
import { montarCamara, NIDO, REGISTRO, type DecoradoCamara } from '../graficos/camara';
import { elegir } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { COLOR, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { completar, decidir, hayPaso, hecho, toca, tocaDecidir } from '../logica/partida';
import { Exploracion } from './Exploracion';

/** Hasta aquí se puede caminar mientras la Guardiana protege el nido. */
const PASO_CORTADO = 490;

/** Cámara del registro: el combate 3, la última decisión y el gesto que lleva a los finales. */
export class Camara extends Exploracion {
  private decorado!: DecoradoCamara;
  private guardiana!: Guardiana;
  /** El nido viaja sobre la caja de herramientas. */
  private nidoEnCaja = false;

  constructor() {
    super('Camara');
  }

  protected override montar(): void {
    this.nidoEnCaja = false;
    this.entrada = 250;
    this.limites = [130, PASO_CORTADO];
    this.decorado = montarCamara(this, this.partida);
    const afinada = hecho(this.partida, 'guardiana');
    this.guardiana = new Guardiana(this, SITIO_RIVAL, SUELO, afinada ? 'afinada' : 'oculto');

    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () =>
        hayPaso(this.partida, 'puente', 'camara')
          ? this.salir('izquierda', 'puente')
          : this.trepar(false, 'desvan'),
    });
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
    if (!this.companeros.includes(this.guardiana)) this.guardiana.actualizar(delta);
    if (this.nidoEnCaja) {
      const { x, y } = this.afinador.sitioCaja;
      this.decorado.nido.setPosition(x, y - 6);
    }
  }

  protected override async alEntrar(): Promise<void> {
    if (tocaDecidir(this.partida, 'nido')) await this.decidirNido();
    if (toca(this.partida, 'final')) await this.terminar();
    if (!toca(this.partida, 'guardiana')) return;
    this.guardiana.mostrar('chirriar');
    sonido.gesto('chirriar');
    sacudir(this, 400, 0.005);
    this.afinador.recibirGolpe();
    await this.esperar(900);
    this.guardiana.mostrar('oculto');
    await this.esperar(300);
    this.mano.señalar({ x: SITIO_RIVAL, y: SUELO - 150 });
  }

  /** La tela no cede mientras la Guardiana la sujete. */
  private async tocarRegistro(): Promise<void> {
    this.afinador.actuar();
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
    const luz = resplandor(this, SITIO_RIVAL, SUELO - 130, 220).setAlpha(0.7);
    this.tweens.add({ targets: luz, alpha: 0, duration: 1400, onComplete: () => luz.destroy() });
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
    if (nido === DECISIONES.nido[2]) await this.dejarNido();
    else await this.soltarRegistro();
    this.progresar(completar(this.partida, 'final'));
    this.cameras.main.fadeOut(900, 20, 16, 13);
    await this.esperar(950);
    this.scene.start('Final', { partida: this.partida });
  }

  private async colgarNido(): Promise<void> {
    const campana = pieza(this, 560, -240, 'campana_sol').setScale(1.5 / DENSIDAD);
    this.children.moveBelow(campana, this.decorado.nido);
    this.tweens.add({ targets: campana, y: 40, duration: 900, ease: 'Bounce.out' });
    sonido.efecto('porton');
    await this.esperar(950);
    await this.moverNido(560, 292, 0.7);
  }

  private async llevarNido(): Promise<void> {
    await this.moverNido(this.afinador.sitioCaja.x, this.afinador.sitioCaja.y - 6, 0.62);
    this.nidoEnCaja = true;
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

  /** El nido se queda donde estaba y el registro, atascado: el barrio vivirá en silencio. */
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
    await this.esperar(700);
    this.afinador.actuar();
    sonido.efecto('tela');
    await this.esperar(900);
  }

  /** Fuera la tela y a tirar: el órgano vuelve a respirar. */
  private async soltarRegistro(): Promise<void> {
    const { tela, registro } = this.decorado;
    await this.caminar(420);
    this.afinador.mirarA(REGISTRO.x);
    this.afinador.actuar();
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
    this.afinador.actuar();
    sonido.efecto('valvula');
    this.tweens.add({ targets: registro, scale: 1.5 / DENSIDAD, duration: 260, ease: 'Back.out' });
    await this.esperar(350);
    sacudir(this, 1500, 0.006);
    sonido.efecto('victoria');
    for (let i = 0; i < 4; i++) {
      const luz = resplandor(this, 500 + i * 130, 200, 260, i % 2 ? COLOR.crema : COLOR.luz);
      this.tweens.add({ targets: luz, alpha: 0, duration: 1100, onComplete: () => luz.destroy() });
      this.onda(500 + i * 130, 240);
      await this.esperar(320);
    }
  }
}
