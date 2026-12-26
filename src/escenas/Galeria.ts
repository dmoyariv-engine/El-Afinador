import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ONDAS_GALERIA, ORDEN_VALVULAS } from '../datos/aventura';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { completar, hayPaso, hecho, toca } from '../logica/partida';
import { tocarEnOrden } from '../logica/secuencia';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

interface TuboAlto {
  readonly x: number;
  readonly ondas: number;
  readonly imagen: Imagen;
  readonly valvula: Imagen;
  readonly arcos: readonly Imagen[];
}

const BASE = 480;
const BOCA = BASE - 292;
const VALVULA = BASE - 120;
const JAULA = { x: 1062, arriba: -40, abajo: 236 };
const SALIDA = 1200;
const TRAMPILLA = { x: 880, y: 668 };
const ESCALA_X = 206;

/** Pantalla 3. Puzle: el diapasón descubre tres válvulas y se abren de menos a más ondas. */
export class Galeria extends Exploracion {
  private tubos!: readonly TuboAlto[];
  private jaula!: Phaser.GameObjects.Container;
  private vapor!: Phaser.GameObjects.Particles.ParticleEmitter;
  private aciertos = 0;

  constructor() {
    super('Galeria');
  }

  protected override montar(): void {
    this.aciertos = 0;
    pieza(this, 0, 0, 'fondo_galeria');
    for (const x of [420, 700, 980]) lampara(this, x, 20, this.partida.carcoma === 'seQueda');
    this.montarJaula();
    this.montarSubidas();
    this.tubos = ONDAS_GALERIA.map((ondas, i) => this.montarTubo(330 + i * 145, ondas, i));
    this.vapor = this.add.particles(1224, 256, 'vapor', {
      lifespan: 900,
      frequency: 55,
      speedY: { min: 240, max: 320 },
      speedX: { min: -34, max: 34 },
      scale: { start: 0.5, end: 1.7 },
      alpha: { start: 0.75, end: 0 },
      emitting: !hecho(this.partida, 'valvulas'),
    });
    polvo(this);

    this.tubos.forEach(({ x }, i) => {
      this.objeto({
        x,
        y: BASE - 170,
        ancho: 116,
        alto: 330,
        desde: x - 90,
        alUsar: () => this.tocarTubo(i),
      });
    });
    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () => this.salir('izquierda', 'taller'),
    });
    this.objeto({
      x: SALIDA,
      y: 390,
      ancho: 130,
      alto: 240,
      desde: 1130,
      alUsar: () => this.cruzar(),
    });
    this.objeto({
      x: JAULA.x,
      y: JAULA.abajo + 80,
      ancho: 120,
      alto: 170,
      desde: 1000,
      alUsar: () => this.tocarJaula(),
    });
  }

  /** La trampilla del sótano y, si los vecinos tienen vapor, la escala que descuelgan al desván. */
  private montarSubidas(): void {
    pieza(this, TRAMPILLA.x, TRAMPILLA.y, 'trampilla');
    this.objeto({
      ...TRAMPILLA,
      ancho: 180,
      alto: 90,
      desde: TRAMPILLA.x,
      alUsar: () => this.trepar(false, 'sotano'),
    });
    if (!hayPaso(this.partida, 'galeria', 'desvan')) return;
    pieza(this, ESCALA_X, 152, 'escala');
    this.objeto({
      x: ESCALA_X,
      y: 320,
      ancho: 96,
      alto: 340,
      desde: ESCALA_X,
      alUsar: () => this.trepar(true, 'desvan'),
    });
  }

  protected override alEntrar(): void {
    // Es la primera vez que hace falta abrir la caja de herramientas.
    if (toca(this.partida, 'galeria')) this.mano.señalar(this.afinador.sitioCaja);
  }

  /** Los tubos con mecanismo responden; en los otros dos alguien pierde la paciencia. */
  protected override async alSonar(): Promise<void> {
    if (hecho(this.partida, 'valvulas')) return;
    for (const [i, tubo] of this.tubos.entries()) {
      if (!tubo.ondas) {
        void this.asomarVecino(i);
        continue;
      }
      this.vibrar(tubo);
      sonido.efecto('corto');
      this.mostrarMecanismo(tubo, 300);
      await this.esperar(520);
    }
    await this.esperar(500);
    this.progresar(completar(this.partida, 'galeria'));
  }

  private montarTubo(x: number, ondas: number, i: number): TuboAlto {
    const tubo: TuboAlto = {
      x,
      ondas,
      imagen: pieza(this, x, BASE, i % 2 ? 'tubo_alto_b' : 'tubo_alto_a'),
      valvula: pieza(this, x, VALVULA, 'valvula').setScale(0),
      arcos: Array.from({ length: ondas }, (_, n) =>
        pieza(this, x - 40 + n * 20, BASE - 215, 'onda').setAlpha(0),
      ),
    };
    if (hecho(this.partida, 'galeria') && ondas) this.mostrarMecanismo(tubo, 0);
    return tubo;
  }

  private mostrarMecanismo({ valvula, arcos }: TuboAlto, duration: number): void {
    this.tweens.add({ targets: valvula, scale: 1 / DENSIDAD, duration, ease: 'Back.out' });
    this.tweens.killTweensOf(arcos);
    this.tweens.add({
      targets: arcos,
      alpha: { from: 0.45, to: 1 },
      duration: 420,
      yoyo: true,
      repeat: -1,
      delay: this.tweens.stagger(120, {}),
    });
  }

  private montarJaula(): void {
    const abajo = hecho(this.partida, 'valvulas');
    const contenido = hecho(this.partida, 'jaula') ? [] : [pieza(this, 0, 112, 'fuelle')];
    const cadena = this.add.rectangle(0, 0, 5, 400, 0x2a1b0e).setOrigin(0.5, 1);
    this.jaula = this.add.container(JAULA.x, abajo ? JAULA.abajo : JAULA.arriba, [
      cadena,
      ...contenido,
      pieza(this, 0, 0, 'jaula'),
    ]);
    this.tweens.add({
      targets: this.jaula,
      angle: { from: -1.4, to: 1.4 },
      duration: 1900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  private vibrar({ imagen }: TuboAlto): void {
    this.tweens.add({
      targets: imagen,
      angle: { from: -0.7, to: 0.7 },
      duration: 45,
      yoyo: true,
      repeat: 5,
      onComplete: () => imagen.setAngle(0),
    });
  }

  private async tocarTubo(i: number): Promise<void> {
    const tubo = this.tubos[i]!;
    this.afinador.actuar();
    this.vibrar(tubo);
    if (!tubo.ondas) {
      sonido.efecto('golpeSeco');
      await this.asomarVecino(i);
      return;
    }
    if (!toca(this.partida, 'valvulas')) {
      sonido.efecto('largo');
      await this.esperar(400);
      return;
    }
    await this.girarValvula(i);
  }

  private async girarValvula(i: number): Promise<void> {
    const { x, valvula } = this.tubos[i]!;
    sonido.efecto('valvula');
    this.tweens.add({ targets: valvula, angle: 270, duration: 420, ease: 'Quad.out' });
    const luz = resplandor(this, x, VALVULA, 90).setName('luz');
    await this.esperar(440);
    const { aciertos, resultado } = tocarEnOrden(ORDEN_VALVULAS, this.aciertos, i);
    this.aciertos = aciertos;
    if (resultado === 'fallo') {
      await this.cerrarValvulas();
      return;
    }
    sonido.efecto((['corto', 'mediano', 'largo'] as const)[aciertos - 1]!);
    this.bocanada(x, BOCA);
    this.tweens.add({ targets: luz, alpha: 0.5, duration: 200 });
    if (resultado === 'resuelto') await this.bajarJaula();
  }

  /** El aire sale por donde no debe y se lleva el gorro. */
  private async cerrarValvulas(): Promise<void> {
    sonido.efecto('soplido');
    this.bocanada(this.afinador.x, this.afinador.y - 60);
    this.afinador.perderGorro();
    this.apagarLuces();
    for (const { valvula } of this.tubos) {
      this.tweens.add({ targets: valvula, angle: 0, duration: 380 });
    }
    await this.esperar(1150);
  }

  private apagarLuces(): void {
    for (const luz of this.children.getAll('name', 'luz')) luz.destroy();
  }

  private bocanada(x: number, y: number): void {
    for (let i = 0; i < 3; i++) {
      const nube = pieza(this, x + (i - 1) * 16, y, 'vapor');
      this.tweens.add({
        targets: nube,
        y: y - 90,
        scale: 1.8 / DENSIDAD,
        alpha: 0,
        delay: i * 70,
        duration: 750,
        onComplete: () => nube.destroy(),
      });
    }
  }

  private async bajarJaula(): Promise<void> {
    this.progresar(completar(this.partida, 'valvulas'));
    this.apagarLuces();
    this.vapor.stop();
    sonido.efecto('victoria');
    await this.esperar(500);
    sonido.efecto('porton');
    this.tweens.add({
      targets: this.jaula,
      y: JAULA.abajo,
      duration: 1200,
      ease: 'Bounce.out',
    });
    await this.esperar(1250);
  }

  private async tocarJaula(): Promise<void> {
    if (!toca(this.partida, 'jaula')) return;
    this.afinador.actuar();
    this.jaula.getAt(1).destroy();
    this.progresar(completar(this.partida, 'jaula'));
    await this.recoger('fuelle', JAULA.x, JAULA.abajo + 112);
  }

  /** Vecino con corchos en los oídos: sale, protesta y se esconde. */
  private async asomarVecino(i: number): Promise<void> {
    const { x } = this.tubos[i]!;
    const vecino = pieza(this, x, BOCA + 26, 'vecino').setScale(0.6 / DENSIDAD, 0);
    this.tweens.add({ targets: vecino, scale: 1 / DENSIDAD, duration: 220, ease: 'Back.out' });
    await this.esperar(240);
    // Con vapor en casa ya no se quejan.
    sonido.efecto(this.partida.vapor === 'casas' ? 'mural' : 'fallo');
    this.tweens.add({
      targets: vecino,
      angle: { from: -9, to: 9 },
      duration: 80,
      yoyo: true,
      repeat: 4,
    });
    await this.esperar(800);
    this.tweens.add({
      targets: vecino,
      scaleY: 0,
      duration: 140,
      onComplete: () => vecino.destroy(),
    });
    await this.esperar(150);
  }

  private async cruzar(): Promise<void> {
    if (hecho(this.partida, 'jaula')) {
      await this.salir('derecha', 'pasarela');
      return;
    }
    if (toca(this.partida, 'jaula')) {
      this.pensar(['jaula'], 2400);
      return;
    }
    // El vapor corta el paso.
    sonido.efecto('vapor');
    this.afinador.recibirGolpe();
    await this.esperar(450);
  }
}
