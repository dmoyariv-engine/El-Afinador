// El títere: huesos, contactos y física del afinador. No dibuja ni sabe de navegador: con una postura da la
// lista de piezas que hay que colocar, así que sirve igual para esta muestra que para Phaser.
// Unidades de juego. El origen está entre las botas y mira a la derecha.
const LARGO = { muslo: 15, canilla: 13, brazo: 17, antebrazo: 15.5 };
const TOBILLO = 9;
/** Tamaño del maletín y altura del asa cuando está en el suelo. */
const MALETIN = 0.86;
const ASA = 34.6 * MALETIN;
const CADERA = -35.5;
const CUELLO = [2, -41];
const HOMBRO = [[-4, -33.5], [8.5, -34]];
const HOMBRO_ESPALDA = [[-14, -34], [14, -34]];
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const acota = (v, a, b) => Math.min(b, Math.max(a, v));
const girar = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const sumar = (a, b) => [a[0] + b[0], a[1] + b[1]];

/* Dos huesos hacia un punto. Las piezas cuelgan hacia abajo, así que el ángulo 0 es la vertical. */
function alcanzar(desde, hasta, l1, l2, codo) {
  let dx = hasta[0] - desde[0], dy = hasta[1] - desde[1];
  const d = acota(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.05);
  const base = Math.atan2(-dx, dy);
  const a = Math.acos(acota((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  const primero = base + codo * a;
  const union = sumar(desde, girar([0, l1], primero));
  const falta = girar([0, d], base);
  const segundo = Math.atan2(-(desde[0] + falta[0] - union[0]), desde[1] + falta[1] - union[1]);
  return { primero, segundo, union, fin: sumar(desde, falta) };
}

/** Los canales de la postura: cada uno va hacia su objetivo con su propia prisa. */
const REPOSO = {
  hx: 0, hy: 0, tr: 0.03, cb: 0, cy: 0,
  p0x: -5, p0y: 0, p0a: 0, p1x: 6, p1y: 0, p1a: 0,
  m0x: -14, m0y: -36.5, m1x: 17, m1y: -44,
  ojx: 0.5, ojy: 0, cej: 0, cejr: 0, par: 0,
  fx: 50, fy: -66, fa: 0, fo: 0.3, fe: 0, ag: 0, mz: 0, go: 0,
};

class Titere {
  constructor() {
    this.x = 0; this.y = 0; this.mira = 1; this.ancho = 1;
    this.P = { ...REPOSO }; this.O = { ...REPOSO };
    this.prisa = 14; this.prisas = {};
    this.vista = 'lado'; this.boca = 'recta'; this.ojos = null;
    this.maletin = 'mano'; // mano, suelo, asiento o espalda
    this.caja = { x: 0, y: 0, ang: 0, vel: 0, t: 0, escala: 1 };
    this.mazo = 'espalda'; this.fuelle = false; this.diapason = false; this.codo = [1, 1];
    this.libre = [false, true]; // si la mano está abierta
    this.gorro = [-0.1, -0.35]; this.vgorro = [0, 0];
    this.faldas = [0, 0]; this.vfaldas = [0, 0];
    this.cola = Array.from({ length: 6 }, (_, i) => ({ x: -14 - i * 3, y: -70 + i * 9, px: -14 - i * 3, py: -70 + i * 9 }));
    this.antes = null; this.tiempo = 0; this.viento = 0;
  }

  ir(objetivos, prisa) {
    Object.assign(this.O, objetivos);
    if (prisa) for (const k in objetivos) this.prisas[k] = prisa;
    return this;
  }

  fijar(valores) { Object.assign(this.P, valores); Object.assign(this.O, valores); return this; }

  descansar(...canales) {
    for (const k of canales.length ? canales : Object.keys(REPOSO)) { this.O[k] = REPOSO[k]; delete this.prisas[k]; }
    return this;
  }

  /** Dónde queda cada articulación con la postura de ahora. */
  huesos() {
    const { P } = this;
    const espalda = this.vista === 'espalda';
    const cadera = [P.hx, CADERA + P.hy];
    const en = (q) => sumar(cadera, girar(q, P.tr));
    const cuello = en(espalda ? [0, -41] : CUELLO);
    const hombros = (espalda ? HOMBRO_ESPALDA : HOMBRO).map(en);
    return { cadera, cuello, hombros, en };
  }

  paso(dt) {
    dt = Math.min(dt, 1 / 30);
    this.tiempo += dt;
    const { P, O } = this;
    for (const k in P) P[k] += (O[k] - P[k]) * (1 - Math.exp(-(this.prisas[k] ?? this.prisa) * dt));
    const { cuello } = this.huesos();
    const ahora = { x: this.x, y: this.y, cx: cuello[0], cy: cuello[1], mx: P.m0x, my: P.m0y };
    const a = this.antes ?? ahora;
    // Velocidad de la cabeza y de la mano, vistas desde la escena pero en el sentido en que mira.
    const vx = ((ahora.x - a.x) * this.mira + ahora.cx - a.cx) / dt;
    const vy = (ahora.y - a.y + ahora.cy - a.cy) / dt;
    const vm = ((ahora.x - a.x) * this.mira + ahora.mx - a.mx) / dt;
    this.antes = ahora;
    const ax = acota((vx - (this.vx ?? vx)) / dt, -2500, 2500), am = acota((vm - (this.vm ?? vm)) / dt, -2500, 2500);
    this.vx = vx; this.vm = vm;
    // El maletín es un péndulo colgado del puño.
    if (this.maletin === 'mano') {
      const c = this.caja;
      c.vel += (-(520 / 22) * Math.sin(c.ang) - 3.4 * c.vel + (am / 22) * 0.5 * Math.cos(c.ang)) * dt;
      c.ang = acota(c.ang + c.vel * dt, -0.6, 0.6);
    }
    // La punta del gorro se queda atrás y vuelve.
    const meta = [-0.12 - acota(vx * 0.0016, -0.25, 0.3) + P.cb * 0.25, -0.42 - acota(vx * 0.0028, -0.4, 0.45) + acota(vy * 0.002, -0.4, 0.4)];
    if (this.vista === 'espalda') { meta[0] = 0.1 * Math.sin(this.tiempo * 2); meta[1] = 0.34 + acota(vy * 0.002, -0.3, 0.3); }
    for (const i of [0, 1]) {
      this.vgorro[i] += ((meta[i] - this.gorro[i]) * (i ? 90 : 150) - this.vgorro[i] * (i ? 7 : 11) - ax * (i ? 0.02 : 0.008)) * dt;
      this.gorro[i] = acota(this.gorro[i] + this.vgorro[i] * dt, -1.2, 1.1);
    }
    // Los faldones siguen a las piernas y al aire.
    const atras = Math.min(P.p0x, P.p1x) - P.hx, delante = Math.max(P.p0x, P.p1x) - P.hx;
    const metaF = [acota(-(atras + 6) * 0.022, -0.1, 0.5) + acota(vx * 0.0014, -0.15, 0.3), acota(-(delante - 7) * 0.018, -0.35, 0.1) + acota(vx * 0.0006, -0.1, 0.12)];
    for (const i of [0, 1]) {
      this.vfaldas[i] += ((metaF[i] - this.faldas[i]) * 160 - this.vfaldas[i] * 13) * dt;
      this.faldas[i] += this.vfaldas[i] * dt;
    }
    // La bufanda es una cuerda de cinco tramos. Vive en el sentido en que mira.
    const ancla = this.vista === 'espalda' ? [cuello[0] - 5, cuello[1] + 7] : [cuello[0] - 12, cuello[1] + 3.5];
    const mov = [(ahora.x - a.x) * this.mira, ahora.y - a.y];
    const n = this.cola.length, tramo = 9;
    for (let i = 1; i < n; i++) {
      const q = this.cola[i];
      q.x -= mov[0]; q.y -= mov[1]; q.px -= mov[0]; q.py -= mov[1];
      const ix = (q.x - q.px) * 0.93, iy = (q.y - q.py) * 0.93;
      q.px = q.x; q.py = q.y;
      const soplo = this.vista === 'espalda' ? Math.sin(this.tiempo * 1.7) * 14 : -46 - 34 * Math.sin(this.tiempo * 2.3 - i * 0.7) - this.viento;
      q.x += ix + soplo * dt * dt * 2.2; q.y += iy + 330 * dt * dt;
    }
    this.cola[0].x = this.cola[0].px = ancla[0]; this.cola[0].y = this.cola[0].py = ancla[1];
    for (let v = 0; v < 8; v++) for (let i = 1; i < n; i++) {
      const p = this.cola[i - 1], q = this.cola[i];
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, k = (d - tramo) / d;
      if (i === 1) { q.x -= dx * k; q.y -= dy * k; } else { p.x += dx * k * 0.5; p.y += dy * k * 0.5; q.x -= dx * k * 0.5; q.y -= dy * k * 0.5; }
      if (this.vista === 'lado' && i < 4) q.x = Math.min(q.x, ancla[0] - 2 - i * 1.4); // no atraviesa el cuerpo
    }
  }

  voltear(mira) {
    if (mira === this.mira) return;
    this.mira = mira; this.caja.ang *= -1; this.caja.vel *= -1;
    this.antes = null; this.vx = this.vm = undefined;
  }

  /** Lista de piezas por orden de pintado: [nombre, x, y, ángulo, escalaX, escalaY, lejos]. */
  piezas() {
    const { P, vista } = this;
    const L = [];
    const { cadera, cuello, hombros, en } = this.huesos();
    const pon = (n, [x, y], a = 0, sx = 1, sy = 1, lejos = false) => L.push([n, x, y, a, sx, sy, lejos]);
    const espalda = vista === 'espalda';
    const pierna = (i) => {
      const lejos = !espalda && i === 1, lado = i ? 1 : -1;
      const raiz = espalda ? sumar(cadera, [lado * 7.5, -1]) : sumar(cadera, girar([i ? 3.5 : -3, -1.5], P.tr * 0.3));
      const pie = [P[`p${i}x`], P[`p${i}y`]];
      const tobillo = sumar(pie, girar([0, -TOBILLO], P[`p${i}a`]));
      const r = alcanzar(raiz, tobillo, LARGO.muslo, LARGO.canilla, espalda ? -lado : -1);
      pon(espalda ? 'bota_detras' : 'bota', r.fin, P[`p${i}a`], 1, 1, lejos);
      pon('canilla', r.union, r.segundo, espalda && i ? -1 : 1, 1, lejos);
      pon('muslo', raiz, r.primero, 1, 1, lejos);
    };
    const brazo = (i, antes) => {
      const lejos = !espalda && i === 1, lado = i ? 1 : -1;
      const meta = [P[`m${i}x`], P[`m${i}y`]];
      const r = alcanzar(hombros[i], meta, LARGO.brazo, LARGO.antebrazo, espalda ? -lado : this.codo[i]);
      const muneca = sumar(r.union, girar([0, LARGO.antebrazo - 3.2], r.segundo));
      antes?.(r);
      if (espalda) pon('mano_dorso', r.fin, 0, 1, 1); else pon(this.libre[i] ? 'mano' : 'puno', muneca, r.segundo, 1, 1, lejos);
      pon('antebrazo', r.union, r.segundo, 1, 1, lejos);
      pon('brazo', hombros[i], r.primero, 1, 1, lejos);
      return r;
    };
    const ponMazo = (p, a) => pon('mazo', p, a, 0.9, 0.9);
    const colaEn = () => {
      const q = this.cola;
      for (let i = q.length - 2; i >= 0; i--) {
        const a = Math.atan2(-(q[i + 1].x - q[i].x), q[i + 1].y - q[i].y);
        pon(i === q.length - 2 ? 'cola_fin' : i === 2 ? 'cola_crema' : 'cola', [q[i].x, q[i].y], a, 0.92, 1);
      }
    };
    const gorro = (cab, ang) => {
      const base = sumar(cab, girar([espalda ? 0 : 1.2, -30.5], ang)), a = ang + P.go - (espalda ? 0 : 0.05);
      const medio = sumar(base, girar([-1.2, -24], a)), am = a + this.gorro[0];
      const punta = sumar(medio, girar([-1, -16.5], am)), ap = am + this.gorro[1];
      pon('gorro_punta', punta, ap); pon('gorro_medio', medio, am); pon('gorro_base', base, a);
    };
    const ang = P.tr * 0.35 + P.cb;
    const cab = sumar(cuello, [P.cy * 0.3, P.cy]);

    if (espalda) {
      for (const i of [0, 1]) pierna(i);
      for (const i of [0, 1]) { // cada media falda se abre con la rodilla que sube
        const sube = acota((P[`p${1 - i}y`] - P[`p${i}y`]) / 24, 0, 1);
        pon('faldon_espalda', cadera, P.tr + (i ? -1 : 1) * sube * 0.34, i ? -1 : 1, 0.72 - 0.28 * sube);
      }
      if (this.mazo === 'espalda' && this.maletin !== 'espalda') ponMazo(en([9, -10]), P.tr + 0.45);
      pon('espalda', cadera, P.tr);
      if (this.maletin === 'espalda') {
        pon('correas', cadera, P.tr);
        if (this.mazo === 'espalda') ponMazo(en([12, -4]), P.tr + 0.5);
        pon('maletin', en([0, -31 + this.caja.y]), P.tr + this.caja.ang, 0.66, 0.7);
      }
      // Los brazos, por encima de todo lo demás: lo que importa es ver cómo se agarra.
      for (const i of [0, 1]) brazo(i);
      pon('nuca', cab, ang); gorro(cab, ang);
      colaEn();
      pon('cuello_espalda', sumar(cab, [0, 4]), ang * 0.5);
      return L;
    }

    if (this.maletin === 'espalda') pon('maletin', en([-17, -38]), P.tr + 0.12, 0.5, 0.84);
    if (this.mazo === 'espalda') ponMazo(en([-7, -8]), P.tr - 0.42);
    colaEn();
    if (this.fuelle) { // las dos manos van a los mangos
      const mango = (s) => sumar([P.fx, P.fy], girar([-45 * P.fe, s * 45 * P.fe * Math.sin(P.fo)], P.fa));
      [P.m0x, P.m0y] = mango(1);
      const [x, y] = mango(-1);
      P.m1x = lerp(P.m1x, x, P.ag); P.m1y = lerp(P.m1y, y, P.ag);
    }
    brazo(1, (r) => { if (this.mazo === 'mano') ponMazo(r.fin, P.mz); if (this.diapason) pon('diapason', r.fin, P.mz); });
    if (this.maletin === 'asiento') {
      // Sentado al borde: el maletín tapa el faldón de atrás y las piernas cuelgan por delante.
      pon('faldon_atras', en([0, -1]), 0.16); pierna(1);
      pon('maletin', [this.caja.x, -ASA], 0, MALETIN, MALETIN);
      pierna(0); pon('faldon_delante', en([1, -2]), -0.62, 0.9, 0.62);
    } else {
      pierna(1); pierna(0);
      pon('faldon_atras', en([0, -1]), P.tr * 0.5 + this.faldas[0]);
      pon('faldon_delante', en([1, -1]), P.tr * 0.5 + this.faldas[1]);
    }
    pon('tronco', cadera, P.tr);
    // cabeza
    const c = (q) => sumar(cab, girar(q, ang));
    pon('cabeza', cab, ang);
    const ojos = this.ojos ?? (P.par > 0.85 ? 'cerrado' : null);
    for (const [q, n, e] of [[[13.6, -19.6], 'ojo_b', 0.96], [[3.6, -19], 'ojo_a', 1]]) {
      if (ojos) { pon(ojos, c(q), ang, e, e); continue; }
      pon(n, c(q), ang);
      pon('pupila', c([q[0] + acota(P.ojx, -1, 1) * 2.5, q[1] + acota(P.ojy, -1, 1) * 2.7]), ang);
      if (P.par > 0.25) pon(P.par > 0.55 ? 'parpado_2' : 'parpado_1', c(q), ang, e, e);
    }
    pon('boca_' + this.boca, c([9.6, -6.6]), ang);
    pon('nariz', c([14.4, -14.4]), ang + (this.boca === 'sopla' ? -0.08 : 0), 0.86, 0.9);
    gorro(cab, ang);
    for (const [q, s] of [[[14, -26.6], 1], [[3, -26.2], -1]]) pon('ceja', c([q[0], q[1] - P.cej * 3]), ang + s * P.cejr * 0.4 * -1 + (s > 0 ? 0.08 : -0.08), s > 0 ? 0.92 : 1, 1);
    pon('cuello', sumar(cab, [0.5, 5.6]), ang * 0.4 + P.tr * 0.3);
    if (this.fuelle) {
      const e = P.fe, h = [P.fx, P.fy];
      pon('fuelle_cuero', h, P.fa, e, (e * Math.tan(Math.max(0.05, P.fo))) / Math.tan(0.29));
      pon('fuelle_pala', h, P.fa + P.fo, e, e); pon('fuelle_pala', h, P.fa - P.fo, e, -e);
      pon('fuelle_boca', h, P.fa, e, e);
    }
    brazo(0, (r) => { if (this.maletin === 'mano') pon('maletin', r.fin, this.caja.ang, MALETIN, MALETIN); });
    return L;
  }
}
if (typeof module !== 'undefined') module.exports = { Titere, alcanzar, REPOSO, ASA };
