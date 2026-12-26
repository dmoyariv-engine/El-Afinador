import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { elegirDestino } from '../graficos/Eleccion';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { pieza } from '../graficos/piezas';
import { montarPuente } from '../graficos/puente';
import { Zancuda } from '../graficos/Zancuda';
import { decidir, superada } from '../logica/partida';
import { Exploracion, type Llegada } from './Exploracion';

/** Hasta aquí se puede caminar mientras Zancuda corta el paso. */
const PASO_CORTADO = 480;
const ORILLA = 880;
const VACIO = 1028;

/** Pantalla 4, arriba: el combate 2 y la segunda decisión. */
export class Puente extends Exploracion {
  private tablero!: Phaser.GameObjects.Image;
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
    const { etapa, zancuda } = this.partida;
    this.tablero = montarPuente(this, this.partida);
    this.limites = [130, zancuda ? ORILLA : PASO_CORTADO];
    if (zancuda === 'seQueda') {
      this.zancuda = new Zancuda(this, VACIO, SUELO, 'puente');
      this.pasearVecinos();
    } else if (!zancuda) {
      const pose = etapa === 'zancuda' ? 'oculto' : 'afinada';
      this.zancuda = new Zancuda(this, SITIO_RIVAL, SUELO, pose);
      if (etapa === 'zancuda') {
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
    if (superada(this.partida, 'decisionZancuda')) this.abrirSalida();
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.zancuda && !this.companeros.includes(this.zancuda)) this.zancuda.actualizar(delta);
  }

  protected override async alEntrar(): Promise<void> {
    if (this.partida.etapa === 'zancuda') {
      if (this.recienLlegado) await this.caerDelTecho();
      else this.mano.señalar({ x: SITIO_RIVAL, y: SUELO - 170 });
    }
    if (this.partida.etapa === 'decisionZancuda') await this.elegir();
  }

  private async caerDelTecho(): Promise<void> {
    const zancuda = this.zancuda!;
    zancuda.setY(-60);
    await this.esperar(400);
    this.tweens.add({ targets: zancuda, y: SUELO, duration: 420, ease: 'Quad.in' });
    await this.esperar(430);
    zancuda.mostrar('embestir');
    sonido.efecto('despertar');
    this.cameras.main.shake(450, 0.008);
    this.afinador.recibirGolpe();
    await this.esperar(1100);
    zancuda.mostrar('oculto');
    await this.esperar(500);
    await this.combatir('zancuda');
  }

  private async elegir(): Promise<void> {
    await this.esperar(500);
    const elegido = await elegirDestino(this, 'zancuda');
    this.progresar(decidir(this.partida, 'zancuda', elegido));
    await this.esperar(800);
    const zancuda = this.zancuda!;
    this.tweens.add({ targets: zancuda, x: VACIO, duration: 1100, ease: 'Sine.inOut' });
    await this.esperar(1100);
    zancuda.mostrar('puente');
    await this.esperar(350);
    // En los dos casos baja el puente; cambia lo que hace después.
    sonido.efecto('porton');
    this.tweens.add({ targets: this.tablero, angle: 0, duration: 900, ease: 'Bounce.out' });
    await this.esperar(950);
    sonido.efecto('victoria');
    if (elegido === 'seQueda') {
      this.pasearVecinos();
      await this.esperar(900);
    } else {
      zancuda.mostrar('afinada');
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
    });
  }

  private async cruzar(): Promise<void> {
    this.afinador.andar();
    this.tweens.add({ targets: this.afinador, y: SUELO + 6, x: 930, duration: 420 });
    await this.esperar(430);
    // La cámara del registro llega en la fase 4; por ahora la salida lleva al inicio.
    await this.salir('derecha', 'inicio');
  }
}
