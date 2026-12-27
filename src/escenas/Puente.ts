import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { elegir } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { DENSIDAD, pieza } from '../graficos/piezas';
import { montarPuente, type DecoradoPuente } from '../graficos/puente';
import { Zancuda } from '../graficos/Zancuda';
import { completar, decidir, hecho, toca, tocaDecidir } from '../logica/partida';
import { Exploracion, type Llegada } from './Exploracion';

/** Hasta aquí se puede caminar mientras Zancuda corta el paso. */
const PASO_CORTADO = 480;
const ORILLA = 880;
const VACIO = 1028;

/** Pantalla 4, arriba: el combate 2 y la segunda decisión. */
export class Puente extends Exploracion {
  private decorado!: DecoradoPuente;
  private zancuda: Zancuda | null = null;
  private recienLlegado = false;

  constructor() {
    super('Puente');
  }

  override init(datos: Llegada): void {
    super.init(datos);
    this.recienLlegado = datos.por !== 'dentro';
    this.zancuda = null;
  }

  protected override montar(): void {
    const { zancuda } = this.partida;
    this.decorado = montarPuente(this, this.partida);
    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () => this.trepar(false, 'pasarela'),
    });
    this.limites = [130, zancuda ? ORILLA : PASO_CORTADO];
    if (zancuda === 'seQueda') {
      this.zancuda = new Zancuda(this, VACIO, SUELO, 'puente');
      this.pasearVecinos();
    } else if (!zancuda) {
      const porAfinar = toca(this.partida, 'zancuda');
      const pose = porAfinar ? 'oculto' : 'afinada';
      this.zancuda = new Zancuda(this, SITIO_RIVAL, SUELO, pose);
      if (porAfinar) {
        this.objeto({
          x: SITIO_RIVAL,
          y: SUELO - 150,
          ancho: 240,
          alto: 300,
          desde: PASO_CORTADO,
          alUsar: () => this.combatir('zancuda'),
        });
      }
    }
    if (zancuda) this.abrirSalida();
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.zancuda && !this.companeros.includes(this.zancuda)) this.zancuda.actualizar(delta);
  }

  protected override async alEntrar(): Promise<void> {
    if (toca(this.partida, 'zancuda')) {
      if (this.recienLlegado) await this.caerDelTecho();
      else this.mano.señalar({ x: SITIO_RIVAL, y: SUELO - 170 });
    }
    if (tocaDecidir(this.partida, 'zancuda')) await this.decidirZancuda();
  }

  private async caerDelTecho(): Promise<void> {
    const zancuda = this.zancuda!;
    zancuda.setY(-60);
    await this.esperar(400);
    this.tweens.add({ targets: zancuda, y: SUELO, duration: 420, ease: 'Quad.in' });
    await this.esperar(430);
    zancuda.mostrar('embestir');
    sonido.efecto('despertar');
    sacudir(this, 450, 0.008);
    this.afinador.recibirGolpe();
    await this.esperar(1100);
    zancuda.mostrar('oculto');
    await this.esperar(500);
    await this.combatir('zancuda');
  }

  private async decidirZancuda(): Promise<void> {
    await this.esperar(500);
    const elegido = await elegir(this, 'zancuda');
    this.progresar(decidir(this.partida, 'zancuda', elegido));
    await this.esperar(800);
    const zancuda = this.zancuda!;
    if (elegido === 'seQueda') {
      this.tweens.add({ targets: zancuda, x: VACIO, duration: 1100, ease: 'Sine.inOut' });
      await this.esperar(1100);
      zancuda.mostrar('puente');
      await this.esperar(350);
      sonido.efecto('porton');
      this.tweens.add({
        targets: this.decorado.tablero,
        angle: 0,
        duration: 900,
        ease: 'Bounce.out',
      });
      await this.esperar(950);
      sonido.efecto('victoria');
      this.pasearVecinos();
      await this.esperar(900);
    } else {
      // El puente se queda sin nadie que lo baje: habrá que llegar por otro lado.
      sonido.efecto('victoria');
      this.tweens.add({
        targets: zancuda,
        x: this.afinador.x + 200,
        y: this.afinador.y - 14,
        scale: 0.5,
        duration: 1100,
        ease: 'Sine.inOut',
      });
      await this.esperar(1150);
      this.acompanar(zancuda);
    }
    this.limites = [130, ORILLA];
    this.abrirSalida();
  }

  /** Con el puente en buenas manos, los vecinos vuelven a cruzar. */
  private pasearVecinos(): void {
    (['paseante_a', 'paseante_b', 'paseante_c'] as const).forEach((nombre, i) => {
      const vecino = pieza(this, 1240, SUELO - 4, nombre);
      const ancho = vecino.scaleX;
      vecino.scaleX = -ancho;
      this.tweens.add({
        targets: vecino,
        angle: { from: -5, to: 5 },
        duration: 170,
        yoyo: true,
        repeat: -1,
      });
      this.tweens.add({
        targets: vecino,
        x: 640 - i * 60,
        duration: 6800,
        delay: 300 + i * 1500,
        yoyo: true,
        hold: 900,
        repeat: -1,
        onYoyo: () => vecino.setScale(ancho, vecino.scaleY),
        onRepeat: () => vecino.setScale(-ancho, vecino.scaleY),
      });
    });
  }

  private abrirSalida(): void {
    this.objeto({
      x: 1208,
      y: 380,
      ancho: 140,
      alto: 240,
      desde: ORILLA,
      alUsar: () => this.cruzar(),
      con: { manivela: () => this.abrirReja() },
    });
  }

  private async pasarPuente(): Promise<void> {
    this.afinador.andar();
    this.tweens.add({ targets: this.afinador, y: SUELO + 6, x: 930, duration: 420 });
    await this.esperar(430);
  }

  private async cruzar(): Promise<void> {
    if (this.partida.zancuda !== 'seQueda' || !hecho(this.partida, 'puerta')) {
      // Con el puente en alto no hay paso; con él bajado, falta abrir la reja.
      sonido.efecto('golpeSeco');
      this.pensar(this.dibujosPista(0), 2600);
      await this.esperar(300);
      return;
    }
    await this.pasarPuente();
    await this.salir('derecha', 'camara');
  }

  private async abrirReja(): Promise<void> {
    if (!toca(this.partida, 'puerta')) return this.cruzar();
    await this.pasarPuente();
    this.limites = [130, 1120];
    await this.caminar(1120);
    this.empunar(null);
    this.progresar(completar(this.partida, 'puerta'));
    const manivela = pieza(this, 1208, 396, 'manivela').setScale(1.2 / DENSIDAD);
    this.tweens.add({ targets: manivela, angle: 1080, duration: 1500, ease: 'Sine.inOut' });
    for (let i = 0; i < 3; i++) {
      sonido.efecto('valvula');
      await this.esperar(300);
    }
    sonido.efecto('porton');
    const reja = this.decorado.reja!;
    const { width, height } = reja;
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 1100,
      onUpdate: (tween) => {
        const subida = tween.getValue() ?? 1;
        reja.setY(500 - 200 * subida).setCrop(0, height * subida, width, height);
      },
      onComplete: () => reja.setVisible(false),
    });
    await this.esperar(1200);
    sonido.efecto('victoria');
    await this.esperar(500);
    await this.salir('derecha', 'camara');
  }
}
