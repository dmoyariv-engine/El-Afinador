// El títere: los huesos, los contactos y la física del afinador. No dibuja ni sabe de Phaser: con una postura
// da la lista de piezas que hay que colocar. Así lo usan igual el juego, los tests y arte/, que con él dibuja
// las viñetas. Por eso este archivo no importa nada.
// El origen está entre las botas, mira a la derecha y la «y» crece hacia abajo. Los ángulos van en radianes.

export type Punto = readonly [x: number, y: number];
export type Boca = 'recta' | 'sonrisa' | 'esfuerzo' | 'oh' | 'sopla' | 'bosteza' | 'torcida';
/** Ojos que no se abren: cerrados, de risa o apretados. */
export type Ojos = 'cerrado' | 'risa' | 'prieto';

/** Piezas dibujadas en arte/protagonista.js. En el juego llevan `af_` delante. */
export type PiezaTitere =
  | `boca_${Boca}`
  | Ojos
  | 'antebrazo'
  | 'bota'
  | 'bota_detras'
  | 'brazo'
  | 'cabeza'
  | 'cabeza_calva'
  | 'canilla'
  | 'ceja'
  | 'cola'
  | 'cola_crema'
  | 'cola_fin'
  | 'correas'
  | 'cuello'
  | 'cuello_espalda'
  | 'diapason'
  | 'espalda'
  | 'faldon_atras'
  | 'faldon_delante'
  | 'faldon_espalda'
  | 'fuelle_boca'
  | 'fuelle_cuero'
  | 'fuelle_pala'
  | 'gorro_base'
  | 'gorro_medio'
  | 'gorro_punta'
  | 'maletin'
  | 'mano'
  | 'mano_dorso'
  | 'mazo'
  | 'muslo'
  | 'nariz'
  | 'nuca'
  | 'ojo_a'
  | 'ojo_b'
  | 'parpado_1'
  | 'parpado_2'
  | 'pupila'
  | 'puno'
  | 'tronco'
  | 'tronco_diapason';
/** Lo que no es suyo, pero lleva encima: lo que tiene en la mano, el nido y las chapas del gorro. */
export type Ajena = 'util' | 'nido' | `chapa${number}`;

/** Una pieza en su sitio. Las de la parte de atrás (`lejos`) se pintan más oscuras. */
export type Colocada = readonly [
  nombre: PiezaTitere | Ajena,
  x: number,
  y: number,
  angulo: number,
  escalaX: number,
  escalaY: number,
  lejos: boolean,
];

const LARGO = { muslo: 15, canilla: 13, brazo: 17, antebrazo: 15.5 };
const TOBILLO = 9;
/** Tamaño del maletín y altura del asa cuando está en el suelo. */
const MALETIN = 0.86;
export const ASA = 34.6 * MALETIN;
const CADERA = -35.5;
const CUELLO: Punto = [2, -41];
const HOMBRO: readonly [Punto, Punto] = [
  [-4, -33.5],
  [8.5, -34],
];
const HOMBRO_ESPALDA: readonly [Punto, Punto] = [
  [-14, -34],
  [14, -34],
];
/** Del maletín de la espalda a la mano, y del gorro a donde se sujeta. */
const RAIZ_PIERNA: readonly [Punto, Punto] = [
  [-3, -1.5],
  [3.5, -1.5],
];
const TRAMO_COLA = 9;
const LADOS = [0, 1] as const;
export type Lado = (typeof LADOS)[number];
/** Dónde va prendida cada chapa: tramo del gorro y sitio en él, por orden de llegada. */
const CHAPAS: readonly (readonly [tramo: 0 | 1 | 2, x: number, y: number])[] = [
  [0, -3.5, -14],
  [0, -11, -12.5],
  [0, -7.5, -21.5],
  [1, -4.5, -5],
  [1, 4, -6],
  [1, -1, -13.5],
  [2, -1, -4.5],
];

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const acota = (v: number, a: number, b: number): number => Math.min(b, Math.max(a, v));
export const suave = (t: number): number => {
  const k = acota(t, 0, 1);
  return k * k * (3 - 2 * k);
};
const girar = ([x, y]: Punto, a: number): Punto => [
  x * Math.cos(a) - y * Math.sin(a),
  x * Math.sin(a) + y * Math.cos(a),
];
const sumar = (a: Punto, b: Punto): Punto => [a[0] + b[0], a[1] + b[1]];

interface Miembro {
  readonly primero: number;
  readonly segundo: number;
  readonly union: Punto;
  readonly fin: Punto;
}

/** Dos huesos hacia un punto. Las piezas cuelgan hacia abajo: el ángulo 0 es la vertical. */
export function alcanzar(
  desde: Punto,
  hasta: Punto,
  l1: number,
  l2: number,
  codo: number,
): Miembro {
  const dx = hasta[0] - desde[0];
  const dy = hasta[1] - desde[1];
  const d = acota(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.05);
  const base = Math.atan2(-dx, dy);
  const a = Math.acos(acota((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const primero = base + codo * a;
  const union = sumar(desde, girar([0, l1], primero));
  const fin = sumar(desde, girar([0, d], base));
  return { primero, segundo: Math.atan2(-(fin[0] - union[0]), fin[1] - union[1]), union, fin };
}

/**
 * Los canales de la postura, en reposo. Cada uno va hacia su objetivo con su propia prisa.
 * ox: el cuerpo entero · hx, hy: cadera · tr: tronco · cb, cy: cabeza · p0, p1: pies (el de este lado y el
 * otro) · m0, m1: manos · ojx, ojy, par, cej, cejr: ojos y cejas · fx, fy, fa, fo, fe: fuelle (sitio,
 * ángulo, abertura, tamaño) · mz, ut: ángulo y tamaño de lo que lleve en la mano 1 · go: gorro · gx, gy, ga: gorro por los aires.
 */
export const REPOSO = {
  ox: 0,
  hx: 0,
  hy: 0,
  tr: 0.03,
  cb: 0,
  cy: 0,
  p0x: -5,
  p0y: 0,
  p0a: 0,
  p1x: 6,
  p1y: 0,
  p1a: 0,
  m0x: -17,
  m0y: -37.5,
  m1x: 17,
  m1y: -44,
  ojx: 0.5,
  ojy: 0,
  cej: 0,
  cejr: 0,
  par: 0,
  fx: 50,
  fy: -66,
  fa: 0,
  fo: 0.3,
  fe: 0,
  ag: 0,
  mz: 0,
  ut: 1,
  go: 0,
  gx: 0,
  gy: 0,
  ga: 0,
};
export type Canal = keyof typeof REPOSO;
export type Postura = Partial<Record<Canal, number>>;
const CANALES = Object.keys(REPOSO) as Canal[];

type Par = [number, number];

export class Titere {
  /** Dónde está en la escena, en sus unidades. Solo importa cuánto cambia. */
  x = 0;
  y = 0;
  mira: 1 | -1 = 1;
  readonly P: Record<Canal, number> = { ...REPOSO };
  readonly O: Record<Canal, number> = { ...REPOSO };
  prisa = 14;
  prisas: Postura = {};
  vista: 'lado' | 'espalda' = 'lado';
  boca: Boca = 'recta';
  ojos: Ojos | null = null;
  maletin: 'mano' | 'suelo' | 'asiento' | 'espalda' = 'mano';
  readonly caja = { ang: 0, vel: 0, y: 0 };
  /** Cuánto se remueve solo el maletín: a 1 tiembla, y se va calmando. */
  inquietud = 0;
  /** Dónde ha dejado el maletín, en la escena. */
  sueloX = 0;
  /** Lo que tarda en llegarle a la mano cuando lo recoge deprisa: de 1, en el suelo, a 0. */
  lejania = 0;
  mazo: 'espalda' | 'mano' = 'espalda';
  /** En una mano cuando lo lleva; con las dos, cuando sopla. */
  fuelle: 'no' | 'una' | 'dos' = 'no';
  /** El diapasón en la mano, y si lo lleva en el bolsillo. */
  diapason = false;
  bolsillo = false;
  /** Lleva algo en la mano 1, y si cuelga de ella o se apoya encima. */
  util: 'cuelga' | 'palma' | null = null;
  nido = false;
  chapas = 0;
  /** Si cada mano está abierta. */
  readonly libre: [boolean, boolean] = [false, true];
  /** El antebrazo del otro lado pasa por delante de la cara. */
  delante = false;
  gorroEn: 'cabeza' | 'mano' | 'aire' = 'cabeza';
  readonly gorro: Par = [-0.1, -0.35];
  private readonly vgorro: Par = [0, 0];
  private readonly faldas: Par = [0, 0];
  private readonly vfaldas: Par = [0, 0];
  private readonly cola = Array.from({ length: 6 }, (_, i) => {
    const [x, y] = [-14 - i * 3, -70 + i * 9];
    return { x, y, px: x, py: y };
  });
  private antes: { x: number; y: number; cx: number; cy: number; mx: number; my: number } | null =
    null;
  private vx: number | null = null;
  private vm: number | null = null;
  tiempo = 0;
  /** Aire que le da de cara. */
  viento = 0;

  /** Objetivos nuevos. Con prisa, esos canales van a su propio ritmo. */
  ir(objetivos: Postura, prisa?: number): this {
    Object.assign(this.O, objetivos);
    if (prisa) for (const k of Object.keys(objetivos) as Canal[]) this.prisas[k] = prisa;
    return this;
  }

  /** De golpe. */
  fijar(valores: Postura): this {
    Object.assign(this.P, valores);
    Object.assign(this.O, valores);
    return this;
  }

  /** Vuelven al reposo esos canales, o todos. */
  descansar(...canales: Canal[]): this {
    for (const k of canales.length ? canales : CANALES) {
      this.O[k] = REPOSO[k];
      delete this.prisas[k];
    }
    return this;
  }

  /** Dónde queda cada articulación con la postura de ahora. */
  huesos(): {
    cadera: Punto;
    cuello: Punto;
    hombros: readonly [Punto, Punto];
    en: (q: Punto) => Punto;
  } {
    const { P } = this;
    const espalda = this.vista === 'espalda';
    const cadera: Punto = [P.ox + P.hx, CADERA + P.hy];
    const en = (q: Punto): Punto => sumar(cadera, girar(q, P.tr));
    const [cerca, lejos] = espalda ? HOMBRO_ESPALDA : HOMBRO;
    return {
      cadera,
      cuello: en(espalda ? [0, -41] : CUELLO),
      hombros: [en(cerca), en(lejos)],
      en,
    };
  }

  /** Cuánto tiene que bajar la cadera para que las dos piernas lleguen a donde pisan. */
  agacharse(): number {
    const { P } = this;
    let baja = -Infinity;
    for (const i of LADOS) {
      const raiz = girar(RAIZ_PIERNA[i], P.tr * 0.3);
      const tobillo = this.tobillo(i);
      const dx = tobillo[0] - (P.ox + P.hx + raiz[0]);
      const largo = LARGO.muslo + LARGO.canilla - 0.3;
      const alto = Math.sqrt(Math.max(0, largo * largo - dx * dx));
      baja = Math.max(baja, tobillo[1] - alto - (CADERA + raiz[1]));
    }
    return baja;
  }

  private tobillo(i: Lado): Punto {
    const { P } = this;
    const pie: Punto = [P.ox + P[`p${i}x`], P[`p${i}y`]];
    return sumar(pie, girar([0, -TOBILLO], P[`p${i}a`]));
  }

  /** Un instante más: la postura se acerca a su objetivo y se mueve lo que cuelga. */
  paso(dt: number): void {
    this.tiempo += dt;
    const { P, O } = this;
    for (const k of CANALES) {
      P[k] += (O[k] - P[k]) * (1 - Math.exp(-(this.prisas[k] ?? this.prisa) * dt));
    }
    this.lejania = Math.max(0, this.lejania - dt / 0.16);
    const { cuello } = this.huesos();
    const ahora = { x: this.x, y: this.y, cx: cuello[0], cy: cuello[1], mx: P.m0x, my: P.m0y };
    const a = this.antes ?? ahora;
    this.antes = ahora;
    // Velocidad de la cabeza y de la mano, vistas desde la escena pero en el sentido en que mira.
    const vx = ((ahora.x - a.x) * this.mira + ahora.cx - a.cx) / dt;
    const vy = (ahora.y - a.y + ahora.cy - a.cy) / dt;
    const vm = ((ahora.x - a.x) * this.mira + ahora.mx - a.mx) / dt;
    const ax = acota((vx - (this.vx ?? vx)) / dt, -2500, 2500);
    const am = acota((vm - (this.vm ?? vm)) / dt, -2500, 2500);
    this.vx = vx;
    this.vm = vm;
    this.balancear(am, dt);
    this.ondear(vx, vy, ax, dt);
    const mov: Punto = [(ahora.x - a.x) * this.mira, ahora.y - a.y];
    this.arrastrar(mov, cuello, dt);
  }

  private get temblor(): number {
    return Math.sin(this.tiempo * 40) * 0.13 * this.inquietud;
  }

  /** El maletín es un péndulo colgado del puño. */
  private balancear(am: number, dt: number): void {
    const { caja } = this;
    this.inquietud = Math.max(0, this.inquietud - dt * 1.8);
    if (this.maletin !== 'mano') return;
    const tira = -(520 / 22) * Math.sin(caja.ang) - 3.4 * caja.vel;
    caja.vel += (tira + (am / 22) * 0.5 * Math.cos(caja.ang)) * dt;
    caja.ang = acota(caja.ang + caja.vel * dt, -0.6, 0.6);
  }

  /** La punta del gorro se queda atrás y vuelve, y los faldones siguen a las piernas y al aire. */
  private ondear(vx: number, vy: number, ax: number, dt: number): void {
    const { P, gorro, vgorro, faldas, vfaldas } = this;
    const aire = vx + this.viento;
    const meta: Par =
      this.vista === 'espalda'
        ? [0.1 * Math.sin(this.tiempo * 2), 0.34 + acota(vy * 0.002, -0.3, 0.3)]
        : [
            -0.12 - acota(aire * 0.0011, -0.25, 0.3) + P.cb * 0.25,
            -0.42 - acota(aire * 0.0017, -0.4, 0.45) + acota(vy * 0.002, -0.4, 0.4),
          ];
    const atras = Math.min(P.p0x, P.p1x) - P.hx;
    const delante = Math.max(P.p0x, P.p1x) - P.hx;
    const metaFaldas: Par = [
      acota(-(atras + 6) * 0.022, -0.1, 0.5) + acota(aire * 0.0011, -0.15, 0.34),
      acota(-(delante - 7) * 0.018, -0.35, 0.1) + acota(aire * 0.0005, -0.1, 0.12),
    ];
    for (const i of LADOS) {
      const fuerza = (meta[i] - gorro[i]) * (i ? 90 : 150) - vgorro[i] * (i ? 7 : 11);
      vgorro[i] += (fuerza - ax * (i ? 0.02 : 0.008)) * dt;
      gorro[i] = acota(gorro[i] + vgorro[i] * dt, -1.2, 1.1);
      vfaldas[i] += ((metaFaldas[i] - faldas[i]) * 160 - vfaldas[i] * 13) * dt;
      faldas[i] += vfaldas[i] * dt;
    }
  }

  /** La bufanda es una cuerda de cinco tramos. Vive en el sentido en que mira. */
  private arrastrar([mx, my]: Punto, cuello: Punto, dt: number): void {
    const { cola, tiempo } = this;
    const espalda = this.vista === 'espalda';
    const ancla = sumar(cuello, espalda ? [-5, 7] : [-12, 3.5]);
    for (const [i, q] of cola.entries()) {
      if (i === 0) {
        [q.x, q.y] = ancla;
        continue;
      }
      q.x -= mx;
      q.y -= my;
      q.px -= mx;
      q.py -= my;
      const ix = (q.x - q.px) * 0.93;
      const iy = (q.y - q.py) * 0.93;
      q.px = q.x;
      q.py = q.y;
      const soplo = espalda
        ? Math.sin(tiempo * 1.7) * 14
        : -46 - 34 * Math.sin(tiempo * 2.3 - i * 0.7) - this.viento * 2;
      q.x += ix + soplo * dt * dt * 2.2;
      q.y += iy + 330 * dt * dt;
    }
    for (let vuelta = 0; vuelta < 8; vuelta++) {
      for (let i = 1; i < cola.length; i++) {
        const p = cola[i - 1]!;
        const q = cola[i]!;
        const dx = q.x - p.x;
        const dy = q.y - p.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = (d - TRAMO_COLA) / d;
        const parte = i === 1 ? 1 : 0.5;
        if (i > 1) {
          p.x += dx * k * parte;
          p.y += dy * k * parte;
        }
        q.x -= dx * k * parte;
        q.y -= dy * k * parte;
        // No atraviesa el cuerpo.
        if (!espalda && i < 4) q.x = Math.min(q.x, ancla[0] - 2 - i * 1.4);
      }
    }
  }

  voltear(mira: 1 | -1): void {
    if (mira === this.mira) return;
    this.mira = mira;
    this.caja.ang *= -1;
    this.caja.vel *= -1;
    this.olvidar();
  }

  /** Ha cambiado de sitio sin recorrer el camino: nada tira de lo que cuelga. */
  olvidar(): void {
    this.antes = null;
    this.vx = null;
    this.vm = null;
  }

  /** Dónde está el asa del maletín que ha dejado, desde las botas. */
  get suelo(): number {
    return (this.sueloX - this.x) * this.mira;
  }

  private brazo(i: Lado, hombro: Punto): Miembro {
    const { P } = this;
    const codo = this.vista === 'espalda' ? (i ? -1 : 1) : 1;
    const meta: Punto = [P.ox + P[`m${i}x`], P[`m${i}y`]];
    return alcanzar(hombro, meta, LARGO.brazo, LARGO.antebrazo, codo);
  }

  /** Dónde está cada mano, desde las botas. */
  mano(i: Lado): Punto {
    return this.brazo(i, this.huesos().hombros[i]).fin;
  }

  /** La punta del fuelle y hacia dónde sopla. */
  get boquilla(): { readonly x: number; readonly y: number; readonly angulo: number } {
    const { P } = this;
    const [x, y] = sumar([P.ox + P.fx, P.fy], girar([20 * P.fe, 0], P.fa));
    return { x, y, angulo: P.fa };
  }

  /** Dónde se apoya el gorro. */
  get coronilla(): Punto {
    const { P } = this;
    const a = P.tr * 0.35 + P.cb;
    const [x, y] = this.huesos().cuello;
    return sumar([x + P.cy * 0.3, y + P.cy], girar([this.vista === 'espalda' ? 0 : 1.2, -30.5], a));
  }

  /** Centro del maletín, desde las botas. */
  get centroCaja(): Punto {
    const { P } = this;
    if (this.maletin === 'espalda') return [P.ox, CADERA + P.hy - 20];
    if (this.maletin !== 'mano') return [this.suelo, -ASA / 2];
    return sumar(this.mano(0), girar([0, 20 * MALETIN], this.caja.ang));
  }

  /** Las piezas, por orden de pintado. */
  piezas(): Colocada[] {
    const lista: Colocada[] = [];
    const pon: Poner = (nombre, [x, y], a = 0, sx = 1, sy = sx, lejos = false) => {
      lista.push([nombre, x, y, a, sx, sy, lejos]);
    };
    if (this.vista === 'espalda') this.deEspaldas(pon);
    else this.deLado(pon);
    return lista;
  }

  private pierna(pon: Poner, i: Lado): void {
    const { P } = this;
    const espalda = this.vista === 'espalda';
    const { cadera } = this.huesos();
    const lejos = !espalda && i === 1;
    const lado = i ? 1 : -1;
    const raiz = espalda
      ? sumar(cadera, [lado * 7.5, -1])
      : sumar(cadera, girar(RAIZ_PIERNA[i], P.tr * 0.3));
    const codo = espalda ? -lado : -1;
    const r = alcanzar(raiz, this.tobillo(i), LARGO.muslo, LARGO.canilla, codo);
    pon(espalda ? 'bota_detras' : 'bota', r.fin, P[`p${i}a`], 1, 1, lejos);
    pon('canilla', r.union, r.segundo, espalda && i ? -1 : 1, 1, lejos);
    pon('muslo', raiz, r.primero, 1, 1, lejos);
  }

  private bufanda(pon: Poner): void {
    const { cola } = this;
    for (let i = cola.length - 2; i >= 0; i--) {
      const [q, sigue] = [cola[i]!, cola[i + 1]!];
      const nombre = i === cola.length - 2 ? 'cola_fin' : i === 2 ? 'cola_crema' : 'cola';
      pon(nombre, [q.x, q.y], Math.atan2(-(sigue.x - q.x), sigue.y - q.y), 0.92, 1);
    }
  }

  /** Tres tramos de fieltro y las chapas. Puede estar en la cabeza, en la mano o volando. */
  private sombrero(pon: Poner, angulo: number, mano: Punto): void {
    const { P } = this;
    const espalda = this.vista === 'espalda';
    let base = this.coronilla;
    let a = angulo + P.go - (espalda ? 0 : 0.05);
    if (this.gorroEn === 'aire') {
      base = sumar(base, [P.gx, P.gy]);
      a += P.ga;
    } else if (this.gorroEn === 'mano') {
      a = P.ga;
      base = sumar(mano, girar([-22, -1], a));
    }
    const medio = sumar(base, girar([-1.2, -24], a));
    const am = a + this.gorro[0];
    const punta = sumar(medio, girar([-1, -16.5], am));
    const ap = am + this.gorro[1];
    const prender = (tramo: number, sitio: Punto, ang: number): void => {
      if (espalda) return;
      for (const [i, [suyo, x, y]] of CHAPAS.entries()) {
        if (i < this.chapas && suyo === tramo)
          pon(`chapa${i}`, sumar(sitio, girar([x, y], ang)), ang);
      }
    };
    pon('gorro_punta', punta, ap);
    prender(2, punta, ap);
    pon('gorro_medio', medio, am);
    prender(1, medio, am);
    pon('gorro_base', base, a);
    prender(0, base, a);
  }

  private deEspaldas(pon: Poner): void {
    const { P, caja } = this;
    const { cadera, cuello, hombros, en } = this.huesos();
    const angulo = P.tr * 0.35 + P.cb;
    const cabeza = sumar(cuello, [P.cy * 0.3, P.cy]);
    const colgado = this.maletin === 'espalda';
    for (const i of LADOS) this.pierna(pon, i);
    for (const i of LADOS) {
      // Cada media falda se abre con la rodilla que sube.
      const otra = i ? P.p0y : P.p1y;
      const sube = acota((otra - P[`p${i}y`]) / 24, 0, 1);
      const a = P.tr + (i ? -1 : 1) * sube * 0.34;
      pon('faldon_espalda', cadera, a, i ? -1 : 1, 0.72 - 0.28 * sube);
    }
    if (this.mazo === 'espalda' && !colgado) pon('mazo', en([9, -10]), P.tr + 0.45, 0.9);
    pon('espalda', cadera, P.tr);
    if (colgado) {
      pon('correas', cadera, P.tr);
      if (this.mazo === 'espalda') pon('mazo', en([12, -4]), P.tr + 0.5, 0.9);
      pon('maletin', en([0, -31 + caja.y]), P.tr + caja.ang, 0.66, 0.7);
    } else if (this.maletin === 'suelo') pon('maletin', [this.suelo, -ASA], 0, MALETIN);
    if (this.nido) pon('nido', en([0, -32]), P.tr, 0.42);
    // Los brazos, por encima de todo lo demás: lo que importa es ver cómo se agarra.
    for (const i of LADOS) {
      const r = this.brazo(i, hombros[i]);
      pon('mano_dorso', r.fin);
      pon('antebrazo', r.union, r.segundo);
      pon('brazo', hombros[i], r.primero);
    }
    pon('nuca', cabeza, angulo);
    this.sombrero(pon, angulo, cabeza);
    this.bufanda(pon);
    pon('cuello_espalda', sumar(cabeza, [0, 4]), angulo * 0.5);
  }

  private deLado(pon: Poner): void {
    const { P, caja } = this;
    const { cadera, cuello, hombros, en } = this.huesos();
    const angulo = P.tr * 0.35 + P.cb;
    const cabeza = sumar(cuello, [P.cy * 0.3, P.cy]);
    if (this.maletin === 'espalda') pon('maletin', en([-17, -38]), P.tr + 0.12, 0.5, 0.84);
    if (this.nido) pon('nido', en([-21, -33]), P.tr - 0.1, 0.4);
    if (this.mazo === 'espalda') pon('mazo', en([-7, -8]), P.tr - 0.42, 0.9);
    this.bufanda(pon);
    if (this.fuelle !== 'no') this.agarrarFuelle();

    const otro = this.brazo(1, hombros[1]);
    const mano1 = (): void => {
      if (this.mazo === 'mano') pon('mazo', otro.fin, P.mz, 0.9);
      if (this.diapason) pon('diapason', otro.fin, P.mz);
      if (this.fuelle === 'una') this.ponerFuelle(pon);
      const palma = this.util === 'palma';
      if (this.util === 'cuelga') pon('util', sumar(otro.fin, [0, 1]), P.mz, P.ut);
      this.ponerMano(pon, otro, 1, !this.delante);
      if (palma) pon('util', sumar(otro.fin, [2, -3]), P.mz, P.ut);
    };
    if (!this.delante) mano1();
    pon('brazo', hombros[1], otro.primero, 1, 1, true);

    if (this.maletin === 'asiento') {
      // Sentado al borde: el maletín tapa el faldón de atrás y las piernas cuelgan por delante.
      pon('faldon_atras', en([0, -1]), 0.16);
      this.pierna(pon, 1);
      pon('maletin', [this.suelo, -ASA], 0, MALETIN);
      this.pierna(pon, 0);
      pon('faldon_delante', en([1, -2]), -0.62, 0.9, 0.62);
    } else {
      this.pierna(pon, 1);
      this.pierna(pon, 0);
      pon('faldon_atras', en([0, -1]), P.tr * 0.5 + this.faldas[0]);
      pon('faldon_delante', en([1, -1]), P.tr * 0.5 + this.faldas[1]);
    }
    pon(this.bolsillo && !this.diapason ? 'tronco_diapason' : 'tronco', cadera, P.tr);
    this.rostro(pon, cabeza, angulo);
    if (this.gorroEn === 'mano') {
      // Por delante de todo: lo lleva en la mano.
      pon('cuello', sumar(cabeza, [0.5, 5.6]), angulo * 0.4 + P.tr * 0.3);
      this.sombrero(pon, angulo, otro.fin);
    } else {
      this.sombrero(pon, angulo, otro.fin);
      this.cejas(pon, cabeza, angulo);
      pon('cuello', sumar(cabeza, [0.5, 5.6]), angulo * 0.4 + P.tr * 0.3);
    }
    if (this.fuelle === 'dos') this.ponerFuelle(pon);
    if (this.delante) mano1();

    if (this.maletin === 'suelo') pon('maletin', [this.suelo, -ASA], this.temblor, MALETIN);
    const uno = this.brazo(0, hombros[0]);
    if (this.maletin === 'mano') {
      const k = this.lejania;
      const asa: Punto = [lerp(uno.fin[0], this.suelo, k), lerp(uno.fin[1], -ASA, k)];
      pon('maletin', asa, caja.ang * (1 - k) + this.temblor, MALETIN);
    }
    this.ponerMano(pon, uno, 0, false);
    pon('brazo', hombros[0], uno.primero);
  }

  private ponerMano(pon: Poner, r: Miembro, i: Lado, lejos: boolean): void {
    const muneca = sumar(r.union, girar([0, LARGO.antebrazo - 3.2], r.segundo));
    pon(this.libre[i] ? 'mano' : 'puno', muneca, r.segundo, 1, 1, lejos);
    pon('antebrazo', r.union, r.segundo, 1, 1, lejos);
  }

  private rostro(pon: Poner, cabeza: Punto, angulo: number): void {
    const { P } = this;
    const en = (q: Punto): Punto => sumar(cabeza, girar(q, angulo));
    const destocado = this.gorroEn !== 'cabeza';
    pon(destocado ? 'cabeza_calva' : 'cabeza', cabeza, angulo);
    const ojos = this.ojos ?? (P.par > 0.85 ? 'cerrado' : null);
    const cuencas = [
      [[13.6, -19.6], 'ojo_b', 0.96],
      [[3.6, -19], 'ojo_a', 1],
    ] as const;
    for (const [sitio, nombre, escala] of cuencas) {
      if (ojos) {
        // Apretados, los dos picos se miran.
        const lado = ojos === 'prieto' && nombre === 'ojo_b' ? -1 : 1;
        pon(ojos, en(sitio), angulo, escala * lado, escala);
        continue;
      }
      pon(nombre, en(sitio), angulo);
      const mirada: Punto = [
        sitio[0] + acota(P.ojx, -1, 1) * 2.5,
        sitio[1] + acota(P.ojy, -1, 1) * 2.7,
      ];
      pon('pupila', en(mirada), angulo);
      if (P.par > 0.25) pon(P.par > 0.55 ? 'parpado_2' : 'parpado_1', en(sitio), angulo, escala);
    }
    pon(`boca_${this.boca}`, en([9.6, -6.6]), angulo);
    pon('nariz', en([14.4, -14.4]), angulo + (this.boca === 'sopla' ? -0.08 : 0), 0.86, 0.9);
    if (destocado) this.cejas(pon, cabeza, angulo);
  }

  private cejas(pon: Poner, cabeza: Punto, angulo: number): void {
    const { P } = this;
    for (const [x, y, s] of [
      [14, -26.6, 1],
      [3, -26.2, -1],
    ] as const) {
      const a = angulo - s * P.cejr * 0.4 + 0.08 * s;
      pon('ceja', sumar(cabeza, girar([x, y - P.cej * 3], angulo)), a, s > 0 ? 0.92 : 1, 1);
    }
  }

  /** Las manos van a los mangos, o el fuelle a la mano que lo lleva. */
  private agarrarFuelle(): void {
    const { P } = this;
    if (this.fuelle === 'una') {
      const [x, y] = this.mano(1);
      const largo = girar([43 * P.fe, 0], P.fa);
      P.fx = x - P.ox + largo[0];
      P.fy = y + largo[1];
      return;
    }
    const mango = (s: number): Punto =>
      sumar([P.fx, P.fy], girar([-45 * P.fe, s * 45 * P.fe * Math.sin(P.fo)], P.fa));
    const [abajo, arriba] = [mango(1), mango(-1)];
    P.m0x = lerp(P.m0x, abajo[0], P.ag);
    P.m0y = lerp(P.m0y, abajo[1], P.ag);
    P.m1x = lerp(P.m1x, arriba[0], P.ag);
    P.m1y = lerp(P.m1y, arriba[1], P.ag);
  }

  private ponerFuelle(pon: Poner): void {
    const { P } = this;
    const e = P.fe;
    const sitio: Punto = [P.ox + P.fx, P.fy];
    const alto = (e * Math.tan(Math.max(0.05, P.fo))) / Math.tan(0.29);
    pon('fuelle_cuero', sitio, P.fa, e, alto);
    pon('fuelle_pala', sitio, P.fa + P.fo, e, e);
    pon('fuelle_pala', sitio, P.fa - P.fo, e, -e);
    pon('fuelle_boca', sitio, P.fa, e, e);
  }
}

type Poner = (
  nombre: PiezaTitere | Ajena,
  sitio: Punto,
  angulo?: number,
  escalaX?: number,
  escalaY?: number,
  lejos?: boolean,
) => void;
