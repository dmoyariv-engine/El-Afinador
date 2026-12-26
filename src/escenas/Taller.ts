import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Criatura } from '../graficos/Criatura';
import { elegirDestino } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import {
  abrirCajon,
  CAJON_DIAPASON,
  montarTaller,
  type Taller as Decorado,
} from '../graficos/taller';
import { completar, decidir, superada } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

const FRAGUA = { x: 836, tamano: 0.75 };
/** Hasta aquí se puede caminar mientras Carcoma tapa el paso. */
const PASO_CORTADO = 500;

/** Pantalla 2: el diapasón, el combate 1 y la primera decisión. */
export class Taller extends Exploracion {
  private decorado!: Decorado;
  private carcoma!: Criatura;
  private zonaCarcoma: Phaser.GameObjects.Zone | null = null;
  private ronquido = 0;

  constructor() {
    super('Taller');
  }

  protected override montar(): void {
    this.ronquido = 0;
    this.zonaCarcoma = null;
    this.decorado = montarTaller(this, this.partida);
    const { etapa, carcoma } = this.partida;
    if (!superada(this.partida, 'decision')) this.limites = [130, PASO_CORTADO];

    const pose = { cajon: 'dormida', carcoma: 'oculto' } as const;
    if (carcoma !== 'acompana') {
      const quieta = etapa === 'cajon' || etapa === 'carcoma' ? pose[etapa] : 'afinada';
      this.carcoma = new Criatura(this, SITIO_RIVAL, SUELO, quieta);
    }
    if (carcoma === 'seQueda') {
      this.carcoma.setPosition(FRAGUA.x, SUELO).setScale(-FRAGUA.tamano, FRAGUA.tamano);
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
    if (etapa === 'cajon') this.temblar(this.decorado.cajones[CAJON_DIAPASON]!);
    this.objeto({
      x: 690,
      y: 200,
      ancho: 440,
      alto: 190,
      desde: 480,
      alUsar: () => this.mirarMural(),
    });
    if (carcoma !== 'acompana') this.situarZonaCarcoma();
    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () => this.salir('izquierda', 'llegada'),
    });
    if (superada(this.partida, 'decision')) this.abrirSalida();
  }

  protected override async alEntrar(): Promise<void> {
    if (this.partida.etapa === 'decision') await this.elegir();
    if (this.partida.etapa === 'carcoma') this.mano.señalar({ x: SITIO_RIVAL, y: SUELO - 110 });
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.partida.carcoma !== 'acompana') this.carcoma.actualizar(delta);
    if (this.partida.etapa !== 'cajon') return;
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
    });
  }

  private abrirSalida(): void {
    this.objeto({
      x: 1196,
      y: 380,
      ancho: 140,
      alto: 240,
      desde: 1190,
      alUsar: () => this.salir('derecha', 'galeria'),
    });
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
    if (i === CAJON_DIAPASON && this.partida.etapa === 'cajon') {
      await this.cogerDiapason(cajon);
      return;
    }
    // Los demás solo guardan polvo.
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
    this.cameras.main.shake(500, 0.006);
    this.afinador.recibirGolpe();
    await this.esperar(1000);
    this.carcoma.mostrar('oculto');
    await this.esperar(700);
    await this.combatir('carcoma');
  }

  private async tocarCarcoma(): Promise<void> {
    this.afinador.actuar();
    if (this.partida.etapa === 'carcoma') {
      await this.combatir('carcoma');
      return;
    }
    if (this.partida.etapa === 'cajon') {
      // Está profundamente dormida: solo resopla.
      sonido.efecto('ronquido');
      this.carcoma.mostrar('inflarse');
      await this.esperar(500);
      this.carcoma.mostrar('dormida');
    } else {
      sonido.efecto('acierto');
    }
    await this.esperar(400);
  }

  private async mirarMural(): Promise<void> {
    sonido.efecto('mural');
    const luz = resplandor(this, 690, 230, 280).setAlpha(0);
    this.tweens.add({
      targets: luz,
      alpha: 0.55,
      duration: 450,
      yoyo: true,
      onComplete: () => luz.destroy(),
    });
    await this.esperar(900);
  }

  /** Dos viñetas: Carcoma se queda en la fragua o se marcha con el afinador. */
  private async elegir(): Promise<void> {
    await this.esperar(500);
    const elegido = await elegirDestino(this, 'carcoma');
    this.progresar(decidir(this.partida, 'carcoma', elegido));
    await this.esperar(800);
    if (elegido === 'seQueda') await this.encenderFragua();
    else await this.encoger();
    this.limites = [130, 1190];
    this.abrirSalida();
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
    this.situarZonaCarcoma();
    this.soplarSiempre();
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
    this.acompanar(this.carcoma);
    await this.esperar(800);
  }
}
