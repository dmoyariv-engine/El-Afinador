import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { TUBOS_CON_AIRE, TUBOS_GALERIA } from '../datos/aventura';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, particulas, pieza } from '../graficos/piezas';
import { afinado, AIRE_INICIAL, girar, planAire, type Aire } from '../logica/aire';
import { completar, hayPaso, hecho, toca } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

interface TuboAlto {
  readonly x: number;
  /** Lugar entre los que se pasan el aire, o -1 si en él vive alguien. */
  readonly orden: number;
  readonly imagen: Imagen;
  readonly valvula: Imagen;
  readonly arcos: readonly Imagen[];
}

const BASE = 480;
const BOCA = BASE - 292;
const VALVULA = BASE - 120;
const ONDAS_Y = BASE - 215;
/** Un tubo no pasa nunca de tres ondas. */
const MAX_ONDAS = 3;
const JAULA = { x: 1012, arriba: 6, abajo: 236 };
const SALIDA = 1200;
const TRAMPILLA = { x: 880, y: 668 };
const ESCALA_X = 206;

/**
 * Galería. Puzle: el diapasón descubre tres tubos que comparten el aire. Quitarle una onda a uno se la da
 * al siguiente, y hay que dejarlos a todos sin ninguna.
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
    this.aire = hecho(this.partida, 'valvulas') ? AIRE_INICIAL.map(() => 0) : AIRE_INICIAL;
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
      alUsar: () => this.trepar(false, 'sotano'),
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
      alUsar: () => this.trepar(true, 'desvan'),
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
      arcos: Array.from({ length: MAX_ONDAS }, () => pieza(this, x, ONDAS_Y, 'onda').setAlpha(0)),
    };
    if (hecho(this.partida, 'galeria') && tubo.orden >= 0) this.mostrarMecanismo(tubo, 0);
    return tubo;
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
    const siguiente = this.tubos.find(({ orden }) => orden === tubo.orden + 1);
    const hasta = siguiente ? { x: siguiente.x, y: ONDAS_Y } : { x: tubo.x, y: BOCA - 90 };
    const soplos = [0, 1, 2].map((n) => ({
      n,
      imagen: pieza(this, tubo.x, ONDAS_Y, 'vapor').setAlpha(0),
    }));
    await this.durante(1100, (t) => {
      for (const { n, imagen } of soplos) {
        const parte = Math.min(1, Math.max(0, t * 1.3 - n * 0.13));
        imagen
          .setPosition(
            tubo.x + (hasta.x - tubo.x) * parte,
            ONDAS_Y +
              (hasta.y - ONDAS_Y) * parte -
              (siguiente ? 130 * Math.sin(Math.PI * parte) : 0),
          )
          .setAlpha(0.85 * Math.sin(Math.PI * parte));
      }
    });
    for (const { imagen } of soplos) imagen.destroy();
  }

  private mostrarMecanismo(tubo: TuboAlto, duration: number): void {
    this.tweens.add({ targets: tubo.valvula, scale: 1 / DENSIDAD, duration, ease: 'Back.out' });
    this.pintarOndas(tubo);
  }

  /** Tantos arcos como ondas le sobran, centrados sobre el tubo. */
  private pintarOndas({ x, orden, arcos }: TuboAlto): void {
    const ondas = this.aire[orden]!;
    this.tweens.killTweensOf(arcos);
    arcos.forEach((arco, n) => {
      // El arco está dibujado a un lado de su origen.
      arco.setAlpha(0).setX(x - 36 + (n - (ondas - 1) / 2) * 20);
      if (n >= ondas) return;
      this.tweens.add({
        targets: arco,
        alpha: { from: 0.45, to: 1 },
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
    this.afinador.actuar();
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

  /** La onda que le sobra a este tubo se va volando al siguiente, o fuera si es el último. */
  private async girarValvula(tubo: TuboAlto): Promise<void> {
    sonido.efecto('valvula');
    this.tweens.add({ targets: tubo.valvula, angle: '+=90', duration: 320, ease: 'Quad.out' });
    this.aire = girar(this.aire, tubo.orden);
    await this.esperar(200);
    const siguiente = this.tubos.find(({ orden }) => orden === tubo.orden + 1);
    this.pintarOndas(tubo);
    if (siguiente) {
      const onda = pieza(this, tubo.x, ONDAS_Y, 'onda').setOrigin(0.5);
      const desde = tubo.x;
      await this.durante(
        520,
        (t) =>
          onda
            .setPosition(desde + (siguiente.x - desde) * t, ONDAS_Y - 130 * Math.sin(Math.PI * t))
            .setAngle(siguiente.x < desde ? 180 : 0),
        'Sine.inOut',
      );
      onda.destroy();
      this.pintarOndas(siguiente);
      this.vibrar(siguiente);
    } else {
      this.bocanada(tubo.x, BOCA);
      await this.esperar(300);
    }
    for (const { orden, x } of [tubo, siguiente].filter((t) => t !== undefined)) {
      const ondas = this.aire[orden]!;
      sonido.efecto((['acierto', 'corto', 'mediano', 'largo'] as const)[ondas]!);
      if (ondas === 0) this.destellar(x, VALVULA, 110);
      await this.esperar(180);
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
