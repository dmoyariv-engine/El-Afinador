import type { Efecto } from '../audio/sonido';
import type { NombrePieza } from './piezas';
import {
  acota,
  ASA,
  lerp,
  REPOSO,
  suave,
  Titere,
  type Boca,
  type Canal,
  type Lado,
  type Ojos,
  type Postura,
  type Punto,
} from './titere';

export type Cara =
  | 'normal'
  | 'parpado'
  | 'arriba'
  | 'atras'
  | 'feliz'
  | 'asombro'
  | 'harto'
  | 'bosteza'
  | 'peste'
  | 'sopla'
  | 'grita'
  | 'esfuerzo';

interface Gesto {
  readonly boca: Boca;
  readonly ojos?: Ojos;
  readonly postura?: Postura;
}
const SERENO = { ojx: 0.5, ojy: 0, par: 0, cej: 0, cejr: 0 } as const;
const CARAS: Record<Cara, Gesto> = {
  normal: { boca: 'recta' },
  parpado: { boca: 'recta', ojos: 'cerrado' },
  arriba: { boca: 'recta', postura: { ojx: 0.3, ojy: -1, cej: 0.8 } },
  atras: { boca: 'recta', postura: { ojx: -1, ojy: 0.1 } },
  feliz: { boca: 'sonrisa', ojos: 'risa', postura: { cej: 0.9 } },
  asombro: { boca: 'oh', postura: { ojx: 0.3, cej: 1.6, cejr: -0.5 } },
  harto: { boca: 'torcida', postura: { ojx: 0, ojy: 0.2, par: 0.42, cej: -0.3, cejr: 0.4 } },
  bosteza: { boca: 'bosteza', ojos: 'cerrado', postura: { cej: 1.2 } },
  peste: { boca: 'torcida', ojos: 'prieto', postura: { cej: -0.6, cejr: 1 } },
  sopla: { boca: 'sopla', ojos: 'cerrado', postura: { cej: 0.4 } },
  grita: { boca: 'bosteza', postura: { ojx: 1, cej: 1, cejr: 0.8 } },
  esfuerzo: { boca: 'esfuerzo', postura: { ojx: 1, cejr: 1, cej: -0.3, par: 0.3 } },
};

/** Lo que hace, paso a paso: avanza un instante en cada `yield`. Se puede dejar a medias. */
export type Acto = Generator<void, void, void>;

/** Lo que ocurre fuera de él. */
export interface Alrededor {
  /** Suelta una pieza que se aleja y se desvanece. Coordenadas desde las botas. */
  soltar(nombre: NombrePieza, x: number, y: number, hacia: Punto, tamano: number): void;
  sonar(efecto: Efecto): void;
}

/** Cómo se lleva algo en la mano: colgando, sobre la palma o, el fuelle, por los mangos. */
export type Agarre = 'cuelga' | 'palma' | 'fuelle';
/** La postura de la mano 1 cuando lleva algo. */
const LLEVA: Record<Agarre, Postura> = {
  cuelga: { m1x: 25, m1y: -62 },
  palma: { m1x: 27, m1y: -56 },
  fuelle: { m1x: 21, m1y: -54, fa: 0.55, fe: 0.82, fo: 0.13 },
};

/** Los travesaños de una escala, en unidades del títere. */
export interface Travesanos {
  /** De uno al siguiente. */
  readonly paso: number;
  /** Altura de uno cualquiera sobre sus botas al empezar. */
  readonly altura: number;
  /** De su centro a donde se agarra. */
  readonly ancho: number;
}

const PIES = ['p0x', 'p0y', 'p0a', 'p1x', 'p1y', 'p1a'] as const;
const CUERPO = ['hx', 'hy', 'tr', 'cb'] as const;
/** Vueltas por segundo que pueden dar las piernas: más deprisa no se verían. */
const CADENCIA = 3.9;
const GIRO = 0.17;
/** A partir de esta velocidad, subir o bajar es un salto. En unidades por segundo. */
const SALTO = 95;

/** Quien mueve los hilos: anda, trepa, salta, usa las manos y hace gestos. Sin Phaser, para poder probarlo. */
export class Actor {
  readonly t = new Titere();
  /** Lo que dura este instante, en segundos. */
  dt = 1 / 60;
  /** Todo él girado, al caerse. */
  tumbo = 0;
  /** Alguien lo lleva: aunque suba o baje, no está saltando. */
  llevado = false;
  private acto: Acto | null = null;
  private alDejarlo: (() => void) | null = null;
  private ademan = false;
  private marcha = false;
  private fase = 0;
  private v = 0;
  /** Cuánto mandan los pasos sobre la postura de los pies: de 0 a 1. */
  private compas = 0;
  private vy = 0;
  private enAire = 0;
  private rebote = 0;
  private escala: (Travesanos & { s: number; peso: number }) | null = null;
  private porColgar: { travesanos: () => Travesanos; seguir: () => void } | null = null;
  private lleva: Agarre | null = null;
  private giro = 1;
  /** Se ha vuelto hacia atrás sin que lo sepa la escena. */
  private reves = false;
  /** Lo que se estrecha al volverse de espaldas. */
  private plano = 1;
  private parpadeo = 2;
  private caraHasta = Infinity;
  private mirada: { x: number; y: number; queda: number } | null = null;
  /** Ni respira. */
  private helado = false;

  constructor(private readonly alrededor: Alrededor) {}

  get distraido(): boolean {
    return this.ademan;
  }

  get andando(): boolean {
    return this.marcha;
  }

  get agarre(): Agarre | null {
    return this.lleva;
  }

  get enElSuelo(): boolean {
    return this.enAire <= 0 && !this.escala;
  }

  /** Lo que se estrecha al darse la vuelta. En negativo, aún se le ve del otro lado. */
  get ancho(): number {
    const g = this.giro;
    const cerca = g < 0.47 ? -(1 - 0.8 * suave(g / 0.47)) : 0.2 + 0.8 * suave((g - 0.47) / 0.53);
    return cerca * (this.reves ? -1 : 1) * this.plano;
  }

  // --- Lo que le pide la escena ---------------------------------------------

  /** Empieza algo y deja lo que hiciera. La promesa se cumple al acabarlo o al interrumpirlo. */
  empezar(acto: Acto, ademan = false): Promise<void> {
    this.dejar();
    this.acto = acto;
    this.ademan = ademan;
    return new Promise((seguir) => (this.alDejarlo = seguir));
  }

  /** Deja a medias lo que esté haciendo y vuelve a su postura. */
  dejar(): void {
    if (!this.acto) return;
    this.porColgar?.seguir();
    this.porColgar = null;
    this.acabar();
    this.recomponer();
  }

  private acabar(): void {
    const avisar = this.alDejarlo;
    this.acto = null;
    this.ademan = false;
    this.alDejarlo = null;
    avisar?.();
  }

  andar(): void {
    this.dejar();
    if (this.marcha) return;
    this.marcha = true;
    this.echarAAndar();
  }

  parar(): void {
    this.dejar();
    this.marcha = false;
  }

  /** La escena lo ha vuelto hacia el otro lado. */
  mirar(mira: 1 | -1): void {
    if (mira === this.t.mira) return;
    this.t.voltear(mira);
    this.giro = this.giro < 1 ? 1 - this.giro : 0;
  }

  /** Se fija en un punto, en unidades desde las botas y hacia donde mira. */
  fijarse(x: number, y: number): void {
    this.mirada = { x: this.t.x + x * this.t.mira, y: this.t.y + y, queda: 1.6 };
  }

  /** Lleva algo en la mano, o nada. Cambia al momento: sacarlo y guardarlo son gestos aparte. */
  llevar(agarre: Agarre | null): void {
    this.dejar();
    this.lleva = agarre;
    this.recomponer();
  }

  poner(cara: Cara, prisa = 16): void {
    const { boca, ojos = null, postura = {} } = CARAS[cara];
    this.t.boca = boca;
    this.t.ojos = ojos;
    this.t.ir({ ...SERENO, ...postura }, prisa);
    this.caraHasta = Infinity;
  }

  /** Pone una cara durante un momento. */
  expresar(cara: Cara, ms: number): void {
    this.poner(cara);
    this.caraHasta = ms / 1000;
  }

  /**
   * En cuanto acabe de ponerse de espaldas se agarra a la escala. Desde entonces lo mueve la altura a la que lo
   * ponga la escena.
   */
  cuandoCuelgue(travesanos: () => Travesanos): Promise<void> {
    return new Promise((seguir) => (this.porColgar = { travesanos, seguir }));
  }

  /** Suelta la escala y se vuelve de lado, sin más. */
  soltarse(): void {
    this.escala = null;
    this.recomponer();
  }

  // --- Cada instante ----------------------------------------------------------

  /** Ha pasado un rato, en segundos, y la escena lo ha movido: se reparte en instantes cortos. */
  paso(rato: number, dx: number, dy: number): void {
    const s = Math.min(1, rato);
    if (s <= 0) return;
    const { t } = this;
    const lejos = Math.hypot(dx, dy) > 60 + 2600 * s;
    if (lejos) {
      // Lo han cambiado de sitio: no ha recorrido el camino.
      t.x += dx;
      t.y += dy;
      if (t.maletin !== 'mano') t.sueloX += dx;
      t.olvidar();
    }
    const n = Math.max(1, Math.ceil(s * 60 - 0.2));
    for (let i = 0; i < n; i++) this.instante(s / n, lejos ? 0 : dx / n, lejos ? 0 : dy / n);
  }

  private instante(dt: number, dx: number, dy: number): void {
    const { t } = this;
    this.dt = dt;
    t.x += dx;
    t.y += dy;
    this.giro = Math.min(1, this.giro + dt / GIRO);
    this.sentirElAire(dt, dy);
    if (this.acto) {
      if (this.acto.next().done) {
        this.acabar();
        if (this.porColgar) {
          this.escala = { ...this.porColgar.travesanos(), s: 0, peso: 0 };
          this.porColgar.seguir();
          this.porColgar = null;
        } else this.recomponer();
      }
    }
    if (this.escala) this.trepar(dt, dy);
    else if (this.enAire > 0) this.volar();
    else if (this.marcha || (!this.acto && Math.abs(dx) > 40 * dt)) this.marchar(dx, dy);
    else if (!this.acto) this.estar();
    if (!this.marcha && Math.abs(dx) <= 40 * dt) this.compas = Math.max(0, this.compas - dt / 0.1);
    this.alentar(dt);
    t.paso(dt);
    if (this.compas > 0 && !this.escala) this.pisar();
  }

  /** Respira y parpadea haga lo que haga. */
  private alentar(dt: number): void {
    const { t } = this;
    if ((this.caraHasta -= dt) < 0) {
      this.caraHasta = Infinity;
      if (!this.ademan) this.poner('normal');
    }
    if (this.helado) return;
    t.P.cy = lerp(t.P.cy, t.O.cy + Math.sin(t.tiempo * 2.3) * 0.55, 0.3);
    this.parpadeo -= dt;
    if (this.parpadeo < 0) {
      t.P.par = this.parpadeo > -0.11 ? 1 : t.O.par;
      if (this.parpadeo < -0.11) this.parpadeo = 1.6 + Math.random() * 3;
    }
  }

  private estar(): void {
    const { t, dt } = this;
    const m = this.mirada;
    if (m) {
      const x = ((m.x - t.x) * t.mira) / 200;
      const y = (m.y - (t.y - 92)) / 170;
      t.ir({ ojx: acota(x, -1, 1), ojy: acota(y, -1, 1), cb: acota(y * 0.14, -0.16, 0.16) }, 9);
      if ((m.queda -= dt) < 0) {
        this.mirada = null;
        t.descansar('ojx', 'ojy', 'cb');
      }
    }
    const aire = Math.sin(t.tiempo * 2.3);
    this.rebote = Math.max(0, this.rebote - dt);
    t.O.tr = REPOSO.tr + aire * 0.008 + (this.rebote > 0 ? 0.14 : 0);
    t.O.hy = this.rebote > 0 ? 8 : 0;
    t.O.m1y = (this.lleva ? LLEVA[this.lleva].m1y! : REPOSO.m1y) + aire * 0.7;
  }

  // --- Andar --------------------------------------------------------------------

  private echarAAndar(): void {
    // Sale con el pie que tiene atrás.
    this.fase = 0.62;
    this.v = 0;
  }

  /** Las piernas las mueve el suelo: avanzan lo que avanza él, así que los pies no resbalan. */
  private marchar(dx: number, dy: number): void {
    const { t, dt } = this;
    if (this.compas === 0) this.echarAAndar();
    // Hacia el fondo o hacia acá, los pasos se ven de frente: cuenta lo que suba o baje.
    const fondo = Math.abs(dy) > Math.abs(dx) ? 1.5 * Math.abs(dy) : 0;
    const avance = dx * t.mira * (this.reves ? -1 : 1) + fondo;
    this.v += (Math.abs(avance) / dt - this.v) * (1 - Math.exp(-14 * dt));
    this.compas = Math.min(1, this.compas + dt / 0.09);
    const { zancada, apoyo } = this.ritmo();
    const tope = CADENCIA * dt;
    this.fase += acota((avance * apoyo) / zancada, -tope, tope);
    if (this.acto) return;
    // Los brazos, la espalda y la cabeza acompañan.
    const brio = this.brio();
    const ciclo = this.fase * Math.PI * 2;
    const vaiven = Math.sin(ciclo + 0.6);
    t.ir(
      {
        tr: lerp(0.07, 0.24, brio) + 0.03 * Math.sin(ciclo * 2),
        cb: lerp(-0.03, -0.1, brio) + 0.03 * Math.sin(ciclo * 2 + 1),
        ojx: 0.8,
        ojy: 0,
        m0x: REPOSO.m0x - 2 - 2.5 * Math.sin(ciclo),
        m0y: REPOSO.m0y - 1.5 * brio * Math.abs(Math.sin(ciclo)),
        ...(this.lleva
          ? { m1x: LLEVA[this.lleva].m1x! + 1.5 * vaiven, m1y: LLEVA[this.lleva].m1y! - 1.5 * vaiven }
          : {
              m1x: 15 + lerp(12, 17, brio) * vaiven,
              m1y: lerp(-44, -53, brio) - 6 * vaiven * vaiven,
            }),
      },
      24,
    );
  }

  private brio(): number {
    return acota(this.v / 300, 0, 1);
  }

  /** Lo que avanza con cada pie en el suelo y qué parte del tiempo lo tiene. Deprisa, va al trote. */
  private ritmo(): { readonly zancada: number; readonly apoyo: number } {
    const brio = this.brio();
    return { zancada: lerp(22, 38, brio), apoyo: lerp(0.6, 0.36, brio) };
  }

  private pisar(): void {
    const { t } = this;
    const brio = this.brio();
    const { zancada, apoyo } = this.ritmo();
    const fase = this.fase - Math.floor(this.fase);
    const k = suave(this.compas);
    for (const i of [0, 1] as const) {
      const u = (fase + i * 0.5) % 1;
      const medio = i ? 3 : -1;
      const talon = lerp(3, 6, brio);
      let [x, y, a] = [0, 0, 0];
      if (u < apoyo) {
        const q = u / apoyo;
        const despega = suave((q - 0.66) / 0.34);
        x = zancada * (0.5 - q);
        y = -talon * despega;
        a = (q < 0.16 ? -0.3 * (1 - q / 0.16) : 0) + 0.66 * despega;
      } else {
        const q = (u - apoyo) / (1 - apoyo);
        x = zancada * (suave(q) - 0.5);
        y = -talon * (1 - suave(q * 1.6)) - lerp(6, 11, brio) * Math.sin(Math.PI * q);
        a = lerp(0.66 + 0.5 * brio * Math.sin(Math.PI * Math.min(1, q * 1.5)), -0.3, suave(q));
      }
      t.P[`p${i}x`] = lerp(t.P[`p${i}x`], x + medio, k);
      t.P[`p${i}y`] = lerp(t.P[`p${i}y`], y, k);
      t.P[`p${i}a`] = lerp(t.P[`p${i}a`], a, k);
    }
    // Andando, lo más alto es con una pierna recta; al trote, con las dos en el aire.
    const paso = (fase: number, centro: number): number =>
      Math.cos(4 * Math.PI * (fase - centro));
    const trote = suave((brio - 0.3) / 0.5);
    const bota =
      -1 * (1 - trote) * paso(fase, apoyo / 2) - 3.4 * trote * paso(fase, (apoyo + 0.5) / 2);
    t.P.hy = lerp(t.P.hy, Math.max(bota + 1.5 * trote, t.agacharse()), k);
  }

  // --- Saltar -------------------------------------------------------------------

  /** Si sube o baja deprisa sin escala, está en el aire. */
  private sentirElAire(dt: number, dy: number): void {
    const v = dy / dt;
    const antes = this.vy;
    this.vy = v;
    if (this.escala || this.llevado || this.marcha) {
      this.enAire = 0;
      return;
    }
    if (Math.abs(v) > SALTO) this.enAire = 0.12;
    else if (this.enAire > 0) {
      const cae = antes > SALTO * 1.5 && Math.abs(v) < 1;
      this.enAire = cae ? 0 : this.enAire - dt;
      if (this.enAire <= 0) this.aterrizar(cae);
    }
  }

  private aterrizar(fuerte: boolean): void {
    this.enAire = 0;
    this.rebote = fuerte ? 0.09 : 0;
    if (!this.acto) this.reposar(...PIES, ...CUERPO, 'm0x', 'm0y', 'm1x', 'm1y');
  }

  private volar(): void {
    const { t } = this;
    const sube = this.vy < 0;
    t.ir(
      sube
        ? { p0x: -11, p0y: -3, p0a: 0.75, p1x: 8, p1y: -9, p1a: 0.3, tr: 0.16, hy: -1, cb: -0.1 }
        : { p0x: -7, p0y: -8, p0a: 0.3, p1x: 11, p1y: -3, p1a: -0.2, tr: 0.05, hy: -1, cb: 0.08 },
      17,
    );
    t.ir({ m0x: -21, m0y: sube ? -36 : -46 }, 14);
    if (!this.lleva && !this.acto) t.ir({ m1x: sube ? 24 : 20, m1y: sube ? -66 : -88 }, 14);
  }

  // --- Trepar ---------------------------------------------------------------------

  /**
   * Manos y pies van de travesaño en travesaño, por turnos, y no resbalan: cada uno sigue en su sitio
   * mientras sube el cuerpo. La cuenta va en medios travesaños, que es lo que sube con cada tirón.
   */
  private trepar(dt: number, dy: number): void {
    const { t } = this;
    const e = this.escala!;
    if (t.vista !== 'espalda') return;
    const medio = e.paso / 2;
    e.s -= dy / medio;
    e.peso = Math.min(1, e.peso + dt / 0.16);
    const peso = 0.3 + 0.7 * e.peso;
    const pon = (canal: Canal, v: number): void => {
      t.P[canal] = t.O[canal] = lerp(t.P[canal], v, peso);
    };
    /** Lo que ha subido, contado desde un travesaño. */
    const s = e.s - e.altura / medio;
    const alcance = Math.floor((96 / medio + 0.22) / 2) * 2;
    for (const i of [0, 1] as const) {
      const lado = i ? 1 : -1;
      const mano = Actor.turno(s, i, alcance);
      pon(`m${i}x`, lado * (e.ancho + 2.5 * mano.lejos));
      pon(`m${i}y`, -mano.alto * medio - 2 * mano.lejos);
      // Cada pie va con la mano del otro lado. Abajo del todo pisa el suelo.
      const pie = Actor.turno(s, i ? 0 : 1, 2);
      const alto = Math.max(pie.alto, -e.s) * medio;
      pon(`p${i}x`, lado * (10 + 4 * pie.lejos + Math.max(0, alto) * 0.16));
      pon(`p${i}y`, -alto - 2.4 * pie.lejos);
      pon(`p${i}a`, 0);
    }
    const onda = Math.sin(Math.PI * (s - 0.8));
    pon('hx', 1.9 * onda);
    pon('tr', 0.055 * onda);
    pon('cb', -0.05 * onda);
    pon('hy', Math.min(5, Math.max(0, e.s) * 3));
  }

  /**
   * A qué altura está un miembro, y cuánto se aparta mientras cambia de travesaño. Los dos pasan por todos:
   * uno va siempre medio cuerpo por delante.
   */
  private static turno(s: number, cual: Lado, alcance: number): { alto: number; lejos: number } {
    const retraso = cual ? 1.5 : 0.5;
    const u = (s - retraso) / 2;
    const n = Math.floor(u);
    const k = suave((u - n) / 0.36);
    const agarrado = 2 * n + alcance + (cual ? 2 : 0) + 2 * (k - 1);
    return { alto: agarrado - s, lejos: Math.sin(Math.PI * k) };
  }

  // --- Piezas de los gestos -------------------------------------------------------

  *esperar(ms: number): Acto {
    for (let q = 0; q < ms / 1000; q += this.dt) yield;
  }

  /** Va de 0 a 1 en ese tiempo. */
  *durante(ms: number, f: (k: number) => void): Acto {
    for (let q = 0; q < ms / 1000; ) {
      q += this.dt;
      f(Math.min(1, (q * 1000) / ms));
      yield;
    }
  }

  soltar(nombre: NombrePieza, x: number, y: number, hacia: Punto, tamano = 1): void {
    const lado = this.reves ? -1 : 1;
    this.alrededor.soltar(nombre, x * lado, y, [hacia[0] * lado, hacia[1]], tamano);
  }

  sonar(efecto: Efecto): void {
    this.alrededor.sonar(efecto);
  }

  /** Lleva la mano libre a un sitio. Si tiene algo en ella, no lo suelta. */
  mano(x: number, y: number, prisa = 14, delante = false): boolean {
    if (this.lleva) return false;
    this.t.delante = delante;
    this.t.ir({ m1x: x, m1y: y }, prisa);
    return true;
  }

  /** Vuelven al reposo esos canales. La mano que lleva algo tiene el suyo. */
  reposar(...canales: Canal[]): void {
    const { t, lleva } = this;
    t.descansar(...canales);
    if (!lleva) return;
    for (const [canal, v] of Object.entries(LLEVA[lleva]) as [Canal, number][]) {
      if (canales.length === 0 || canales.includes(canal)) t.O[canal] = v;
    }
  }

  /** Se vuelve hacia atrás, o deja de estarlo. */
  *volverse(): Acto {
    this.giro = 0;
    this.reves = !this.reves;
    yield* this.esperar(GIRO * 1000);
  }

  /** Se pone de espaldas o de lado. */
  *ponerse(vista: 'lado' | 'espalda', alGirar?: () => void): Acto {
    yield* this.durante(60, (k) => (this.plano = 1 - 0.78 * suave(k)));
    this.t.vista = vista;
    this.t.olvidar();
    alGirar?.();
    yield* this.durante(75, (k) => (this.plano = 0.22 + 0.78 * suave(k)));
    this.plano = 1;
  }

  congelar(lo: boolean): void {
    this.helado = lo;
  }

  /** Vuelve a ser el de siempre, sin saltos: lo que cambia de golpe es solo lo que no se nota. */
  private recomponer(): void {
    const { t } = this;
    if (this.reves) {
      this.reves = false;
      this.giro = 0;
    }
    this.plano = 1;
    this.helado = false;
    this.tumbo = 0;
    t.viento = 0;
    t.delante = false;
    t.diapason = false;
    t.mazo = 'espalda';
    if (t.gorroEn !== 'cabeza') {
      t.gorroEn = 'cabeza';
      t.fijar({ gx: 0, gy: 0, ga: 0 });
    }
    if (!this.escala) {
      t.vista = 'lado';
      if (t.maletin === 'espalda') t.maletin = 'mano';
      else if (t.maletin !== 'mano') this.cogerMaletin();
    }
    t.libre[0] = false;
    t.libre[1] = this.lleva === null || this.lleva === 'palma';
    t.util = this.lleva === 'fuelle' ? null : this.lleva;
    t.fuelle = this.lleva === 'fuelle' ? 'una' : 'no';
    t.P.ag = t.O.ag = 0;
    t.prisas = {};
    this.reposar();
    if (this.caraHasta === Infinity) this.poner('normal');
  }

  // --- El maletín -------------------------------------------------------------------

  /** Lo deja en el suelo, donde está. */
  *dejarMaletin(): Acto {
    const { t } = this;
    if (t.maletin !== 'mano') return;
    t.ir({ hy: 5, tr: 0.16, m0y: -ASA, m0x: -18, ojy: 0.7, cb: 0.1 }, 26);
    yield* this.esperar(120);
    this.posarMaletin();
    this.sonar('toque');
  }

  /** De golpe, a su lado. */
  posarMaletin(): void {
    const { t } = this;
    t.sueloX = t.x + t.mano(0)[0] * t.mira * (this.reves ? -1 : 1);
    t.maletin = 'suelo';
    t.libre[0] = true;
    t.caja.ang = t.caja.vel = 0;
  }

  /** Lo recoge sin pararse a ello. */
  cogerMaletin(): void {
    const { t } = this;
    if (t.maletin === 'suelo' || t.maletin === 'asiento') t.lejania = 1;
    t.maletin = 'mano';
    t.libre[0] = false;
  }
}
