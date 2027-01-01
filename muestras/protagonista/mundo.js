// El escenario de la muestra: la pasarela del juego, tres molinillos, una clavija y la escala.
class Mundo {
  constructor() {
    this.cosas = []; this.tiempo = 0; this.golpe = 0;
    this.molinillos = [
      { x: 868, y: 512, ang: 0.2, vel: 0, palo: 0 },
      { x: 792, y: 318, ang: 0.5, vel: 0, cuelga: PASARELA + 12 },
      { x: 318, y: 420, ang: 0.9, vel: 0, palo: 0, alto: 130 },
    ];
    this.clavija = { x: 820, y: 590, hundida: 0, vel: 0 };
    this.actor = new Actor(this, 150);
  }

  paso(dt) {
    this.tiempo += dt;
    this.actor.paso(dt);
    for (const m of this.molinillos) { m.vel *= Math.exp(-0.9 * dt); m.ang += (m.vel + 0.25) * dt; }
    const c = this.clavija;
    c.vel += (-c.hundida * 420 - c.vel * 9) * dt; c.hundida += c.vel * dt;
    for (const q of this.cosas) { q.edad += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= Math.exp(-q.freno * dt); q.vy *= Math.exp(-q.freno * dt); }
    this.cosas = this.cosas.filter((q) => q.edad < q.vida);
    this.golpe = Math.max(0, this.golpe - dt * 5);
  }

  soplido(boca, ang, blanco) {
    for (let i = 0; i < 4; i++) {
      const a = ang + (i - 1.5) * 0.09, v = 420 + i * 60;
      this.cosas.push({ n: 'rizo', x: boca.x + Math.cos(a) * 14, y: boca.y + Math.sin(a) * 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v, freno: 2.2, edad: -i * 0.03, vida: 0.62, ang: a, tam: 0.7 + i * 0.12 });
    }
    for (const m of this.molinillos) {
      const dx = m.x - boca.x, dy = m.y - boca.y, d = Math.hypot(dx, dy);
      const desvio = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - ang), Math.cos(Math.atan2(dy, dx) - ang)));
      if (m === blanco || (desvio < 0.3 && d < 420)) m.empuje = { en: d / 620, v: 9 };
    }
  }

  martillazo(c) {
    this.golpe = 1; c.vel += 300;
    for (let i = 0; i < 6; i++) { const a = -Math.PI * (0.12 + 0.15 * i); this.cosas.push({ n: 'chispa', x: c.x, y: c.y - 24, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, freno: 5, edad: 0, vida: 0.26, ang: a, tam: 1 }); }
    this.cosas.push({ n: 'nota', x: c.x + 6, y: c.y - 70, vx: 22, vy: -62, freno: 0.4, edad: 0, vida: 1.1, ang: 0.1, tam: 1.3 });
  }

  notas(actor, n) {
    for (let i = 0; i < n; i++) this.cosas.push({ n: 'nota', x: actor.x + actor.t.mira * 34, y: actor.y - 120, vx: actor.t.mira * (12 + Math.random() * 26), vy: -50 - Math.random() * 18, freno: 0.25, edad: 0, vida: 1.7, ang: Math.random() * 0.5 - 0.2, tam: 1 });
  }

  /** Lo que pasa al tocar la escena. */
  tocar(x, y) {
    const { actor } = this;
    actor.mirada = { x, y, queda: 2 };
    if (actor.ocupado && !actor.interrumpible) return false;
    const m = this.molinillos.find((q) => Math.hypot(q.x - x, q.y - y) < 48);
    if (m) actor.hacer(actor.soplar([m]));
    else if (Math.abs(x - this.clavija.x) < 36 && Math.abs(y - this.clavija.y + 20) < 50 && actor.piso === 'bajo') actor.hacer(actor.golpear(this.clavija));
    else if (Math.abs(x - ESCALERA) < 40 && y > PASARELA && y < SUELO - 30) actor.hacer(actor.trepar(actor.piso === 'bajo'));
    else actor.hacer(actor.llegar(x, y < 300 ? 'alto' : 'bajo'));
    return true;
  }

  /** Enseña todo seguido. */
  *funcion() {
    const a = this.actor;
    yield* a.caminar(620); yield* a.esperar(0.3);
    yield* a.soplar([this.molinillos[0], this.molinillos[1], this.molinillos[2]]);
    yield* a.golpear(this.clavija);
    yield* a.trepar(true); yield* a.caminar(700); yield* a.esperar(0.2); yield* a.ajustarGorro();
    yield* a.trepar(false); yield* a.caminar(600); yield* a.sentarse();
  }

  pintar(g, arte) {
    const { actor } = this, { t } = actor;
    const pon = (n, x, y, a = 0, sx = 1, sy = sx, alfa = 1) => { g.save(); g.globalAlpha *= alfa; g.translate(x, y); g.rotate(a); g.scale(sx, sy); arte.pieza(g, n); g.restore(); };
    g.save();
    if (this.golpe) g.translate(0, Math.sin(this.golpe * 12) * this.golpe * 3);
    arte.fondo(g);
    for (const m of this.molinillos) {
      if (m.empuje && (m.empuje.en -= arte.dt) < 0) { m.vel = Math.min(26, m.vel + m.empuje.v); m.empuje = null; }
      if (m.cuelga) { g.strokeStyle = '#2a1c12'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(m.x, m.cuelga); g.lineTo(m.x, m.y); g.stroke(); } else pon('palo', m.x, m.y, 0, 1.2, (m.alto ?? 82) / 60);
      pon('aspas', m.x, m.y, m.ang, 1.5);
    }
    pon('clavija', this.clavija.x, this.clavija.y + this.clavija.hundida, 0, 1.1);
    pon('escala', ESCALERA, SUELO + 2);
    // sombra en el suelo
    const alto = actor.piso === 'alto' ? PASARELA : SUELO, lejos = acota((alto - actor.y) / 200, 0, 1);
    const sombra = (x, w, al) => { g.save(); g.globalAlpha = al; g.fillStyle = '#0c0604'; g.filter = 'none'; for (const k of [1, 0.8, 0.6]) { g.globalAlpha = al * 0.33; g.beginPath(); g.ellipse(x, alto + 1, w * k, w * 0.13 * k, 0, 0, 7); g.fill(); } g.restore(); };
    if (actor.y > PASARELA + 1 ? lejos < 1 : true) sombra(actor.x + 2, 40 * (1 - lejos * 0.4), 0.6 * (1 - lejos));
    if (actor.suelo) { sombra(actor.suelo.x, 32, 0.55); if (!actor.suelo.ocupado) pon('maletin', actor.suelo.x, actor.suelo.y - ASA * ESCALA, 0, MALETIN * ESCALA * actor.suelo.mira, MALETIN * ESCALA); }
    g.save(); g.translate(actor.x, actor.y); g.scale(ESCALA * t.mira * t.ancho, ESCALA);
    for (const [n, x, y, a, sx, sy, oscura] of t.piezas()) { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); arte.pieza(g, n, oscura); g.restore(); }
    g.restore();
    for (const q of this.cosas) {
      if (q.edad < 0) continue;
      const k = q.edad / q.vida, alfa = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
      if (q.n === 'chispa') { g.save(); g.globalAlpha = alfa; g.strokeStyle = '#ffe6a8'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x + Math.cos(q.ang) * 13, q.y + Math.sin(q.ang) * 13); g.stroke(); g.restore(); continue; }
      if (q.n === 'rizo') pon('rizo', q.x, q.y, q.ang, q.tam * (1 + k * 0.8), q.tam * (1 + k * 0.8) * (Math.cos(q.ang) < 0 ? -1 : 1), alfa);
      else pon(q.n, q.x + Math.sin(q.edad * 4) * 5, q.y, q.ang, q.tam, q.tam, alfa);
    }
    g.restore();
  }
}
