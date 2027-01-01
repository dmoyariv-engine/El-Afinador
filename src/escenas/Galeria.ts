import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { TUBOS_CON_AIRE, TUBOS_GALERIA } from '../datos/aventura';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, particulas, pieza } from '../graficos/piezas';
import {
  abrirValvula,
  afinado,
  AIRE_INICIAL,
  CABEN,
  pasan,
  planAire,
  siguienteDe,
  UNISONO,
  type Aire,
} from '../logica/aire';
import { completar, hayPaso, hecho, toca } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

interface TuboAlto {
  readonly x: number;
  /** Lugar entre los que se pasan el aire, o -1 si en él vive alguien. */
  readonly orden: number;
  readonly imagen: Imagen;
  readonly valvula: Imagen;
  /** Una onda por hueco, de abajo arriba. */
  readonly arcos: readonly Imagen[];
  readonly marca: Phaser.GameObjects.Graphics;
}

const BASE = 480;
const BOCA = BASE - 292;
const VALVULA = BASE - 120;
/** Las ondas se apilan dentro del tubo. */
const ONDAS = { y: BASE - 172, paso: 27, vacia: 0.16 };
const enOnda = (n: number): number => ONDAS.y - n * ONDAS.paso;
/** La tiza roja con la que la Maestra marcó hasta dónde. */
const TIZA = 0xc8432c;
const NOTAS = ['toque', 'corto', 'mediano', 'largo', 'largo'] as const;
const JAULA = { x: 1012, arriba: 6, abajo: 236 };
const SALIDA = 1200;
const TRAMPILLA = { x: 880, y: 668 };
const ESCALA_X = 206;

/**
 * Galería. Puzle: el diapasón descubre tres tubos de distinto tamaño que se pasan el aire en corro. Cada
 * válvula sopla todo lo que le cabe al siguiente, y hay que dejarlos al unísono, hasta la marca de tiza.
 */
export class Galeria extends Exploracion {
  private tubos!: readonly TuboAlto[];
  private jaula!: Phaser.GameObjects.Container;
  private vapor!: Phaser.GameObjects.Particles.ParticleEmitter;
  private aire: Aire = AIRE_INICIAL;
  /** Tubos a los que ya se les ha oído el aire, antes de haberlos descubierto todos. */
  private readonly oidos = new Set<number>();

  constructor() {
    super('Galeria', ['fondo_galeria']);
  }

  protected override montar(): void {
    this.oidos.clear();
    this.aire = hecho(this.partida, 'valvulas') ? AIRE_INICIAL.map(() => UNISONO) : AIRE_INICIAL;
    pieza(this, 0, 0, 'fondo_galeria');
    for (const x of [420, 700, 980]) lampara(this, x, 20, this.partida.carcoma === 'seQueda');
    this.montarJaula();
    this.montarSubidas();
    this.tubos = Array.from({ length: TUBOS_GALERIA }, (_, i) => this.montarTubo(i));
    this.vapor = particulas(this, 1224, 256, 'vapor', {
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
        con: { oreja: () => this.oir(i) },
      });
    });
    this.interesa('oreja', this.tubos[2]!.x, () => !hecho(this.partida, 'valvulas'));
    this.arco('izquierda', 'taller');
    this.objeto({
      x: SALIDA,
      y: 390,
      ancho: 130,
      alto: 240,
      desde: 1130,
      alUsar: () => this.cruzar(),
      a: 'pasarela',
      pasa: true,
    });
    this.objeto({
      x: JAULA.x,
      y: JAULA.abajo + 80,
      ancho: 120,
      alto: 170,
      desde: 930,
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
      alUsar: () =>
        this.trepar({ hueco: TRAMPILLA.x, pie: TRAMPILLA.y + 8, borde: TRAMPILLA.y + 15 }, 'sotano'),
      a: 'sotano',
      pasa: true,
    });
    if (!hayPaso(this.partida, 'galeria', 'desvan')) return;
    pieza(this, ESCALA_X, 152, 'escala');
    this.objeto({
      x: ESCALA_X,
      y: 320,
      ancho: 96,
      alto: 340,
      desde: ESCALA_X,
      alUsar: () => this.trepar({ escala: ESCALA_X, pie: 500, travesano: 457 }, 'desvan'),
      a: 'desvan',
      pasa: true,
    });
  }

  protected override alEntrar(): void {
    // Es la primera vez que hace falta abrir la caja de herramientas.
    if (toca(this.partida, 'galeria')) this.sugerir(this.afinador.sitioCaja);
  }

  /** Los tubos con mecanismo responden; en los otros dos alguien pierde la paciencia. */
  protected override async alSonar(): Promise<void> {
    if (hecho(this.partida, 'valvulas')) return;
    for (const [i, tubo] of this.tubos.entries()) {
      if (tubo.orden < 0) {
        void this.asomarVecino(i);
        continue;
      }
      if (this.oidos.has(i)) continue;
      this.vibrar(tubo);
      sonido.efecto('corto');
      this.mostrarMecanismo(tubo, 300);
      await this.esperar(520);
    }
    await this.esperar(500);
    this.progresar(completar(this.partida, 'galeria'));
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'jaula')) return { x: JAULA.x, y: JAULA.abajo + 100 };
    if (!toca(this.partida, 'valvulas')) return null;
    const orden = planAire(this.aire)?.[0];
    const tubo = this.tubos.find((t) => t.orden === orden);
    return tubo ? { x: tubo.x, y: VALVULA } : null;
  }

  private montarTubo(i: number): TuboAlto {
    const x = 330 + i * 145;
    const tubo: TuboAlto = {
      x,
      orden: TUBOS_CON_AIRE.indexOf(i),
      imagen: pieza(this, x, BASE, i % 2 ? 'tubo_alto_b' : 'tubo_alto_a'),
      valvula: pieza(this, x, VALVULA, 'valvula').setScale(0),
      arcos: Array.from({ length: CABEN[TUBOS_CON_AIRE.indexOf(i)] ?? 0 }, (_, n) =>
        pieza(this, x, enOnda(n), 'onda').setOrigin(0.5).setAngle(-90).setAlpha(0),
      ),
      marca: this.marcar(x),
    };
    if (hecho(this.partida, 'galeria') && tubo.orden >= 0) this.mostrarMecanismo(tubo, 0);
    return tubo;
  }

  /** Una raya de tiza y dos flechas: hasta aquí. */
  private marcar(x: number): Phaser.GameObjects.Graphics {
    const y = enOnda(UNISONO - 0.5) + 4;
    const tiza = this.add.graphics().setAlpha(0);
    tiza.lineStyle(4, TIZA, 0.9).lineBetween(x - 40, y + 2, x + 40, y - 1);
    for (const lado of [-1, 1]) {
      const punta = x + lado * 42;
      tiza.fillStyle(TIZA, 0.9);
      tiza.fillTriangle(punta, y, punta + lado * 13, y - 9, punta + lado * 13, y + 8);
    }
    return tiza;
  }

  /**
   * Con la oreja pegada se oye correr el aire: el tubo enseña su válvula y a cuál le pasa la onda. En los
   * que vive alguien solo se le oye refunfuñar.
   */
  private async oir(i: number): Promise<void> {
    const tubo = this.tubos[i]!;
    void this.afinador.hacer('escucha');
    await this.esperar(420);
    if (tubo.orden < 0) {
      sonido.efecto('ronquido');
      await this.esperar(700);
      return;
    }
    sonido.efecto('viento');
    this.vibrar(tubo);
    if (!hecho(this.partida, 'galeria') && !this.oidos.has(i)) {
      this.oidos.add(i);
      this.mostrarMecanismo(tubo, 300);
      await this.esperar(420);
    }
    if (!hecho(this.partida, 'valvulas')) await this.verCorrer(tubo);
    if (this.oidos.size === this.aire.length && toca(this.partida, 'galeria')) {
      this.progresar(completar(this.partida, 'galeria'));
      sonido.efecto('acierto');
    }
  }

  /** Un soplo tenue recorre el camino que haría la onda al girar esta válvula. */
  private async verCorrer(tubo: TuboAlto): Promise<void> {
    const siguiente = this.vecinoDe(tubo);
    const y = enOnda(1);
    const soplos = [0, 1, 2].map((n) => ({
      n,
      imagen: pieza(this, tubo.x, y, 'vapor').setAlpha(0),
    }));
    await this.durante(1100, (t) => {
      for (const { n, imagen } of soplos) {
        const parte = Math.min(1, Math.max(0, t * 1.3 - n * 0.13));
        imagen
          .setPosition(tubo.x + (siguiente.x - tubo.x) * parte, y - 150 * Math.sin(Math.PI * parte))
          .setAlpha(0.85 * Math.sin(Math.PI * parte));
      }
    });
    for (const { imagen } of soplos) imagen.destroy();
  }

  private mostrarMecanismo(tubo: TuboAlto, duration: number): void {
    this.tweens.add({ targets: tubo.valvula, scale: 1 / DENSIDAD, duration, ease: 'Back.out' });
    this.tweens.add({ targets: tubo.marca, alpha: 1, duration: duration * 2 });
    this.pintarOndas(tubo);
  }

  private vecinoDe({ orden }: TuboAlto): TuboAlto {
    return this.tubos.find((otro) => otro.orden === siguienteDe(orden))!;
  }

  /** Encendidas, las ondas que tiene; apenas a la vista, las que aún le caben. */
  private pintarOndas({ orden, arcos }: TuboAlto): void {
    const ondas = this.aire[orden]!;
    this.tweens.killTweensOf(arcos);
    arcos.forEach((arco, n) => {
      if (n >= ondas) {
        arco.setAlpha(ONDAS.vacia);
        return;
      }
      this.tweens.add({
        targets: arco,
        alpha: { from: 0.6, to: 1 },
        duration: 420,
        yoyo: true,
        repeat: -1,
        delay: n * 120,
      });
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
    await this.afinador.golpear();
    this.vibrar(tubo);
    if (tubo.orden < 0) {
      sonido.efecto('golpeSeco');
      await this.asomarVecino(i);
      return;
    }
    if (!toca(this.partida, 'valvulas')) {
      sonido.efecto('largo');
      await this.esperar(400);
      return;
    }
    await this.girarValvula(tubo);
  }

  /** El aire de este tubo sopla hacia el siguiente, onda a onda, hasta que no queda o no le cabe más. */
  private async girarValvula(tubo: TuboAlto): Promise<void> {
    const siguiente = this.vecinoDe(tubo);
    const cuantas = pasan(this.aire, tubo.orden);
    sonido.efecto('valvula');
    if (!cuantas) {
      // Vacío, o el otro está lleno: la válvula rebota.
      this.tweens.add({ targets: tubo.valvula, angle: '+=24', duration: 90, yoyo: true });
      await this.esperar(200);
      sonido.efecto('fallo');
      this.vibrar(this.aire[tubo.orden] ? siguiente : tubo);
      await this.esperar(260);
      return;
    }
    this.tweens.add({ targets: tubo.valvula, angle: '+=90', duration: 320, ease: 'Quad.out' });
    await this.esperar(180);
    const habia = this.aire;
    for (let i = 1; i <= cuantas; i++) {
      const sale = habia[tubo.orden]! - i;
      const entra = habia[siguiente.orden]! + i - 1;
      const onda = pieza(this, tubo.x, enOnda(sale), 'onda').setOrigin(0.5).setAngle(-90);
      this.aire = habia.map((ondas, orden) => (orden === tubo.orden ? ondas - i : ondas));
      this.pintarOndas(tubo);
      const [desde, hasta] = [enOnda(sale), enOnda(entra)];
      await this.durante(
        360,
        (t) =>
          onda.setPosition(
            tubo.x + (siguiente.x - tubo.x) * t,
            desde + (hasta - desde) * t - 170 * Math.sin(Math.PI * t),
          ),
        'Sine.inOut',
      );
      onda.destroy();
      sonido.efecto(NOTAS[entra + 1]!);
      siguiente.arcos[entra]?.setAlpha(1);
    }
    this.aire = abrirValvula(habia, tubo.orden);
    this.pintarOndas(siguiente);
    this.vibrar(siguiente);
    for (const { orden, x } of [tubo, siguiente]) {
      if (this.aire[orden] !== UNISONO) continue;
      sonido.efecto('acierto');
      this.destellar(x, enOnda(0.5), 100);
      await this.esperar(150);
    }
    if (afinado(this.aire)) await this.bajarJaula();
  }

  private async bajarJaula(): Promise<void> {
    this.progresar(completar(this.partida, 'valvulas'));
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
    await this.afinador.actuar();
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
