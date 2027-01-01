import { sonido } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import { sacudir } from '../graficos/efectos';
import { elegir } from '../graficos/Eleccion';
import { pasearVecinos, SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { DENSIDAD, pieza } from '../graficos/piezas';
import { montarPuente, type DecoradoPuente } from '../graficos/puente';
import { Zancuda } from '../graficos/Zancuda';
import { completar, decidir, hecho, toca, tocaDecidir } from '../logica/partida';
import { Exploracion, type Llegada, type Maestro } from './Exploracion';

/** Hasta aquí se puede caminar mientras Zancuda corta el paso. */
const PASO_CORTADO = 480;
const ORILLA = 880;
const VACIO = 1028;

/** Puente: el combate 2 y la segunda decisión. Hasta que Zancuda despierta en los tejados no hay nadie. */
export class Puente extends Exploracion {
  private decorado!: DecoradoPuente;
  private zancuda: Zancuda | null = null;
  private recienLlegado = false;

  constructor() {
    super('Puente', ['fondo_puente']);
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
      alUsar: () => this.irsePor('izquierda', 'pasarela'),
      a: 'pasarela',
      pasa: true,
    });
    this.limites = [130, ORILLA];
    if (zancuda === 'seQueda') {
      this.zancuda = new Zancuda(this, VACIO, SUELO, 'puente');
      if (hecho(this.partida, 'compas')) this.zancuda.aplomar();
      this.pasear();
      this.objeto({
        x: VACIO,
        y: SUELO - 300,
        ancho: 170,
        alto: 220,
        desde: ORILLA - 130,
        alUsar: () => this.saludarZancuda(),
        con: { plomada: () => this.ponerPlomada() },
      });
    } else if (!zancuda && hecho(this.partida, 'farola')) {
      this.limites = [130, PASO_CORTADO];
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
    if (zancuda || !this.zancuda) this.abrirSalida();
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.zancuda && !this.companeros.includes(this.zancuda)) this.zancuda.actualizar(delta);
  }

  protected override maestro(habilidad: Habilidad): Maestro | null {
    const { zancuda } = this;
    if (habilidad !== 'zancada' || !zancuda) return null;
    return {
      x: zancuda.x,
      y: SUELO - 250,
      gesto: () => {
        zancuda.mostrar('embestir');
        sonido.efecto('zancada');
        this.time.delayedCall(900, () => zancuda.mostrar('afinada'));
      },
    };
  }

  protected override async alEntrar(): Promise<void> {
    if (toca(this.partida, 'zancuda')) {
      if (this.recienLlegado) await this.caerDelTecho();
      else this.sugerir({ x: SITIO_RIVAL, y: SUELO - 170 });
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
      this.pasear();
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
  private pasear(): void {
    pasearVecinos(this, 1240, 640, SUELO - 4);
  }

  private abrirSalida(): void {
    this.objeto({
      x: 1208,
      y: 380,
      ancho: 140,
      alto: 240,
      desde: ORILLA,
      alUsar: () => this.cruzar(),
      a: 'camara',
      con: { manivela: () => this.abrirReja() },
    });
  }

  /** Desde lo alto no se le puede dar nada en mano: se le lanza. */
  private async ponerPlomada(): Promise<void> {
    if (!toca(this.partida, 'compas')) return this.saludarZancuda();
    await this.colgarPlomada(this.zancuda!);
    this.zancuda!.mostrar('puente');
  }

  private async saludarZancuda(): Promise<void> {
    if (toca(this.partida, 'compas')) this.pensar(['plomada', 'zancuda'], 2200);
    sonido.efecto('golpeSeco');
    await this.afinador.hacer('saludo');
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
    await this.durante(1100, (t) => reja.setY(500 - 200 * t).setCrop(0, height * t, width, height));
    reja.setVisible(false);
    sonido.efecto('victoria');
    await this.esperar(500);
    await this.salir('derecha', 'camara');
  }
}
