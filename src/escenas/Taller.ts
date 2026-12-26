import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Destino } from '../datos/aventura';
import { Criatura } from '../graficos/Criatura';
import { SUELO } from '../graficos/escenario';
import { ALTO, ANCHO, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import {
  abrirCajon,
  CAJON_DIAPASON,
  montarTaller,
  SITIO_CARCOMA,
  type Taller as Decorado,
} from '../graficos/taller';
import { zonaTactil } from '../graficos/zona';
import { completar, decidir, superada } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

const FRAGUA = { x: 836, tamano: 0.75 };
const OPCIONES: readonly { readonly destino: Destino; readonly x: number }[] = [
  { destino: 'seQueda', x: 372 },
  { destino: 'acompana', x: 908 },
];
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
      this.carcoma = new Criatura(this, SITIO_CARCOMA, SUELO, quieta);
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
    if (this.partida.etapa === 'carcoma') this.mano.señalar({ x: SITIO_CARCOMA, y: SUELO - 110 });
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
      // La galería llega en la fase 3; por ahora la salida lleva al inicio.
      alUsar: () => this.salir('derecha', 'inicio'),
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
    const luz = resplandor(this, cajon.x, cajon.y, 130).setAlpha(0.8);
    const diapason = pieza(this, cajon.x, cajon.y, 'diapason');
    this.tweens.add({ targets: luz, y: 250, duration: 700, ease: 'Back.out' });
    this.tweens.add({
      targets: diapason,
      y: 280,
      scale: 1.7 / DENSIDAD,
      duration: 700,
      ease: 'Back.out',
    });
    await this.esperar(750);

    sonido.efecto('diapason');
    this.tweens.add({ targets: diapason, x: 313, duration: 30, yoyo: true, repeat: 30 });
    for (let i = 0; i < 3; i++) {
      this.onda(cajon.x, 220);
      await this.esperar(330);
    }
    this.progresar(completar(this.partida, 'cajon'));
    this.tweens.add({ targets: luz, alpha: 0, duration: 300 });
    this.tweens.add({
      targets: diapason,
      ...this.afinador.sitioCaja,
      scale: 1 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
    });
    await this.esperar(440);
    diapason.destroy();
    this.afinador.llevarDiapason();
    await this.despertar();
  }

  private async despertar(): Promise<void> {
    this.afinador.mirarA(SITIO_CARCOMA);
    await this.esperar(350);
    this.carcoma.mostrar('chirriar');
    sonido.efecto('despertar');
    this.cameras.main.shake(500, 0.006);
    this.afinador.recibirGolpe();
    await this.esperar(1000);
    this.carcoma.mostrar('oculto');
    await this.esperar(700);
    await this.combatir();
  }

  private async combatir(): Promise<void> {
    this.cameras.main.fadeOut(300, 20, 16, 13);
    await this.esperar(320);
    this.scene.start('Combate', { partida: this.partida });
  }

  private async tocarCarcoma(): Promise<void> {
    this.afinador.actuar();
    if (this.partida.etapa === 'carcoma') {
      await this.combatir();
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
    const sombra = this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.72).setAlpha(0);
    this.tweens.add({ targets: sombra, alpha: 1, duration: 300 });
    const vinetas = OPCIONES.map(({ destino, x }, i) => {
      const vineta = pieza(this, x, 360, `vineta_${destino}`).setScale(0);
      this.tweens.add({
        targets: vineta,
        scale: 1.15 / DENSIDAD,
        delay: 250 + i * 180,
        duration: 420,
        ease: 'Back.out',
      });
      return vineta;
    });
    // No se elige hasta ver las dos: la decisión no se puede deshacer.
    await this.esperar(1000);
    const elegido = await this.tocarOpcion();
    sonido.efecto('acierto');
    vinetas.forEach((vineta, i) => {
      const elegida = OPCIONES[i]!.destino === elegido;
      this.tweens.add({
        targets: vineta,
        alpha: 0,
        scale: (elegida ? 1.5 : 0.8) / DENSIDAD,
        delay: elegida ? 350 : 0,
        duration: 350,
        onComplete: () => vineta.destroy(),
      });
    });
    this.tweens.add({ targets: sombra, alpha: 0, delay: 350, duration: 400 });
    this.progresar(decidir(this.partida, elegido));
    await this.esperar(800);
    if (elegido === 'seQueda') await this.encenderFragua();
    else await this.encoger();
    this.limites = [130, 1190];
    this.abrirSalida();
  }

  private tocarOpcion(): Promise<Destino> {
    return new Promise((resolver) => {
      const zonas = OPCIONES.map(({ destino, x }) =>
        zonaTactil(this, x, 360, 440, 350).once(Phaser.Input.Events.POINTER_UP, () => {
          for (const zona of zonas) zona.destroy();
          resolver(destino);
        }),
      );
    });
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

  private onda(x: number, y: number): void {
    const circulo = this.add.circle(x, y, 40).setStrokeStyle(5, 0xf3e2b8);
    this.tweens.add({
      targets: circulo,
      scale: 7,
      alpha: 0,
      duration: 900,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }
}
