// Lo que hace el afinador. Cada acción es una función generadora: avanza un fotograma en cada `yield`.
const ESCALA = 1.28;
const SUELO = 612;
const PASARELA = 228;
const PELDANO = 16;
const ESCALON = PELDANO / ESCALA;
const PELDANOS = (SUELO - PASARELA) / PELDANO;
const ESCALERA = 478;
const PASEO = { bajo: [70, 960], alto: [300, 1210] };
const VELOCIDAD = 128;
const ZANCADA = 31;

class Actor {
  constructor(mundo, x) {
    this.mundo = mundo;
    this.t = new Titere();
    this.t.x = x / ESCALA; this.t.y = SUELO / ESCALA;
    this.piso = 'bajo'; this.accion = null; this.dt = 0; this.fase = 0; this.quieto = 0;
    this.parpadeo = 2; this.mirada = null; this.suelo = null;
    this.parar = false; this.luego = null;
  }

  get x() { return this.t.x * ESCALA; }
  set x(v) { this.t.x = v / ESCALA; }
  get y() { return this.t.y * ESCALA; }
  set y(v) { this.t.y = v / ESCALA; }
  get ocupado() { return this.accion !== null; }

  hacer(accion) { this.accion = accion; this.quieto = 0; this.parar = false; }

  /** Deja lo que hace en cuanto puede (en la escalera no se suelta) y empieza otra cosa. */
  cambiar(accion) {
    if (!this.accion) return this.hacer(accion);
    this.parar = true; this.luego = accion;
  }

  paso(dt) {
    this.dt = dt;
    const { t } = this;
    if (this.accion) {
      if (this.accion.next().done) {
        this.accion = null; this.quieto = 0; this.parar = false;
        if (this.luego) { this.hacer(this.luego); this.luego = null; }
      }
    } else this.estar(dt);
    // Respira y parpadea haga lo que haga.
    this.parpadeo -= dt;
    if (this.parpadeo < 0) { t.P.par = this.parpadeo > -0.11 ? 1 : t.O.par; if (this.parpadeo < -0.11) this.parpadeo = 1.6 + Math.random() * 3; }
    t.P.cy = Math.sin(t.tiempo * 2.3) * 0.55;
    t.paso(dt);
  }

  *esperar(s) { for (let q = 0; q < s; q += this.dt) yield; }
  /** Avanza de 0 a 1 en s segundos. */
  *durante(s, f) { for (let q = 0; q < s; ) { q += this.dt; f(Math.min(1, q / s)); yield; } }

  estar(dt) {
    const { t } = this;
    this.quieto += dt;
    const m = this.mirada;
    if (m) {
      t.ir({ ojx: acota(((m.x - this.x) * t.mira) / 260, -1, 1), ojy: acota((m.y - (this.y - 120)) / 220, -1, 1), cb: acota((m.y - (this.y - 120)) / 1500, -0.16, 0.16) }, 9);
      if ((m.queda -= dt) < 0) { this.mirada = null; t.descansar('ojx', 'ojy', 'cb'); }
    }
    t.O.tr = 0.03 + Math.sin(t.tiempo * 2.3) * 0.008;
    t.O.m1y = -44 + Math.sin(t.tiempo * 2.3) * 0.7;
    if (this.quieto > 4.5) this.hacer(Math.random() < 0.6 ? this.ajustarGorro() : this.otear());
  }

  *encarar(mira, vista = 'lado', alGirar) {
    const { t } = this;
    if (mira === t.mira && vista === t.vista) return;
    yield* this.durante(0.075, (k) => (t.ancho = 1 - 0.78 * suave(k)));
    t.voltear(mira); t.vista = vista; alGirar?.();
    yield* this.durante(0.09, (k) => (t.ancho = 0.22 + 0.78 * suave(k)));
    t.ancho = 1;
  }

  /* ---------- andar ---------- */
  *caminar(x, rozar = 2) {
    const { t } = this;
    const [a, b] = PASEO[this.piso];
    x = acota(x, a, b);
    if (Math.abs(x - this.x) < rozar) return;
    yield* this.encarar(x < this.x ? -1 : 1);
    t.descansar('cb', 'ojy', 'hx'); t.ir({ ojx: 0.7, tr: 0.12 }, 8);
    this.fase = 0.1;
    let v = 0;
    while (Math.abs(x - this.x) > 1 && !this.parar) {
      const falta = Math.abs(x - this.x);
      v += (acota(falta * 5, 34, VELOCIDAD) - v) * (1 - Math.exp(-11 * this.dt));
      const d = Math.min(falta, v * this.dt);
      this.x += d * t.mira;
      const brio = acota(v / VELOCIDAD, 0.35, 1), zancada = ZANCADA * (0.45 + 0.55 * brio), pisada = 0.56;
      this.fase += (d / ESCALA / zancada) * pisada;
      for (const i of [0, 1]) {
        const u = (this.fase + i * 0.5) % 1, medio = i ? 3.5 : -2;
        let px, py = 0, pa = 0;
        if (u < pisada) {
          const k = u / pisada;
          px = zancada * (0.5 - k);
          pa = k < 0.16 ? -0.32 * (1 - k / 0.16) : k > 0.68 ? 0.62 * suave((k - 0.68) / 0.32) : 0;
          py = k > 0.68 ? -4.6 * suave((k - 0.68) / 0.32) : 0;
        } else {
          const k = (u - pisada) / (1 - pisada);
          px = zancada * (-0.5 + suave(k));
          py = -(4.6 * (1 - k) + 6.4 * Math.sin(Math.PI * k)) * (k < 1 ? 1 : 0);
          pa = lerp(0.62, -0.32, suave(k));
        }
        t.P[`p${i}x`] = lerp(t.P[`p${i}x`], px + medio, 0.55); t.P[`p${i}y`] = lerp(t.P[`p${i}y`], py * brio, 0.6); t.P[`p${i}a`] = lerp(t.P[`p${i}a`], pa * brio, 0.5);
        t.O[`p${i}x`] = t.P[`p${i}x`]; t.O[`p${i}y`] = t.P[`p${i}y`]; t.O[`p${i}a`] = t.P[`p${i}a`];
      }
      const ciclo = this.fase * Math.PI * 2;
      t.ir({ hy: -0.6 - 1.5 * brio * Math.cos(ciclo * 2 + 0.4), tr: 0.1 + 0.035 * Math.sin(ciclo * 2), m1x: 15 + 15 * brio * Math.sin(ciclo + 0.5), m1y: -43 - 5 * brio * Math.pow(Math.sin(ciclo + 0.5), 2), m0x: -14 - 1.6 * Math.sin(ciclo), cb: -0.04 + 0.03 * Math.sin(ciclo * 2 + 1) }, 22);
      yield;
    }
    t.prisas = {};
    t.descansar('p0x', 'p0y', 'p0a', 'p1x', 'p1y', 'p1a', 'hy', 'tr', 'm0x', 'm0y', 'm1x', 'm1y', 'cb', 'ojx');
  }

  /* ---------- escalera ---------- */
  // Manos y pies van de dos en dos peldaños, por turnos, y no resbalan: cada uno sigue en su sitio mientras sube el cuerpo.
  apoyo(s, turno, alto) {
    const u = (s - turno) / 2, n = Math.floor(u), f = u - n, k = 2 * n + turno + alto;
    const t = suave(f / 0.34);
    return { h: lerp(k - 2, k, t) + 0.6, lejos: Math.sin(Math.PI * t) };
  }

  agarrarse(s, peso) {
    const { t } = this;
    const pon = (canal, v) => { t.P[canal] = lerp(t.P[canal], v, peso); t.O[canal] = t.P[canal]; };
    for (const i of [0, 1]) {
      const lado = i ? 1 : -1;
      const m = this.apoyo(s, i, 7), p = this.apoyo(s, 1 - i, 1);
      pon(`m${i}x`, lado * (25.6 + 2.5 * m.lejos));
      pon(`m${i}y`, -(Math.min(m.h, PELDANOS + 3.6) - s) * ESCALON - 2 * m.lejos);
      const altura = acota(p.h, 0, PELDANOS);
      pon(`p${i}x`, lado * (12 + 4 * p.lejos)); pon(`p${i}y`, -(altura - s) * ESCALON - 2.4 * p.lejos); pon(`p${i}a`, 0);
    }
    pon('hy', lerp(0, 4, Math.min(1, Math.min(s, PELDANOS - s) / 1.5)));
    pon('hx', 1.9 * Math.sin(Math.PI * (s - 0.3))); pon('tr', 0.055 * Math.sin(Math.PI * (s - 0.3))); pon('cb', -0.05 * Math.sin(Math.PI * (s - 0.3)));
  }

  *trepar(arriba) {
    const { t } = this;
    yield* this.caminar(ESCALERA, 1);
    if (Math.abs(this.x - ESCALERA) > 2) return;
    yield* this.encarar(1);
    // Se echa el maletín a la espalda.
    t.ir({ cb: -0.14, ojy: arriba ? -1 : 0.9, m1x: 20, m1y: -84 }, 13); yield* this.esperar(0.14);
    t.ir({ m0x: -20, m0y: -74, tr: -0.07, hy: 1.5 }, 15); t.caja.vel += 3; yield* this.esperar(0.19);
    yield* this.encarar(1, 'espalda', () => { t.maletin = 'espalda'; t.caja.ang = 0.25; t.caja.y = -5; t.libre = [true, true]; });
    const bote = this.durante(0.34, (k) => { t.caja.y = -5 * (1 - k) * Math.cos(k * 9); t.caja.ang = 0.25 * (1 - k) * Math.cos(k * 10); });
    const total = PELDANOS, hasta = arriba ? total : 0;
    let s = arriba ? 0 : total, peso = 0;
    this.y = lerp(SUELO, PASARELA, s / total);
    while (peso < 1) { peso = Math.min(1, peso + this.dt / 0.2); this.agarrarse(s, 0.3 + 0.7 * peso); bote.next(); yield; }
    this.x = ESCALERA;
    let v = 0;
    while (s !== hasta) {
      const falta = Math.abs(hasta - s);
      v += (acota(falta * 4, 1.9, 7.2) - v) * (1 - Math.exp(-7 * this.dt));
      // Da tirones: empuja cuando cambia de mano.
      const empuje = 0.72 + 0.56 * Math.pow(Math.sin(Math.PI * (s + 0.1)), 2);
      s += Math.sign(hasta - s) * Math.min(falta, v * empuje * this.dt);
      this.y = SUELO - s * PELDANO;
      this.agarrarse(s, 1); bote.next();
      yield;
    }
    this.y = arriba ? PASARELA : SUELO; this.piso = arriba ? 'alto' : 'bajo';
    t.prisas = {}; t.descansar('hx', 'hy', 'tr', 'cb', 'p0x', 'p0y', 'p0a', 'p1x', 'p1y', 'p1a');
    t.ir({ m0x: -20, m0y: -62, m1x: 20, m1y: -50 }, 14); yield* this.esperar(0.14);
    yield* this.encarar(1, 'lado', () => { t.maletin = 'mano'; t.libre[0] = false; t.caja.y = 0; t.caja.ang = -0.3; t.fijar({ m0x: -20, m0y: -58 }); });
    t.descansar('m0x', 'm0y', 'm1x', 'm1y', 'ojy');
    yield* this.esperar(0.2);
  }

  /** Va a un punto, aunque esté en el otro piso. */
  *llegar(x, piso) {
    if (piso !== this.piso) yield* this.trepar(piso === 'alto');
    if (!this.parar) yield* this.caminar(x);
  }

  /* ---------- maletín ---------- */
  *dejarMaletin() {
    const { t } = this;
    if (t.maletin !== 'mano') return;
    t.ir({ hy: 4, tr: 0.16, m0y: -ASA, m0x: -17 }, 17); t.ir({ ojy: 0.7, cb: 0.1 });
    yield* this.esperar(0.17);
    const { x, y } = this.mano();
    this.suelo = { x, y: this.y, mira: t.mira }; t.maletin = 'suelo'; t.libre[0] = true; t.caja.ang = t.caja.vel = 0;
    void y; this.mundo.sonar?.('toc');
  }

  /** Un pasito corto, sin dejar de mirar adonde mira. */
  *pasito(x, s = 0.2) {
    const { t } = this, desde = this.x;
    yield* this.durante(s, (k) => { this.x = lerp(desde, x, suave(k)); t.fijar({ p0y: -5 * Math.sin(Math.PI * acota(k * 2, 0, 1)), p1y: -5 * Math.sin(Math.PI * acota(k * 2 - 1, 0, 1)) }); });
  }

  *cogerMaletin() {
    const { t } = this;
    if (t.maletin !== 'suelo') return;
    yield* this.encarar(this.suelo.mira);
    yield* this.pasito(this.suelo.x + 17 * ESCALA * t.mira);
    t.ir({ hy: 4, tr: 0.14, m0x: ((this.suelo.x - this.x) * t.mira) / ESCALA, m0y: -ASA, ojx: -0.6, ojy: 0.8 }, 17);
    yield* this.esperar(0.2);
    t.maletin = 'mano'; t.libre[0] = false; this.suelo = null; t.caja.ang = 0;
    t.prisas = {}; t.descansar('hy', 'tr', 'm0x', 'm0y', 'cb', 'ojx', 'ojy');
    yield* this.esperar(0.16);
  }

  /** Dónde está el puño de este lado, en la escena. */
  mano() { const { t } = this; return { x: (t.x + t.P.m0x * t.mira) * ESCALA, y: (t.y + t.P.m0y) * ESCALA }; }

  /* ---------- fuelle ---------- */
  *soplar(blancos) {
    const { t } = this;
    yield* this.dejarMaletin();
    // Lo saca del maletín.
    t.fuelle = true; t.libre = [false, false];
    const aparte = this.pasito(this.x + 15 * ESCALA * t.mira, 0.3);
    t.fijar({ fe: 0.15, fx: t.P.m0x + 6, fy: -ASA, fa: -1.2, fo: 0.1, ag: 0 });
    t.ir({ hy: 0, tr: 0, cb: 0, m1x: 24, m1y: -60 }, 12);
    for (const [n, b] of blancos.entries()) {
      if (this.parar && n) break;
      if (!n) { const hacia = b.x < this.x ? -1 : 1; if (hacia === t.mira) yield* aparte; else { for (const _ of aparte) yield; } }
      yield* this.encarar(b.x < this.x ? -1 : 1);
      const pecho = { x: this.x + 4 * t.mira, y: this.y - 60 * ESCALA };
      // La boca del fuelle sale del pecho: se apunta dos veces para corregir la altura.
      const d = acota(Math.atan2(b.y - pecho.y, Math.abs(b.x - pecho.x)), -1.35, 0.95);
      const alza = Math.max(0, -d), baja = Math.max(0, d);
      const apuntar = (retro, ab) => {
        const r = 51 - retro;
        t.ir({ fx: 4 + r * Math.cos(d), fy: -59 + baja * 5 + r * Math.sin(d), fa: d, fo: ab, fe: 0.82, ag: 1 }, 15);
      };
      t.ir({ tr: 0.05 - alza * 0.2 + baja * 0.26, cb: -alza * 0.2 + baja * 0.12, hy: baja * 7, ojx: 0.9 - alza * 0.3, ojy: acota(d * 1.3, -1, 1), cej: alza * 0.6, cejr: 0.5, p0x: -9, p1x: 9 + baja * 3 }, 12);
      apuntar(0, 0.16);
      yield* this.esperar(n ? 0.26 : 0.36);
      for (let i = 0; i < 3 && !(this.parar && i); i++) {
        t.boca = 'esfuerzo'; t.ir({ par: 0 });
        apuntar(6, 0.44); t.O.tr -= 0.06; t.O.hy -= 1.5;
        yield* this.esperar(0.2);
        t.boca = 'sopla'; t.ir({ par: 0.4 }, 30);
        apuntar(-3, 0.1); t.prisas.fo = 34; t.prisas.fx = t.prisas.fy = 30; t.O.tr += 0.06; t.O.hy += 1.5;
        yield* this.esperar(0.05);
        const boca = { x: this.x + t.mira * ESCALA * (t.P.fx + 17 * Math.cos(d)), y: this.y + ESCALA * (t.P.fy + 17 * Math.sin(d)) };
        this.mundo.soplido(boca, t.mira > 0 ? d : Math.PI - d, b);
        t.viento = 120; yield* this.esperar(0.14); t.viento = 0;
      }
      t.boca = 'sonrisa'; t.ir({ par: 0, cej: 1, cejr: 0 }); yield* this.esperar(0.28);
    }
    // Y lo guarda.
    yield* this.encarar(this.suelo?.mira ?? t.mira);
    t.ir({ fx: -10, fy: -ASA - 6, fa: -1.2, fe: 0.12, fo: 0.08, ag: 0 }, 13); t.ir({ tr: 0.05, hy: 2 });
    t.descansar('m1x', 'm1y'); yield* this.esperar(0.24);
    t.fuelle = false; t.libre = [true, true]; t.prisas = {}; t.boca = 'recta';
    t.descansar('p0x', 'p1x', 'cej', 'cejr', 'ojx', 'ojy', 'cb', 'tr', 'hy');
    yield* this.cogerMaletin();
  }

  /* ---------- mazo ---------- */
  *golpear(clavija) {
    const { t } = this;
    if (this.piso === 'alto') yield* this.trepar(false);
    yield* this.caminar(clavija.x - 58 * ESCALA);
    if (this.parar) return;
    yield* this.encarar(1);
    t.ir({ m1x: -9, m1y: -80, tr: -0.05, ojy: 0.4, ojx: 1 }, 17); yield* this.esperar(0.17);
    t.mazo = 'mano'; t.libre[1] = false; t.fijar({ mz: -0.5 });
    for (let i = 0; i < 2; i++) {
      t.boca = 'esfuerzo';
      t.ir({ m1x: -12, m1y: -97, mz: -0.95, tr: -0.24, hy: 2.5, p1x: 12, p0x: -10, cejr: 1, cej: -0.3, cb: 0.1, ojy: 0.8 }, 15);
      yield* this.esperar(i ? 0.24 : 0.34);
      t.ir({ m1x: 29, m1y: -48, mz: 1.58, tr: 0.34, hy: 6.5, cb: -0.12 }, 42); t.ir({ par: 0.5 }, 40);
      yield* this.esperar(0.1);
      this.mundo.martillazo(clavija);
      t.ir({ mz: 1.32, m1y: -58 }, 20); yield* this.esperar(0.12);
    }
    t.boca = 'sonrisa'; t.ir({ par: 0, cej: 1, cejr: 0 }); t.ir({ tr: 0.1, hy: 1, m1x: 20, m1y: -62, mz: 0.4 }, 10); yield* this.esperar(0.4);
    t.ir({ m1x: -9, m1y: -80, mz: -0.42, tr: -0.03 }, 15); yield* this.esperar(0.2);
    t.mazo = 'espalda'; t.libre[1] = true; t.boca = 'recta'; t.prisas = {}; t.descansar('m1x', 'm1y', 'tr', 'hy', 'cb', 'cej', 'cejr', 'p0x', 'p1x', 'ojx', 'ojy', 'mz');
    yield* this.esperar(0.25);
  }

  /* ---------- descansos ---------- */
  *sentarse(segundos = 5.5) {
    const { t } = this;
    yield* this.dejarMaletin();
    // Se sube de un saltito al borde.
    const desde = this.x, x = this.suelo.x + 6 * ESCALA * t.mira;
    t.ir({ hy: 5, tr: 0.2, m0x: -4, m0y: -50 }, 18); yield* this.esperar(0.12);
    t.ir({ hy: -9, tr: 0.05, p0x: 8, p1x: 12 }, 20);
    yield* this.durante(0.2, (k) => { this.x = lerp(desde, x, suave(k)); t.fijar({ p0y: -14 * suave(k), p1y: -15 * suave(k) }); });
    t.caja.x = ((this.suelo.x - this.x) * t.mira) / ESCALA; t.maletin = 'asiento'; this.suelo = { ...this.suelo, ocupado: true };
    t.ir({ hx: 2, hy: 7.4, tr: -0.06, m0x: 9, m0y: -32, p0x: 17, p0y: -5, p0a: -0.1, p1x: 21, p1y: -6, p1a: -0.1 }, 18); this.mundo.sonar?.('toc');
    yield* this.esperar(0.45);
    t.diapason = true; t.libre[1] = false; t.fijar({ mz: -0.1 }); t.ir({ m1x: 27, m1y: -66, mz: 0.35 }, 9); yield* this.esperar(0.45);
    this.mundo.notas(this, 1); t.boca = 'sonrisa';
    let q = 0, n = 0;
    while (q < segundos && !this.parar) {
      q += this.dt;
      const c = Math.sin(q * Math.PI * 1.9);
      t.ir({ p0x: 17 + 4.4 * c, p0y: -5 - 1.6 * Math.abs(c), p0a: -0.12 - 0.34 * c, p1x: 21 - 4.4 * c, p1y: -6 - 1.6 * Math.abs(c), p1a: -0.12 + 0.34 * c, cb: 0.02 + 0.09 * c, tr: -0.05 + 0.03 * c, mz: 0.35 + 0.06 * c }, 16);
      if (q > 0.7) t.ojos = 'risa';
      if (q > 0.5 + n * 0.8) { n++; this.mundo.notas(this, 1); }
      yield;
    }
    t.ojos = null; t.diapason = false; t.libre[1] = true; t.boca = 'recta'; t.prisas = {};
    t.descansar('m1x', 'm1y', 'mz', 'cb', 'hx');
    t.ir({ hy: -3, tr: 0.2, m0x: -8, m0y: -44 }, 16); t.descansar('p0x', 'p1x', 'p0a', 'p1a');
    const ahora = this.x, destino = this.suelo.x + 17 * ESCALA * t.mira;
    yield* this.durante(0.24, (k) => { this.x = lerp(ahora, destino, suave(k)); if (k > 0.3 && t.maletin === 'asiento') { t.maletin = 'suelo'; this.suelo.ocupado = false; } t.fijar({ p0y: -5 * (1 - k), p1y: -6 * (1 - k) }); });
    yield* this.cogerMaletin();
  }

  *ajustarGorro() {
    const { t } = this;
    t.ir({ m1x: 22, m1y: -96, ojy: -0.9, cej: 0.8 }, 11); yield* this.esperar(0.34);
    t.libre[1] = false;
    for (let i = 0; i < 2; i++) { t.ir({ go: 0.13, m1y: -93 }, 18); yield* this.esperar(0.14); t.ir({ go: -0.09, m1y: -99 }, 18); yield* this.esperar(0.16); }
    t.ir({ go: 0.03 }); t.boca = 'sonrisa'; yield* this.esperar(0.22);
    t.libre[1] = true; t.prisas = {}; t.descansar('m1x', 'm1y', 'ojy', 'cej', 'go'); yield* this.esperar(0.7); t.boca = 'recta';
  }

  *otear() {
    const { t } = this;
    t.ir({ ojx: -1, cb: -0.03 }, 10); yield* this.esperar(0.5);
    yield* this.encarar(-t.mira); t.ir({ ojx: 1, ojy: -0.5, cb: -0.1, cej: 0.7 }, 9); yield* this.esperar(1);
    yield* this.encarar(-t.mira); t.descansar('ojx', 'ojy', 'cb', 'cej'); yield* this.esperar(0.3);
  }
}
