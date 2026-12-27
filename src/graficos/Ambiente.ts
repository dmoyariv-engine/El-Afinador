import * as Phaser from 'phaser';
import { sonido, type Efecto } from '../audio/sonido';
import type { Pantalla } from '../datos/aventura';
import type { Partida } from '../logica/partida';
import { ajustes } from '../movil/ajustes';
import type { Ademan } from './ademanes';
import { AMBIENTES } from './ambientes';
import { ANCHO, DENSIDAD, particulas, pieza, type NombrePieza } from './piezas';
import { zonaTactil } from './zona';

/** Cómo se mueve una cosa sin que nadie la toque. Los tiempos, en ms. */
export type Movimiento =
  /** Da vueltas; con `ms` negativo, al revés. */
  | { readonly tipo: 'gira'; readonly ms: number }
  /** Va y viene alrededor de su punto de giro. */
  | { readonly tipo: 'mece'; readonly grados: number; readonly ms: number }
  /** Sube y baja, con una parada en cada punta. */
  | { readonly tipo: 'sube'; readonly dy: number; readonly ms: number; readonly para?: number }
  /** Cruza la pantalla de vez en cuando. */
  | {
      readonly tipo: 'cruza';
      readonly dx: number;
      readonly dy?: number;
      readonly ms: number;
      readonly cada: number;
      /** Vuelve por donde vino en vez de aparecer otra vez al principio. */
      readonly vuelve?: true;
    }
  /** Se asoma desde su escondite y vuelve a meterse. */
  | { readonly tipo: 'asoma'; readonly dx?: number; readonly dy?: number; readonly cada: number }
  /** Aparece y desaparece poco a poco. */
  | { readonly tipo: 'late'; readonly hasta: number; readonly ms: number }
  /** Gira sobre su eje vertical, como una veleta. */
  | { readonly tipo: 'vira'; readonly ms: number };

export interface Adorno {
  readonly pieza: NombrePieza;
  readonly x: number;
  readonly y: number;
  readonly escala?: number;
  readonly giro?: number;
  readonly espejo?: true;
  readonly tinte?: number;
  readonly alfa?: number;
  /** Se suma a lo que tiene debajo, como la luz. */
  readonly luz?: true;
  /** `lejos` va detrás de las casas en las pantallas con fondo doble; `delante`, en primer término. */
  readonly plano?: 'lejos' | 'delante';
  readonly mueve?: Movimiento;
  /** Lo que suena si se toca. Sin esto, no se puede tocar. */
  readonly suena?: Efecto;
}

/** Cosas pequeñas que salen de un punto o de una franja. */
export interface Suelta {
  readonly que: 'gotas' | 'vapor' | 'hojas' | 'papeles' | 'chispas' | 'esporas';
  readonly x: number;
  readonly y: number;
  /** Ancho de la franja de la que salen. */
  readonly ancho?: number;
  /** Dónde cae la gota. */
  readonly suelo?: number;
  /** Cada cuántos ms sale una. */
  readonly cada: number;
  readonly tinte?: number;
  readonly si?: (partida: Partida) => boolean;
}

/** Sitio que llama la atención del afinador cuando se para cerca. */
export interface Curiosidad {
  readonly x: number;
  readonly radio: number;
  readonly ademan: Ademan;
  readonly si?: (partida: Partida) => boolean;
}

export interface DatosAmbiente {
  readonly adornos?: readonly Adorno[];
  readonly sueltas?: readonly Suelta[];
  readonly curiosidades?: readonly Curiosidad[];
}

type Imagen = Phaser.GameObjects.Image;

const VAIVEN = { yoyo: true, repeat: -1, ease: 'Sine.inOut' } as const;
/** El primer término pasa por delante de todos, pero nunca de los botones. */
const DELANTE = 0.7;
/** Cuánto se adelanta al resto cuando se mueve la cámara, o al afinador donde la cámara no se mueve. */
const ADELANTO = { ancha: 0.3, quieta: 0.04 };
/** Lo de primer término se vuelve casi transparente cuando el afinador pasa por detrás. */
const TRASLUZ = 0.14;
const HUECO = { izquierda: 130, derecha: 70, gorro: 420, suelo: 616 };
const TACTO = 74;

/** La vida de una pantalla: lo que se mueve solo, lo que hay en primer término y lo que da curiosidad. */
export class Ambiente {
  private readonly delante: { readonly imagen: Imagen; readonly x: number }[] = [];
  private readonly curiosidades: Curiosidad[];
  /** Zonas de lo que cambia de sitio: van detrás de su dibujo. */
  private readonly errantes: { readonly imagen: Imagen; readonly zona: Phaser.GameObjects.Zone }[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    pantalla: Pantalla,
    partida: Partida,
    private readonly ancho: number,
    /** Al tocar un adorno, el afinador va a mirarlo. */
    private readonly alTocar: (x: number, y: number) => boolean,
  ) {
    const { adornos = [], sueltas = [], curiosidades = [] } = AMBIENTES[pantalla] ?? {};
    this.curiosidades = curiosidades.filter(({ si }) => !si || si(partida));
    // Todo va justo encima del fondo: así no tapa nada de lo que se usa en la pantalla.
    const lista = scene.children.list;
    const fondo = (o: Phaser.GameObjects.GameObject | undefined): boolean =>
      o instanceof Phaser.GameObjects.Image && /^fondo_|_luces(_[abc])?$/.test(o.texture.key);
    const primero = lista.findIndex(fondo);
    let sitio = primero;
    while (fondo(lista[sitio])) sitio++;
    const lejos = lista[primero] as Imagen;
    const hayDoble = lejos.scrollFactorX !== 1;

    const colocar = (objeto: Phaser.GameObjects.GameObject, donde: number): void => {
      scene.children.moveTo(objeto as Imagen, donde);
    };
    let detras = primero + 1;
    for (const adorno of adornos) {
      const imagen = this.poner(adorno);
      if (adorno.plano === 'delante') {
        imagen.setDepth(DELANTE);
        this.delante.push({ imagen, x: adorno.x });
        continue;
      }
      if (adorno.plano === 'lejos' && hayDoble) {
        imagen.setScrollFactor(lejos.scrollFactorX, 1);
        colocar(imagen, detras++);
        sitio++;
      } else colocar(imagen, sitio++);
      if (adorno.suena) this.hacerTocable(imagen, adorno, adorno.suena);
    }
    for (const suelta of sueltas) {
      if (!suelta.si || suelta.si(partida)) colocar(this.soltar(suelta), sitio++);
    }
  }

  /** Mueve el primer término al contrario que lo demás: eso es lo que da la profundidad. */
  actualizar(xAfinador: number, centro: number): void {
    for (const { imagen, zona } of this.errantes) {
      const { centerX, centerY } = imagen.getBounds();
      zona.setPosition(centerX, centerY);
    }
    for (const { imagen } of this.delante) {
      const { left, right, top, bottom } = imagen.getBounds();
      const tapa =
        top < HUECO.suelo &&
        bottom > HUECO.gorro &&
        xAfinador + HUECO.derecha > left &&
        xAfinador - HUECO.izquierda < right;
      imagen.alpha += ((tapa ? TRASLUZ : 1) - imagen.alpha) * 0.12;
    }
    if (ajustes().menosMovimiento) return;
    const ancha = this.ancho > ANCHO;
    const desvio = ancha ? 0 : (ANCHO / 2 - xAfinador) * ADELANTO.quieta;
    for (const { imagen, x } of this.delante) {
      const destino = ancha ? x + (x - centro) * ADELANTO.ancha : x + desvio;
      imagen.x += (destino - imagen.x) * (ancha ? 1 : 0.06);
    }
  }

  /** Lo que tiene cerca y aún no ha mirado. */
  curiosidad(x: number): Curiosidad | null {
    const i = this.curiosidades.findIndex((c) => Math.abs(c.x - x) < c.radio);
    return i < 0 ? null : this.curiosidades.splice(i, 1)[0]!;
  }

  private poner(adorno: Adorno): Imagen {
    const { x, y, escala = 1, giro = 0, espejo, tinte, alfa = 1, luz, mueve } = adorno;
    const imagen = pieza(this.scene, x, y, adorno.pieza)
      .setScale(((espejo ? -1 : 1) * escala) / DENSIDAD, escala / DENSIDAD)
      .setAngle(giro)
      .setAlpha(alfa);
    if (tinte !== undefined) imagen.setTint(tinte);
    if (luz) imagen.setBlendMode(Phaser.BlendModes.ADD);
    if (mueve) this.mover(imagen, adorno, mueve);
    return imagen;
  }

  private mover(imagen: Imagen, { x, y, giro = 0, alfa = 1 }: Adorno, m: Movimiento): void {
    const { tweens } = this.scene;
    // Cada cosa va a su aire: nada empieza a la vez.
    const desfase = ((x * 7 + y * 3) % 100) / 100;
    switch (m.tipo) {
      case 'gira':
        tweens.add({ targets: imagen, angle: giro + 360 * Math.sign(m.ms), duration: Math.abs(m.ms), repeat: -1 });
        break;
      case 'mece':
        tweens
          .add({ ...VAIVEN, targets: imagen, angle: { from: giro - m.grados, to: giro + m.grados }, duration: m.ms })
          .seek(m.ms * 2 * desfase);
        break;
      case 'sube':
        tweens.add({
          ...VAIVEN,
          targets: imagen,
          y: y + m.dy,
          duration: m.ms,
          hold: m.para ?? 0,
          repeatDelay: m.para ?? 0,
        });
        break;
      case 'cruza': {
        const ancho = imagen.scaleX;
        tweens.add({
          targets: imagen,
          x: x + m.dx,
          y: y + (m.dy ?? 0),
          duration: m.ms,
          delay: m.cada * desfase,
          repeat: -1,
          repeatDelay: m.cada,
          ...(m.vuelve
            ? {
                yoyo: true,
                hold: m.cada * 0.4,
                onYoyo: () => void (imagen.scaleX = -ancho),
                onRepeat: () => void (imagen.scaleX = ancho),
              }
            : {}),
        });
        break;
      }
      case 'asoma': {
        const ida = {
          targets: imagen,
          duration: 420,
          yoyo: true,
          hold: 1900,
          delay: 1500 + m.cada * desfase,
          repeat: -1,
          repeatDelay: m.cada,
        };
        imagen.setAlpha(0);
        tweens.add({ ...ida, x: x + (m.dx ?? 0), y: y + (m.dy ?? 0), ease: 'Back.out' });
        tweens.add({ ...ida, alpha: 1, ease: 'Expo.out' });
        break;
      }
      case 'late':
        tweens.add({ ...VAIVEN, targets: imagen, alpha: { from: alfa, to: m.hasta }, duration: m.ms }).seek(
          m.ms * 2 * desfase,
        );
        break;
      case 'vira':
        tweens.add({ ...VAIVEN, targets: imagen, scaleX: -imagen.scaleX, duration: m.ms, hold: 700, repeatDelay: 1200 });
        break;
    }
  }

  /** Al tocarlo se sacude y suena; el que estaba asomado se esconde. */
  private hacerTocable(imagen: Imagen, adorno: Adorno, suena: Efecto): void {
    const { scene } = this;
    const caja = imagen.getBounds();
    const { mueve } = adorno;
    const alto = Math.max(TACTO, Math.min(caja.height, 130));
    const zona = zonaTactil(scene, caja.centerX, caja.centerY, TACTO, alto);
    if (mueve?.tipo === 'cruza' || mueve?.tipo === 'asoma') this.errantes.push({ imagen, zona });
    // Por debajo de las zonas de los puzles, que siempre mandan.
    scene.children.moveTo(zona, 1);
    let ocupado = false;
    zona.on(Phaser.Input.Events.POINTER_UP, () => {
      if (!this.alTocar(zona.x, zona.y) || ocupado || imagen.alpha < 0.5) return;
      ocupado = true;
      sonido.efecto(suena);
      if (mueve?.tipo === 'asoma') {
        scene.tweens.killTweensOf(imagen);
        scene.tweens.add({
          targets: imagen,
          x: adorno.x,
          y: adorno.y,
          alpha: 0,
          duration: 130,
          ease: 'Quad.in',
          onComplete: () =>
            scene.time.delayedCall(6000, () => {
              ocupado = false;
              this.mover(imagen, adorno, mueve);
            }),
        });
        return;
      }
      scene.tweens.addCounter({
        from: 1,
        to: 0,
        duration: 900,
        onUpdate: (tween) => {
          const queda = tween.getValue() ?? 0;
          imagen.rotation = Phaser.Math.DegToRad(adorno.giro ?? 0) + Math.sin(queda * 24) * 0.26 * queda;
        },
        onComplete: () => (ocupado = false),
      });
    });
  }

  private soltar({ que, x, y, ancho = 0, suelo = y + 200, cada, tinte }: Suelta): Phaser.GameObjects.Particles.ParticleEmitter {
    const franja = { min: x - ancho / 2, max: x + ancho / 2 };
    const color = tinte === undefined ? {} : { tint: tinte };
    const { scene } = this;
    switch (que) {
      case 'gotas': {
        const gravedad = 900;
        const lifespan = Math.sqrt((2 * (suelo - y)) / gravedad) * 1000;
        const gotas = particulas(scene, 0, 0, 'gotita', {
          x: franja,
          y,
          lifespan,
          frequency: cada,
          gravityY: gravedad,
          scale: 0.7 / DENSIDAD,
          deathCallback: (gota: Phaser.GameObjects.Particles.Particle) => this.salpicar(gota.x, suelo),
          ...color,
        });
        return gotas;
      }
      case 'vapor':
        return particulas(scene, 0, 0, 'vapor', {
          x: franja,
          y,
          lifespan: 3200,
          frequency: cada,
          speedY: { min: -34, max: -20 },
          speedX: { min: -6, max: 12 },
          scale: { start: 0.35 / DENSIDAD, end: 1.5 / DENSIDAD },
          alpha: { values: [0, 0.42, 0] },
          ...color,
        });
      case 'hojas':
      case 'papeles':
        return particulas(scene, 0, 0, que === 'hojas' ? 'hoja_suelta' : 'papel', {
          x: franja,
          y,
          lifespan: 9000,
          frequency: cada,
          speedX: { min: 14, max: 46 },
          speedY: { min: 46, max: 74 },
          rotate: { start: -60, end: 320 },
          scale: { min: 0.55 / DENSIDAD, max: 0.95 / DENSIDAD },
          alpha: { values: [0, 1, 1, 1, 0] },
          ...color,
        });
      case 'chispas':
        return particulas(scene, 0, 0, 'destello', {
          x: franja,
          y,
          lifespan: { min: 900, max: 1900 },
          frequency: cada,
          speedY: { min: -90, max: -40 },
          speedX: { min: -24, max: 24 },
          scale: { start: 0.09 / DENSIDAD, end: 0.01 },
          alpha: { start: 1, end: 0 },
          tint: tinte ?? 0xffa040,
          blendMode: 'ADD',
        });
      case 'esporas':
        return particulas(scene, 0, 0, 'destello', {
          x: franja,
          y: { min: y - 160, max: y },
          lifespan: 5200,
          frequency: cada,
          speedX: { min: -16, max: 16 },
          speedY: { min: -22, max: 4 },
          scale: { min: 0.06 / DENSIDAD, max: 0.16 / DENSIDAD },
          alpha: { values: [0, 0.95, 0.4, 0.95, 0] },
          tint: tinte ?? 0xd8f08a,
          blendMode: 'ADD',
        });
    }
  }

  private salpicar(x: number, y: number): void {
    if (!this.scene.scene.isActive()) return;
    const onda = this.scene.add.ellipse(x, y, 26, 8).setStrokeStyle(2, 0xcfe8ea, 0.7);
    this.scene.tweens.add({
      targets: onda,
      scale: 1.9,
      alpha: 0,
      duration: 520,
      onComplete: () => onda.destroy(),
    });
  }
}
