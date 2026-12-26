import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { montarNido } from '../graficos/camara';
import { Criatura } from '../graficos/Criatura';
import { polvo, SUELO } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { medallasFinales } from '../graficos/medallas';
import { ALTO, ANCHO, DENSIDAD, encuadrar, pieza, resplandor } from '../graficos/piezas';
import { Zancuda } from '../graficos/Zancuda';
import { desenlace, type Final as NombreFinal, type Partida } from '../logica/partida';
import { terminar } from '../movil/guardado';
import type { Companero } from './Exploracion';

const CAMINO = 640;
const DURACION = 9500;
const TUBOS = Array.from({ length: 11 }, (_, i) => ({ x: 330 + i * 62, y: 20 + Math.abs(i - 5) * 24 }));
const VENTANAS = [90, 1190].flatMap((x) =>
  [
    [-27, 157],
    [29, 167],
    [-27, 257],
    [29, 265],
  ].map(([dx, y]) => [x + dx!, y!] as const),
);

/** Los finales: la misma plaza, distinta según lo que se ha ido decidiendo. */
export class Final extends Phaser.Scene {
  private partida!: Partida;
  private criaturas: Companero[] = [];

  constructor() {
    super('Final');
  }

  init({ partida }: { readonly partida: Partida }): void {
    this.partida = partida;
    this.criaturas = [];
  }

  create(): void {
    const { partida } = this;
    const final = desenlace(partida);
    encuadrar(this);
    sonido.musica(null);
    pieza(this, 0, 0, 'fondo_final');
    this.encenderVentanas(final);
    this.vestirPlaza(final);
    if (final === 'silencio') this.callar();
    else this.sonar(final);
    this.colocarVecinos(final);
    this.colocarCriaturas();
    this.marcharse();
    polvo(this);
    terminar(final);
    this.cameras.main.fadeIn(900, 20, 16, 13);
    this.time.delayedCall(DURACION, () => this.cerrar(final));
  }

  override update(_tiempo: number, delta: number): void {
    for (const criatura of this.criaturas) criatura.actualizar(delta);
  }

  /** Hay luz en las casas si la fragua está encendida, y calor si les llega el vapor. */
  private encenderVentanas(final: NombreFinal): void {
    const { carcoma, vapor } = this.partida;
    const cuantas = (carcoma === 'seQueda' ? 5 : 0) + (vapor === 'casas' ? 3 : 0);
    VENTANAS.slice(0, final === 'concierto' ? Math.max(cuantas, 3) : cuantas).forEach(
      ([x, y], i) => {
        const luz = pieza(this, x, y, 'ventana_luz').setAlpha(0);
        this.tweens.add({ targets: luz, alpha: 1, delay: 900 + i * 260, duration: 300 });
      },
    );
    if (vapor === 'casas') for (const x of [70, 1210]) this.humear(x, 30, 700);
  }

  private humear(x: number, y: number, frequency: number): void {
    this.add.particles(x, y, 'vapor', {
      lifespan: 2400,
      frequency,
      speedY: { min: -46, max: -30 },
      speedX: { min: -8, max: 14 },
      scale: { start: 0.45 / DENSIDAD, end: 1.7 / DENSIDAD },
      alpha: { start: 0.6, end: 0 },
    });
  }

  private vestirPlaza(final: NombreFinal): void {
    const penumbra = { concierto: 0, banda: 0.34, silencio: 0.46 }[final];
    const color = final === 'silencio' ? 0x101a26 : 0x120c07;
    if (penumbra) this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, color, penumbra);
  }

  /** El órgano toca la melodía del mural: cada nota sale por un tubo. */
  private sonar(final: NombreFinal): void {
    const suave = final === 'banda';
    this.time.delayedCall(900, () => sonido.concierto());
    this.time.addEvent({
      delay: 420,
      startAt: 0,
      repeat: 17,
      callback: () => {
        const { x, y } = Phaser.Utils.Array.GetRandom(TUBOS);
        const luz = resplandor(this, x, y + 60, suave ? 90 : 150).setAlpha(suave ? 0.4 : 0.8);
        const aire = pieza(this, x, y, 'vapor');
        this.tweens.add({ targets: luz, alpha: 0, duration: 700, onComplete: () => luz.destroy() });
        this.tweens.add({
          targets: aire,
          y: y - 80,
          scale: 1.7 / DENSIDAD,
          alpha: 0,
          duration: 1000,
          onComplete: () => aire.destroy(),
        });
      },
    });
    if (this.partida.vapor === 'organo') for (const { x, y } of TUBOS) this.humear(x, y, 900);
  }

  /** Sin órgano solo se oye a los polluelos. */
  private callar(): void {
    this.time.addEvent({
      delay: 1700,
      repeat: 4,
      callback: () => sonido.efecto('polluelo'),
    });
  }

  private colocarVecinos(final: NombreFinal): void {
    const { zancuda, vapor } = this.partida;
    const nombres = ['paseante_a', 'paseante_b', 'paseante_c'] as const;
    // Con el puente bajado vuelven los del otro lado; con calor en casa, salen todos a la plaza.
    const cuantos = 2 + (zancuda === 'seQueda' ? 3 : 0) + (vapor === 'casas' ? 2 : 0);
    for (let i = 0; i < cuantos; i++) {
      const x = 330 + (i * 620) / Math.max(cuantos - 1, 1);
      const vecino = pieza(this, x, SUELO + 36 + (i % 2) * 24, nombres[i % 3]!);
      vecino.setScale(((i % 2 ? -1 : 1) * 1.25) / DENSIDAD, 1.25 / DENSIDAD);
      const baila = final === 'concierto';
      this.tweens.add({
        targets: vecino,
        y: vecino.y - (baila ? 26 : 3),
        angle: baila ? { from: -10, to: 10 } : 0,
        duration: baila ? 260 + (i % 3) * 30 : 900,
        delay: i * 70,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
  }

  /** Cada criatura que se quedó tiene su sitio en la plaza. */
  private colocarCriaturas(): void {
    const { carcoma, zancuda, nido } = this.partida;
    if (carcoma === 'seQueda') {
      this.criaturas.push(new Criatura(this, 210, SUELO + 20, 'afinada').setScale(-0.6, 0.6));
    }
    if (zancuda === 'seQueda') {
      this.criaturas.push(new Zancuda(this, 1070, SUELO + 14, 'afinada').setScale(0.75));
    }
    if (nido === 'viaje') return;
    const enCampana = nido === 'campana';
    if (enCampana) pieza(this, 640, 196, 'campana_sol').setScale(1.15 / DENSIDAD);
    this.criaturas.push(new Guardiana(this, 726, 392, 'afinada').setScale(0.46));
    montarNido(this, 640, enCampana ? 390 : 386, this.partida).setScale(0.72);
  }

  /** El afinador cruza la plaza con quienes le acompañan. */
  private marcharse(): void {
    const { carcoma, zancuda, nido } = this.partida;
    const fila: (Companero | Phaser.GameObjects.Container)[] = [];
    if (carcoma === 'acompana') {
      const viajera = new Criatura(this, 0, CAMINO - 10, 'afinada').setScale(-0.55, 0.55);
      this.criaturas.push(viajera);
      fila.push(viajera);
    }
    if (nido === 'viaje') {
      const viajera = new Guardiana(this, 0, CAMINO - 10, 'afinada').setScale(0.58);
      this.criaturas.push(viajera);
      fila.push(viajera);
    }
    if (zancuda === 'acompana') {
      const viajera = new Zancuda(this, 0, CAMINO - 10, 'afinada').setScale(-0.6, 0.6);
      this.criaturas.push(viajera);
      fila.push(viajera);
    }
    const afinador = new Afinador(this, 0, CAMINO).setScale(1.3).llevarDiapason();
    afinador.andar();
    const todos: Phaser.GameObjects.Container[] = [afinador, ...fila];
    if (nido === 'viaje') {
      const nidoViajero = montarNido(this, -82, -62, this.partida).setScale(0.44);
      afinador.add(nidoViajero);
    }
    todos.forEach((quien, i) => {
      // El primero deja sitio para la caja y lo que lleve encima.
      quien.x = -90 - (i && 70 + i * 160);
      this.tweens.add({ targets: quien, x: quien.x + 1560, duration: DURACION, delay: 600 });
    });
    if (fila.length) {
      this.time.addEvent({
        delay: 700,
        repeat: 11,
        callback: () => this.nota(fila[Phaser.Math.Between(0, fila.length - 1)]!),
      });
    }
  }

  /** Los compañeros tocan mientras caminan. */
  private nota({ x, y }: { readonly x: number; readonly y: number }): void {
    const burbuja = this.add.circle(x, y - 130, 9, 0xf3e2b8).setStrokeStyle(3, 0x1a0f07);
    this.tweens.add({
      targets: burbuja,
      x: x + Phaser.Math.Between(-40, 40),
      y: y - 250,
      alpha: 0,
      duration: 1300,
      onComplete: () => burbuja.destroy(),
    });
  }

  /** Enseña qué final se ha visto y cuáles quedan, y vuelve al inicio. */
  private cerrar(final: NombreFinal): void {
    const sombra = this.add
      .rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.7)
      .setAlpha(0)
      .setDepth(1);
    this.tweens.add({ targets: sombra, alpha: 1, duration: 700 });
    medallasFinales(this, ANCHO / 2, 270, 1.7, final).setDepth(1);
    const boton = new Boton(this, ANCHO / 2, 490, {
      icono: 'repetir',
      alPulsar: () => {
        sonido.efecto('boton');
        this.scene.start('Inicio');
      },
    });
    boton.setDepth(1);
  }
}
