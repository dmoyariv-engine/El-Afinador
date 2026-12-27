import * as Phaser from 'phaser';
import { cambiarPieza, DENSIDAD, particulas, pieza } from './piezas';
import { POSES, type NombrePose, type Pose } from './poses';

type Imagen = Phaser.GameObjects.Image;

const NUBES = 7;
const APLASTAR_MS = 80;

interface Ojo {
  readonly pupila: Imagen;
  readonly parpado: Imagen;
  readonly x: number;
  readonly y: number;
}

/** Criatura de piezas recortadas. Cambia de pose aplastándose. El origen está en el suelo. */
export class Criatura extends Phaser.GameObjects.Container {
  private readonly todo: Phaser.GameObjects.Container;
  private readonly cuerpo: Imagen;
  private readonly tubos: readonly Imagen[];
  private readonly brazos: readonly Imagen[];
  private readonly cara: Phaser.GameObjects.Container;
  private readonly boca: Imagen;
  private readonly antenas: Imagen;
  private readonly ojos: readonly Ojo[];
  private readonly nubes: readonly Imagen[];
  private readonly chirridos: Imagen;
  private readonly vapor: Phaser.GameObjects.Particles.ParticleEmitter;
  private nombre: NombrePose;
  private pose: Pose;
  private apertura: number;
  private polvo: number;
  private tiempo = 0;

  constructor(scene: Phaser.Scene, x: number, y: number, nombre: NombrePose = 'oculto') {
    super(scene, x, y);
    this.nombre = nombre;
    this.pose = POSES[nombre];
    this.apertura = this.pose.ojos;
    this.polvo = nombre === 'oculto' ? 1 : 0;
    const nueva = (nombre: Parameters<typeof pieza>[3], px = 0, py = 0): Imagen =>
      pieza(scene, px, py, nombre);

    this.vapor = particulas(scene, 0, 0, 'vapor', {
      lifespan: 1500,
      frequency: 260,
      speedY: { min: -70, max: -45 },
      speedX: { min: 4, max: 26 },
      scale: { start: 0.35, end: 1.3 },
      alpha: { start: 0.4, end: 0 },
    });
    this.tubos = [nueva('tubo_a'), nueva('tubo_b'), nueva('tubo_c')];
    this.brazos = [nueva('bracito'), nueva('bracito').setFlipX(true)];
    // Al reflejar la imagen, el hombro pasa al otro lado.
    this.brazos[1]!.setOrigin(1 - this.brazos[1]!.originX, this.brazos[1]!.originY);
    this.cuerpo = nueva(this.pose.cuerpo);
    this.chirridos = nueva('chirridos', 0, -150).setAlpha(0);

    this.antenas = nueva('antenas', 0, -62);
    this.boca = nueva(this.pose.boca, -2, 43);
    const ojo = (tipo: 'a' | 'b', px: number, py: number): Ojo & { readonly base: Imagen } => ({
      base: nueva(`ojo_${tipo}`, px, py),
      pupila: nueva('pupila', px, py),
      parpado: nueva(`parpado_${tipo}`, px, py),
      x: px,
      y: py,
    });
    const ojos = [ojo('a', -29, -10), ojo('b', 27, -14)];
    this.ojos = ojos;
    this.cara = scene.add.container(0, 0, [
      this.antenas,
      nueva('mascara'),
      this.boca,
      ...ojos.flatMap(({ base, pupila, parpado }) => [base, pupila, parpado]),
    ]);

    this.todo = scene.add.container(0, 0, [
      ...[-74, -28, 34, 80].map((px) => nueva('pata', px)),
      this.vapor,
      ...this.tubos,
      ...this.brazos,
      this.cuerpo,
      this.chirridos,
      this.cara,
    ]);
    this.nubes = Array.from({ length: NUBES }, () => nueva('nube'));
    this.add([nueva('sombra', 0, 2), this.todo, ...this.nubes]);
    this.vestir();
    this.actualizar(0);
    scene.add.existing(this);
  }

  /** Lleva cosido el retal de la Curtidora. */
  remendar(): this {
    const remiendo = pieza(this.scene, 74, -62, 'remiendo').setScale(0.52 / DENSIDAD).setAngle(-12);
    this.todo.addAt(remiendo, this.todo.getIndex(this.cuerpo) + 1);
    return this;
  }

  mostrar(nombre: NombrePose): void {
    if (nombre === this.nombre) return;
    this.nombre = nombre;
    this.scene.tweens.killTweensOf(this.todo);
    this.scene.tweens.chain({
      targets: this.todo,
      tweens: [
        {
          scaleX: 1.15,
          scaleY: 0.6,
          duration: APLASTAR_MS,
          ease: 'Quad.in',
          onComplete: () => this.vestir(),
        },
        { scaleX: 1, scaleY: 1, duration: 480, ease: 'Elastic.out' },
      ],
    });
  }

  actualizar(delta: number): void {
    this.tiempo += delta / 1000;
    const t = this.tiempo;
    const { temblor, respiracion, mascara, tubos, brazos } = this.pose;
    const aire = Math.sin(t * respiracion[1]) * respiracion[0];

    this.todo.x = Math.sin(t * temblor[1]) * temblor[0];
    this.cuerpo.setScale((1 + aire * 0.6) / DENSIDAD, (1 + aire) / DENSIDAD);
    // Lo que va encima del cuerpo sube y baja con él.
    this.cara.setPosition(mascara[0], mascara[1] * (1 + aire));
    this.cara.rotation = mascara[2] + Math.sin(t * 1.7) * 0.025;
    this.antenas.rotation = Math.sin(t * 3.1) * 0.06;
    this.tubos.forEach((tubo, i) => {
      const [x, y, giro] = tubos[i]!;
      tubo.setPosition(x, y * (1 + aire));
      tubo.rotation = giro + Math.sin(t * 2.3 + i) * 0.035;
    });
    this.brazos.forEach((brazo, i) => {
      const [x, y, giro] = brazos[i]!;
      brazo.setPosition(x, y);
      brazo.rotation = (i ? -1 : 1) * (giro + Math.sin(t * 4 + i * 2) * 0.14);
    });
    this.chirridos.setAlpha(this.nombre === 'chirriar' && Math.sin(t * 26) > -0.2 ? 1 : 0);

    this.mirar(delta);
    this.moverPolvo(delta);
  }

  /** Cambia las piezas propias de cada pose. */
  private vestir(): void {
    this.pose = POSES[this.nombre];
    cambiarPieza(this.cuerpo, this.pose.cuerpo);
    cambiarPieza(this.boca, this.pose.boca);
    const [x, y, giro] = this.pose.tubos[1];
    this.vapor.setPosition(x + Math.sin(giro) * 100, y - Math.cos(giro) * 100);
  }

  private mirar(delta: number): void {
    const parpadeo = this.tiempo % 3.4 < 0.12 ? 0 : 1;
    const destino = this.pose.ojos * parpadeo;
    this.apertura += (destino - this.apertura) * (1 - Math.exp(-delta / 45));
    // Mira hacia el afinador, abajo a la izquierda, con pequeños vaivenes.
    const px = -5 + Math.sin(this.tiempo * 1.3) * 3;
    for (const { pupila, parpado, x, y } of this.ojos) {
      pupila.setPosition(x + px, y + 4);
      parpado.setCrop(0, 0, parpado.width, parpado.height * (1 - this.apertura));
    }
  }

  /** Polvareda que rodea a la criatura mientras su gesto es un secreto. */
  private moverPolvo(delta: number): void {
    const destino = this.nombre === 'oculto' ? 1 : 0;
    this.polvo += (destino - this.polvo) * (1 - Math.exp(-delta / 110));
    this.nubes.forEach((nube, i) => {
      const angulo = (i / NUBES) * Math.PI * 2 + this.tiempo * 0.8;
      const lejos = 1 + (1 - this.polvo) * 0.7;
      nube
        .setPosition(Math.cos(angulo) * 138 * lejos, -34 + Math.sin(angulo) * 34 * lejos)
        .setScale((0.95 + 0.2 * Math.sin(this.tiempo * 2.6 + i * 1.7)) / DENSIDAD)
        .setAlpha(this.polvo * 0.92)
        .setVisible(this.polvo > 0.02);
    });
  }
}
