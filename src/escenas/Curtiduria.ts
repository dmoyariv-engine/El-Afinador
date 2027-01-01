import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Criatura } from '../graficos/Criatura';
import { polvo } from '../graficos/escenario';
import { cortarCuero } from '../graficos/mesa';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { CORTE_INICIAL, type Corte } from '../logica/cuero';
import { completar, hecho, lugarDe, reunidos, tiene, toca } from '../logica/partida';
import type { IdCompanero } from '../datos/companeros';
import type { Util } from '../datos/objetos';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const ALCOBA = { x: 306, y: 122 };
const GANCHO = { x: 344, y: 262 };
const TRAMPA = { x: 590, y: 0, abierta: 98 };
const CORDON = { x: 772, y: 26 };
const CANDIL = { x: 900, y: 118, llama: 216 };
const MESA = { x: 792, y: 416 };
const MAQUINA = { x: 1063, y: 400 };
const CURTIDORA = { dentro: 270, fuera: 476, suelo: 520 };

/**
 * Curtiduría. Una cortina de polillas tapa la alcoba: solo se van si se quedan a oscuras y se enciende
 * otra luz. Después, puzle: sacar tres parches de una piel llena de agujeros. Si sobró paño del nido, uno
 * puede salir de él.
 */
export class Curtiduria extends Exploracion {
  private cerrada = false;
  private encendido = false;
  private readonly mesa: { corte: Corte } = { corte: CORTE_INICIAL };
  private cortina!: Imagen;
  private trampa!: Imagen;
  private candil!: Imagen;
  private luzCandil!: Imagen;
  private sombra!: Phaser.GameObjects.Rectangle;
  private rayo!: Imagen;
  private curtidora!: Imagen;
  private farol!: Imagen;
  private retal!: Imagen;
  private nube!: Polillas;

  constructor() {
    super('Curtiduria', ['fondo_curtiduria']);
  }

  protected override montar(): void {
    const { partida } = this;
    const libre = hecho(partida, 'cortina');
    this.entrada = 700;
    this.cerrada = false;
    this.encendido = false;
    this.mesa.corte = CORTE_INICIAL;
    pieza(this, 0, 0, 'fondo_curtiduria');
    this.rayo = resplandor(this, 676, 60, 420, 0xffe6b0).setAlpha(0.5);
    this.curtidora = pieza(
      this,
      libre ? CURTIDORA.fuera : CURTIDORA.dentro,
      libre ? CURTIDORA.suelo : 474,
      'curtidora',
    ).setVisible(!reunidos(partida));
    this.tweens.add({
      targets: this.curtidora,
      scaleY: 1.02 / DENSIDAD,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.farol = pieza(this, GANCHO.x, GANCHO.y, 'farol_apagado')
      .setScale(0.9 / DENSIDAD)
      .setVisible(!hecho(partida, 'farol'));
    this.cortina = pieza(this, ALCOBA.x, ALCOBA.y, 'cortina_polillas')
      .setScale(1.04 / DENSIDAD)
      .setVisible(!libre);
    this.trampa = pieza(this, TRAMPA.x, TRAMPA.y, 'trampa_luz').setAngle(TRAMPA.abierta);
    const cordon = pieza(this, CORDON.x, CORDON.y, 'cordon').setScale(
      1 / DENSIDAD,
      1.35 / DENSIDAD,
    );
    this.tweens.add({
      targets: cordon,
      angle: { from: -1.6, to: 1.6 },
      duration: 1700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.candil = pieza(this, CANDIL.x, CANDIL.y, 'candil_no');
    this.luzCandil = resplandor(this, CANDIL.x, CANDIL.llama, 300).setAlpha(0);
    this.retal = pieza(this, MESA.x + 96, MESA.y - 8, 'retal').setVisible(toca(partida, 'retal'));
    polvo(this);
    this.sombra = this.add.rectangle(640, 360, 1280, 720, 0x0c0705, 1).setAlpha(0);
    // A oscuras, la llama brilla por encima de todo.
    for (const luz of [this.candil, this.luzCandil]) this.children.bringToTop(luz);
    this.nube = new Polillas(this, ALCOBA.x, 300, 16, 120, 0.42);
    this.nube.setVisible(false);

    this.arco('derecha', 'plaza');
    this.objeto({
      x: ALCOBA.x,
      y: 310,
      ancho: 290,
      alto: 330,
      desde: 370,
      alUsar: () => this.tocarAlcoba(),
    });
    this.objeto({
      x: CORDON.x,
      y: 200,
      ancho: 104,
      alto: 260,
      desde: CORDON.x - 46,
      alUsar: () => this.tirarCordon(cordon),
    });
    this.objeto({
      x: CANDIL.x + 6,
      y: 210,
      ancho: 120,
      alto: 220,
      desde: CANDIL.x - 50,
      alUsar: () => this.tocarCandil(),
    });
    this.objeto({
      x: MESA.x,
      y: MESA.y + 22,
      ancho: 330,
      alto: 130,
      desde: MESA.x - 60,
      alUsar: () => this.tocarMesa(),
      con: { patron: () => this.cortar(), pano: () => this.cortar() },
    });
    this.objeto({
      x: MAQUINA.x,
      y: MAQUINA.y,
      ancho: 130,
      alto: 200,
      desde: MAQUINA.x - 90,
      alUsar: () => this.tocarMaquina(),
      con: { retal: () => this.coserRemiendo() },
    });
    this.objeto({
      x: CURTIDORA.fuera,
      y: 420,
      ancho: 120,
      alto: 200,
      desde: CURTIDORA.fuera + 110,
      alUsar: () => this.hablar(),
    });
  }

  /** Darle el retal a Carcoma es pedirle a la Curtidora que se lo cosa. */
  protected override dar(util: Util, quien: IdCompanero): (() => Promise<void>) | null {
    if (util === 'retal' && quien === 'carcoma') return () => this.coserRemiendo();
    return super.dar(util, quien);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.nube.actualizar(delta);
  }

  protected override async alEntrar(): Promise<void> {
    if (!toca(this.partida, 'cortina')) return;
    await this.esperar(300);
    await this.revolver();
  }

  protected override siguiente(): { x: number; y: number } | null {
    const { partida } = this;
    if (toca(partida, 'cortina')) {
      return this.cerrada ? { x: CANDIL.x, y: CANDIL.llama } : { x: CORDON.x, y: 280 };
    }
    if (toca(partida, 'farol')) return GANCHO;
    if (toca(partida, 'parche') || toca(partida, 'retal')) return MESA;
    if (toca(partida, 'remiendo') && lugarDe(partida, 'remiendo') === 'curtiduria') return MAQUINA;
    return null;
  }

  /** La cortina se mueve sola: está llena de alas. */
  private async revolver(): Promise<void> {
    sonido.efecto('aleteo');
    this.tweens.add({
      targets: this.cortina,
      scaleX: 1.09 / DENSIDAD,
      angle: { from: -1.4, to: 1.4 },
      duration: 90,
      yoyo: true,
      repeat: 4,
      onComplete: () => this.cortina.setAngle(0),
    });
    this.nube.setPosition(ALCOBA.x, 320).setVisible(true).setAlpha(1);
    await this.esperar(620);
    this.tweens.add({ targets: this.nube, alpha: 0, duration: 380 });
    await this.esperar(400);
    this.nube.setVisible(false).setAlpha(1);
  }

  private async tocarAlcoba(): Promise<void> {
    if (!hecho(this.partida, 'cortina')) {
      this.afinador.actuar();
      await this.esperar(160);
      await this.revolver();
      this.afinador.perderGorro();
      await this.esperar(1100);
      this.pensar(['polillas', 'lampara'], 2400);
      return;
    }
    if (!toca(this.partida, 'farol')) return;
    this.afinador.actuar();
    await this.esperar(160);
    this.farol.setVisible(false);
    this.progresar(completar(this.partida, 'farol'));
    await this.recoger('farol', GANCHO.x, GANCHO.y);
  }

  private async tirarCordon(cordon: Imagen): Promise<void> {
    this.afinador.actuar();
    this.tweens.add({ targets: cordon, y: CORDON.y + 22, duration: 130, yoyo: true });
    await this.esperar(160);
    this.cerrada = !this.cerrada;
    sonido.efecto('valvula');
    this.tweens.add({
      targets: this.trampa,
      angle: this.cerrada ? 0 : TRAMPA.abierta,
      duration: 460,
      ease: this.cerrada ? 'Quad.in' : 'Bounce.out',
    });
    await this.esperar(440);
    sonido.efecto('golpeSeco');
    await this.alumbrar();
  }

  private async tocarCandil(): Promise<void> {
    this.afinador.actuar();
    await this.esperar(160);
    this.encendido = !this.encendido;
    sonido.efecto(this.encendido ? 'farol' : 'apagon');
    cambiarPieza(this.candil, this.encendido ? 'candil_si' : 'candil_no');
    await this.alumbrar();
  }

  /** Luz de la sala según la trampilla y el candil. Las polillas van a la que brille más. */
  private async alumbrar(): Promise<void> {
    const oscuro = this.cerrada ? (this.encendido ? 0.3 : 0.62) : 0;
    this.tweens.add({ targets: this.sombra, alpha: oscuro, duration: 300 });
    this.tweens.add({ targets: this.rayo, alpha: this.cerrada ? 0 : 0.5, duration: 300 });
    this.tweens.add({
      targets: this.luzCandil,
      alpha: this.encendido ? (this.cerrada ? 0.75 : 0.25) : 0,
      duration: 300,
    });
    await this.esperar(320);
    if (hecho(this.partida, 'cortina') || !this.encendido) return;
    if (this.cerrada) {
      await this.levantarCortina();
      return;
    }
    // De día, una llama tan pequeña no las convence.
    await this.revolver();
  }

  /** Todas a la vez dejan la cortina, que no era una cortina, y detrás estaba la Curtidora. */
  private async levantarCortina(): Promise<void> {
    this.progresar(completar(this.partida, 'cortina'));
    this.nube.setPosition(ALCOBA.x, 310).setVisible(true);
    this.nube.ensanchar(130, 100);
    sonido.efecto('aleteo');
    this.tweens.add({ targets: this.cortina, alpha: 0, duration: 700 });
    await this.esperar(500);
    sonido.efecto('aleteo');
    this.nube.ensanchar(60, 900);
    await this.nube.volar(CANDIL.x, CANDIL.llama, 1100);
    sonido.efecto('aleteo');
    await this.esperar(500);
    // Ella abre la trampilla y las echa a la calle.
    this.tweens.add({
      targets: this.curtidora,
      x: CURTIDORA.fuera,
      y: CURTIDORA.suelo,
      duration: 900,
      ease: 'Sine.inOut',
    });
    await this.esperar(950);
    this.tweens.add({ targets: this.curtidora, y: '-=20', duration: 140, yoyo: true });
    sonido.efecto('palmada');
    this.cerrada = false;
    this.encendido = false;
    cambiarPieza(this.candil, 'candil_no');
    this.tweens.add({
      targets: this.trampa,
      angle: TRAMPA.abierta,
      duration: 460,
      ease: 'Bounce.out',
    });
    await this.alumbrar();
    sonido.efecto('aleteo');
    await this.nube.volar(676, -90, 900);
    this.nube.setVisible(false);
    sonido.efecto('acierto');
    await this.esperar(300);
  }

  /** Enseña lo que necesita: el patrón que cortaba para los fuelles. */
  private async hablar(): Promise<void> {
    if (!hecho(this.partida, 'cortina') || reunidos(this.partida)) return;
    this.tweens.add({ targets: this.curtidora, angle: 5, duration: 130, yoyo: true, repeat: 1 });
    sonido.efecto('tijera');
    await this.esperar(300);
    if (hecho(this.partida, 'parche')) return;
    this.pensar(hecho(this.partida, 'patron') ? ['patron', 'cuero'] : ['patron'], 2600);
  }

  private async tocarMesa(): Promise<void> {
    this.afinador.actuar();
    if (toca(this.partida, 'retal')) {
      this.retal.setVisible(false);
      this.progresar(completar(this.partida, 'retal'));
      await this.recoger('retal', this.retal.x, this.retal.y);
      return;
    }
    sonido.efecto('golpeSeco');
    await this.esperar(250);
    if (toca(this.partida, 'parche')) await this.cortar();
    else if (!hecho(this.partida, 'cortina')) this.pensar(['polillas'], 2200);
    else if (!hecho(this.partida, 'patron')) this.pensar(['patron'], 2200);
  }

  private async cortar(): Promise<void> {
    if (!toca(this.partida, 'parche')) return this.tocarMesa();
    this.empunar(null);
    if (!(await cortarCuero(this, this.mesa, tiene(this.partida, 'pano')))) return;
    this.progresar(completar(this.partida, 'parche'));
    sonido.efecto('victoria');
    await this.recoger('parche', MESA.x, MESA.y - 10);
    // De lo que sobra aún se puede sacar algo.
    this.retal.setVisible(true);
  }

  private async tocarMaquina(): Promise<void> {
    this.afinador.actuar();
    sonido.efecto('tictac');
    await this.esperar(300);
    if (toca(this.partida, 'remiendo') && lugarDe(this.partida, 'remiendo') === 'curtiduria') {
      this.pensar(['retal', 'carcoma'], 2400);
    }
  }

  /** La Curtidora le pone un remiendo a Carcoma, que ya no pierde aire. */
  private async coserRemiendo(): Promise<void> {
    if (!toca(this.partida, 'remiendo') || lugarDe(this.partida, 'remiendo') !== 'curtiduria') {
      return this.tocarMaquina();
    }
    const carcoma = this.mandar('carcoma');
    this.empunar(null);
    void this.adelantar(carcoma, MAQUINA.x - 10, 520);
    this.tweens.add({ targets: this.curtidora, x: MAQUINA.x - 150, duration: 1100 });
    await this.esperar(1150);
    for (let i = 0; i < 4; i++) {
      sonido.efecto('tictac');
      this.tweens.add({ targets: this.curtidora, y: '-=8', duration: 90, yoyo: true });
      await this.esperar(260);
    }
    this.progresar(completar(this.partida, 'remiendo'));
    if (carcoma instanceof Criatura) carcoma.remendar();
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    this.destellar(carcoma.x, carcoma.y - 80, 150);
    await this.esperar(900);
    carcoma.mostrar('afinada');
    sonido.efecto('victoria');
    this.tweens.add({ targets: this.curtidora, x: CURTIDORA.fuera, duration: 1300 });
    await this.esperar(900);
    this.licenciar('carcoma');
  }
}
