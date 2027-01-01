// Lo que hace con las manos cuando se lo pide la escena: usar algo, dar un golpe, soplar, colgarse, caerse.
import type { Acto, Actor } from './actor';
import { acota, ASA, lerp, REPOSO, suave, type Postura, type Punto } from './titere';

/** El brazo, estirado, y del puño a la cabeza del mazo. */
const BRAZO = 31.5;
const MAZO = 27;
/** El hombro de la mano libre, de pie. */
const HOMBRO = { x: 10.5, y: -69.5 };

/** Cómo se pone para llegar a un sitio: de puntillas, agachado o dando un paso al frente. */
function postura([x, y]: Punto): { cuerpo: Postura; hombro: Punto } {
  const sube = acota((HOMBRO.y - 18 - y) / 45, 0, 1);
  const baja = acota((y - HOMBRO.y - 14) / 50, 0, 1);
  const lejos = acota((x - 34) / 40, 0, 1);
  const tr = REPOSO.tr + lerp(0.1, 0.24, lejos) + 0.36 * baja - 0.16 * sube;
  const hy = 9 * baja - 4.4 * sube + 1.5 * lejos;
  const hx = 2 + 4 * lejos;
  const cuerpo: Postura = {
    tr,
    hy,
    hx,
    cb: 0.16 * baja - 0.2 * sube,
    ojx: 1,
    ojy: acota((y + 92) / 60, -1, 1),
    p0x: -7 - 3 * lejos,
    p0y: -4.2 * sube,
    p0a: 0.55 * sube,
    p1x: 9 + 7 * lejos,
    p1y: -3.6 * sube,
    p1a: 0.5 * sube,
  };
  const [co, si] = [Math.cos(tr), Math.sin(tr)];
  const hombro: Punto = [hx + 8.5 * co + 34 * si, -35.5 + hy + 8.5 * si - 34 * co];
  return { cuerpo, hombro };
}

/** Hacia dónde queda un punto desde el hombro, y a qué distancia. */
function rumbo(hombro: Punto, [x, y]: Punto): { dx: number; dy: number; d: number } {
  const [dx, dy] = [Math.max(x - hombro[0], 1), y - hombro[1]];
  const d = Math.hypot(dx, dy);
  return { dx: dx / d, dy: dy / d, d };
}

/** Alarga la mano, o lo que lleve en ella, hasta lo que toca. */
export function* alargar(yo: Actor, sitio: Punto, alTocar: () => void): Acto {
  const { t } = yo;
  const { cuerpo, hombro } = postura(sitio);
  const { dx, dy, d } = rumbo(hombro, sitio);
  const r = acota(d - 5, 20, BRAZO);
  const mano = (largo: number): Postura => ({
    m1x: hombro[0] + dx * largo,
    m1y: hombro[1] + dy * largo,
  });
  t.ir(cuerpo, 24);
  t.ir(mano(r), 27);
  yield* yo.esperar(135);
  // Un empujoncito: es lo que se ve que hace algo.
  t.ir(mano(Math.min(BRAZO + 1, r + 4)), 34);
  alTocar();
  yield* yo.esperar(70);
  t.ir(mano(r - 4), 20);
  yield* yo.esperar(110);
  yo.reposar();
  yield* yo.esperar(160);
}

/** Saca el mazo de la espalda y da un golpe. */
export function* golpear(yo: Actor, sitio: Punto, alTocar: () => void): Acto {
  const { t } = yo;
  const { cuerpo, hombro } = postura(sitio);
  const { dx, dy, d } = rumbo(hombro, sitio);
  const r = acota(d - MAZO, 13, BRAZO);
  t.mazo = 'mano';
  t.libre[1] = false;
  yo.poner('esfuerzo', 30);
  t.fijar({ mz: -0.45 });
  t.ir({ m1x: -7, m1y: -92, mz: -0.95, tr: -0.16, hy: 2, p0x: -9, p1x: 10 }, 34);
  yield* yo.esperar(85);
  t.ir(cuerpo, 40);
  t.ir(
    {
      m1x: hombro[0] + dx * r,
      m1y: hombro[1] + dy * r,
      mz: Math.atan2(dx, -dy) + 0.12,
      par: 0.5,
    },
    46,
  );
  yield* yo.esperar(70);
  alTocar();
  // El rebote.
  t.ir({ mz: t.O.mz - 0.34, m1y: t.O.m1y - 7 }, 22);
  yield* yo.esperar(130);
  t.ir({ m1x: -8, m1y: -82, mz: -0.42, tr: 0, hy: 0 }, 20);
  yield* yo.esperar(150);
  t.mazo = 'espalda';
  t.libre[1] = true;
  yo.poner('normal');
  yo.reposar();
  yield* yo.esperar(120);
}

/** Saca el diapasón del bolsillo, le da contra la rodilla y lo levanta para oírlo. */
export function* tocarDiapason(yo: Actor, alSonar: () => void): Acto {
  const { t } = yo;
  t.diapason = true;
  t.libre[1] = false;
  t.fijar({ mz: 0.3 });
  t.ir({ m1x: 26, m1y: -78, mz: -0.3, tr: 0, cb: -0.04, ojx: 1, ojy: -0.2 }, 30);
  yield* yo.esperar(110);
  t.ir({ m1x: 22, m1y: -46, mz: 1.5, tr: 0.14, p1x: 12, p1y: -5, cb: 0.1, ojy: 0.6 }, 42);
  yield* yo.esperar(75);
  alSonar();
  t.ir({ m1x: 27, m1y: -88, mz: 0.06, tr: 0.08, cb: 0.14, p1x: REPOSO.p1x, p1y: 0 }, 20);
  yo.poner('parpado');
  yield* yo.durante(820, (k) => {
    t.P.mz += 0.06 * (1 - k) * Math.sin(k * 130);
  });
  t.ir({ m1x: 16, m1y: -50, mz: 0.3 }, 20);
  yield* yo.esperar(150);
  t.diapason = false;
  t.libre[1] = true;
  yo.poner('normal');
  yo.reposar();
  yield* yo.esperar(120);
}

/**
 * Deja el maletín, apunta el fuelle con las dos manos y da un soplido. `alSoplar` es el momento en que sale
 * el aire. Si ya está colocado no lo repite.
 */
export function* soplar(yo: Actor, sitio: Punto, alSoplar: () => void): Acto {
  const { t } = yo;
  if (t.maletin === 'mano') yield* yo.dejarMaletin();
  t.fuelle = 'dos';
  t.libre[0] = false;
  t.libre[1] = false;
  // La boca del fuelle sale del pecho.
  const angulo = acota(Math.atan2(sitio[1] + 60, Math.max(12, sitio[0] - 4)), -1.4, 0.95);
  const alza = Math.max(0, -angulo);
  const baja = Math.max(0, angulo);
  const apuntar = (retro: number, abertura: number, prisa: number): void => {
    const r = 51 - retro;
    t.ir(
      {
        fx: 4 + r * Math.cos(angulo),
        fy: -59 + baja * 5 + r * Math.sin(angulo),
        fa: angulo,
        fe: 0.82,
        fo: abertura,
      },
      prisa,
    );
  };
  const cuerpo = (empuje: number, prisa: number): void => {
    t.ir(
      {
        tr: 0.05 - alza * 0.2 + baja * 0.26 + empuje * 0.07,
        hy: baja * 7 + empuje * 1.5,
        cb: -alza * 0.2 + baja * 0.12,
        ojx: 0.9 - alza * 0.3,
        ojy: acota(angulo * 1.3, -1, 1),
        p0x: -10,
        p1x: 10 + baja * 3,
      },
      prisa,
    );
  };
  t.ir({ ag: 1 }, 22);
  cuerpo(0, 20);
  apuntar(0, 0.16, 20);
  yield* yo.esperar(150);
  yo.poner('esfuerzo');
  apuntar(6, 0.46, 20);
  cuerpo(-1, 20);
  yield* yo.esperar(170);
  t.boca = 'sopla';
  apuntar(-3, 0.1, 34);
  cuerpo(1, 30);
  yield* yo.esperar(45);
  alSoplar();
  t.viento = 90;
  yield* yo.esperar(150);
  t.viento = 0;
  yo.poner('normal');
  cuerpo(0, 14);
  apuntar(0, 0.16, 14);
  // Se queda apuntando un momento, por si toca otra vez.
  yield* yo.esperar(700);
}

/** Se echa el maletín a la espalda y se vuelve hacia la escala. */
export function* colgarse(yo: Actor, arriba: boolean): Acto {
  const { t } = yo;
  t.ir({ m0x: -20, m0y: -72, tr: -0.07, cb: arriba ? -0.14 : 0.1, ojy: arriba ? -1 : 0.9 }, 24);
  if (arriba) yo.mano(20, -88, 22);
  t.caja.vel += 3;
  yield* yo.esperar(150);
  yield* yo.ponerse('espalda', () => {
    t.maletin = 'espalda';
    t.caja.vel = 0;
    t.libre[0] = t.libre[1] = true;
    t.util = null;
    t.fuelle = 'no';
    t.fijar({ m0x: -20, m0y: -78, m1x: 20, m1y: -84 });
  });
}

/** Acaba de llegar por una escala: aún de espaldas, se vuelve y se pasa el maletín a la mano. */
export function* descolgarse(yo: Actor): Acto {
  const { t } = yo;
  t.vista = 'espalda';
  t.maletin = 'espalda';
  t.libre[0] = t.libre[1] = true;
  t.fijar({ m0x: -20, m0y: -62, m1x: 20, m1y: -56, hy: 2 });
  yield* yo.esperar(280);
  yield* yo.ponerse('lado', () => {
    t.maletin = 'mano';
    t.libre[0] = false;
    t.caja.ang = -0.3;
    t.fijar({ m0x: -20, m0y: -58 });
  });
  yo.reposar();
  yield* yo.esperar(260);
}

/** Le ha dado: se echa atrás y el gorro salta. */
export function* encajar(yo: Actor): Acto {
  const { t } = yo;
  yo.poner('asombro', 40);
  t.caja.vel -= 7;
  t.gorroEn = 'aire';
  t.ir({ tr: -0.36, hx: -7, hy: 4, cb: -0.2, p0x: -15, p1x: 4, p1y: -4, p1a: -0.5 }, 32);
  yo.mano(25, -86, 30);
  t.ir({ gy: -15, ga: -0.3 }, 26);
  yield* yo.esperar(150);
  t.ir({ gy: 0, ga: 0 }, 22);
  yield* yo.esperar(130);
  t.gorroEn = 'cabeza';
  yo.poner('peste');
  t.ir({ tr: 0.1, hx: 0, cb: 0.1 }, 16);
  yield* yo.esperar(220);
}

/** Cae de culo y se queda viendo las estrellas. */
export function* caerse(yo: Actor): Acto {
  const { t } = yo;
  yo.poner('asombro', 40);
  yo.posarMaletin();
  t.ir({ tr: -0.3, hx: -5, hy: 3, p0x: 8, p0y: -5, p1x: 16, p1y: -9, p1a: -0.6 }, 26);
  yo.mano(26, -92, 26);
  yield* yo.esperar(130);
  t.ir({ hy: 25, hx: -8, tr: -0.34, m0x: -30, m0y: -6 }, 26);
  t.ir({ p0x: 17, p0y: -1, p0a: -0.95, p1x: 22, p1y: -2, p1a: -0.8 }, 26);
  yield* yo.esperar(150);
  yo.sonar('golpeSeco');
  t.ir({ hy: 21 }, 30);
  yield* yo.esperar(70);
  t.ir({ hy: 25, go: 0.24 }, 24);
  yo.mano(17, -30, 16);
  yo.poner('peste');
  for (let q = 0; ; q += yo.dt) {
    t.ir({ cb: 0.16 * Math.sin(q * 4.4), tr: -0.26 + 0.05 * Math.cos(q * 4.4) }, 12);
    yield;
  }
}

/** Por los aires, manoteando y pataleando, hasta que toca suelo. */
export function* patalear(yo: Actor): Acto {
  const { t } = yo;
  yo.poner('grita', 40);
  for (let q = 0; ; q += yo.dt) {
    const [a, b] = [Math.sin(q * 21), Math.cos(q * 21)];
    t.ir({ tr: -0.2, hy: -2, cb: -0.1, m0x: -24, m0y: -58 + 9 * b }, 22);
    t.ir({ p0x: -11 + 5 * a, p0y: -9 - 5 * b, p0a: 0.5, p1x: 11 - 5 * a, p1y: -10 + 5 * b }, 24);
    yo.mano(22 + 7 * b, -88 + 12 * a, 24);
    yield;
  }
}

/** Un soplido le arranca el gorro, que da vueltas y vuelve a caer en su sitio. */
export function* volarGorro(yo: Actor): Acto {
  const { t } = yo;
  yo.poner('asombro', 40);
  t.gorroEn = 'aire';
  t.viento = 160;
  yield* yo.durante(1080, (k) => {
    const alto = Math.sin(Math.PI * k);
    t.fijar({ gy: -150 * alto, gx: -16 * Math.sin(Math.PI * 2 * k), ga: Math.PI * 2 * k });
    t.viento = 160 * (1 - k);
    t.ir({ cb: -0.3 * alto, tr: -0.1 * alto, ojy: -alto }, 18);
    // Lo busca a manotazos.
    yo.mano(14 + 7 * Math.sin(k * 26), -86 - 16 * alto + 4 * Math.cos(k * 26), 22);
  });
  t.gorroEn = 'cabeza';
  t.fijar({ gx: 0, gy: 0, ga: 0, go: 0 });
  yo.sonar('toque');
  t.ir({ hy: 4, cb: 0.12 }, 34);
  yo.mano(25, -103, 24);
  yield* yo.esperar(90);
  yo.poner('harto');
  t.ir({ hy: 0, cb: 0 }, 18);
  yield* yo.esperar(320);
}

/** Mete la mano en el maletín y saca algo. */
export function* sacar(yo: Actor): Acto {
  const { t } = yo;
  const { m1x, m1y, fe } = t.O;
  t.fijar({ m1x: -4, m1y: -44, ut: 0.2, fe: fe * 0.3 });
  t.ir({ tr: 0, cb: 0.12, ojx: -0.6, ojy: 0.9 }, 20);
  yield* yo.durante(230, (k) => {
    t.ir({ m1x: lerp(-4, m1x, suave(k)), m1y: lerp(-44, m1y, suave(k)), ut: k, fe: fe * k }, 30);
  });
  yo.reposar('tr', 'cb', 'ut');
  t.ir({ ojx: 0.9, ojy: 0.4, fe });
  yield* yo.esperar(260);
}

/** Lo devuelve al maletín. Al acabar ya no lo lleva. */
export function* guardar(yo: Actor, util: 'cuelga' | 'palma' | null): Acto {
  const { t } = yo;
  t.util = util;
  t.fuelle = util ? 'no' : 'una';
  t.libre[1] = false;
  t.ir({ m1x: -4, m1y: -44, tr: 0, cb: 0.1, ojx: -0.6, ojy: 0.9, ut: 0.2, fe: 0.2 }, 20);
  yield* yo.esperar(170);
  t.util = null;
  t.fuelle = 'no';
  t.libre[1] = true;
  yo.reposar();
  yield* yo.esperar(140);
}

/** Sentado en el borde del maletín. Se queda así; para levantarse basta con dejarlo. */
export function* sentarse(yo: Actor): Acto {
  const { t } = yo;
  yield* yo.dejarMaletin();
  t.ir({ hy: 5, tr: 0.2, m0x: -4, m0y: -50, cb: 0, ojy: 0 }, 18);
  yield* yo.esperar(120);
  // Se sube de un saltito.
  const sitio = t.suelo + 6;
  t.ir({ hy: -9, tr: 0.05, p0x: 8, p1x: 12 }, 20);
  yield* yo.durante(200, (k) =>
    t.fijar({ ox: sitio * suave(k), p0y: -14 * suave(k), p1y: -15 * suave(k) }),
  );
  t.maletin = 'asiento';
  t.ir({ hx: 2, hy: 7.4, tr: -0.06, m0x: 9, m0y: -32 }, 18);
  t.ir({ p0x: 17, p0y: -ASA + 24.7, p0a: -0.1, p1x: 21, p1y: -6, p1a: -0.1 }, 18);
  yo.sonar('toque');
  yield* yo.esperar(450);
}
