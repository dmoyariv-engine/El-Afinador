import type { Habilidad } from '../datos/habilidades';
import type { Acto, Actor } from './actor';
import { sentarse } from './maneras';

/** Lleva el ritmo con la cabeza mientras salen notas. */
function* notas(yo: Actor, cuantas: number, x = 36, y = -98): Acto {
  for (let i = 0; i < cuantas; i++) {
    yo.soltar(i % 2 ? 'nota_b' : 'nota_a', x, y, [26 + i * 12, -70 - (i % 2) * 24], 0.8);
    yo.t.ir({ cb: i % 2 ? 0.09 : -0.07 }, 16);
    yield* yo.esperar(300);
  }
}

/** Da golpecitos en el suelo con la punta del pie. */
function* taconear(yo: Actor, veces: number, ms: number, sonando = false): Acto {
  for (let i = 0; i < veces; i++) {
    yo.t.ir({ p1a: -0.42 }, 34);
    yield* yo.esperar(ms);
    yo.t.ir({ p1a: 0 }, 44);
    if (sonando) yo.sonar('toque');
    yield* yo.esperar(ms);
  }
}

/** Va y viene entre dos posturas. */
function* menear(
  yo: Actor,
  a: Parameters<Actor['t']['ir']>[0],
  b: Parameters<Actor['t']['ir']>[0],
  ms: number,
  veces: number,
): Acto {
  for (let i = 0; i < veces; i++) {
    yo.t.ir(a, 30);
    yield* yo.esperar(ms);
    yo.t.ir(b, 30);
    yield* yo.esperar(ms);
  }
}

const suspirar = (yo: Actor): void => {
  yo.poner('sopla');
  yo.sonar('suspiro');
  yo.soltar('nube', 30, -84, [46, 6], 0.4);
};

/** Coge el ala del gorro con la mano libre. */
function* cogerGorro(yo: Actor): Acto {
  const { t } = yo;
  yo.mano(25, -104, 15, true);
  yield* yo.esperar(260);
  t.libre[1] = false;
}

/** Lo que hace el afinador por su cuenta, y cómo reacciona a lo que tiene cerca. */
export const ADEMANES = {
  /** Se recoloca el gorro. */
  *gorro(yo) {
    const { t } = yo;
    yo.poner('arriba');
    yield* cogerGorro(yo);
    t.gorroEn = 'aire';
    t.ir({ gy: -10, ga: -0.16, m1y: -113 }, 17);
    yield* yo.esperar(190);
    t.ir({ ga: 0.13, m1y: -116 }, 17);
    yield* yo.esperar(170);
    t.ir({ ga: -0.1, m1y: -112 }, 17);
    yield* yo.esperar(150);
    t.ir({ gy: 2, ga: 0, m1y: -101, cb: 0.07 }, 30);
    yield* yo.esperar(110);
    yo.sonar('toque');
    t.gorroEn = 'cabeza';
    t.fijar({ gy: 0, ga: 0 });
    t.ir({ cb: 0 }, 16);
    yo.poner('feliz');
    yo.reposar('m1x', 'm1y');
    t.libre[1] = true;
    yield* yo.esperar(620);
  },
  /** Coge el mazo, lo mira de cerca, le sopla el polvo y lo hace girar en la mano. */
  *mazo(yo) {
    const { t } = yo;
    yo.mano(-8, -82, 15);
    yield* yo.esperar(230);
    t.mazo = 'mano';
    t.libre[1] = false;
    t.fijar({ mz: -0.42 });
    yo.mano(27, -56, 13);
    t.ir({ mz: 0.3, cb: 0.07, ojx: 1, ojy: 0.2 }, 13);
    yield* yo.esperar(520);
    yo.poner('asombro');
    yo.mano(25, -60, 16);
    t.ir({ ojx: 1, ojy: 0.1, cb: 0.12 });
    yield* yo.esperar(360);
    yo.poner('sopla');
    yo.sonar('suspiro');
    for (let i = 0; i < 3; i++) yo.soltar('nube', 40, -84, [30 + i * 16, -16 - i * 9], 0.34);
    yield* yo.esperar(360);
    yo.poner('feliz');
    t.ir({ cb: 0 });
    const vuelta = t.P.mz;
    yield* yo.durante(430, (k) => {
      t.fijar({ mz: vuelta + Math.PI * 2 * k });
      yo.mano(26, -58 - 7 * Math.sin(Math.PI * k), 20);
    });
    t.fijar({ mz: vuelta });
    yield* yo.esperar(160);
    yo.mano(-8, -82, 15);
    t.ir({ mz: -0.42 }, 15);
    yield* yo.esperar(230);
    t.mazo = 'espalda';
    t.libre[1] = true;
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(260);
  },
  /** Mira a los lados y hacia arriba. */
  *mirar(yo) {
    yo.poner('atras');
    yield* yo.esperar(420);
    yield* yo.volverse();
    yo.poner('normal');
    yo.t.ir({ ojx: 1, cb: -0.03 });
    yield* yo.esperar(760);
    yield* yo.volverse();
    yo.poner('arriba');
    yo.t.ir({ cb: -0.2, tr: -0.06 }, 11);
    yield* yo.esperar(980);
    yo.reposar('cb', 'tr');
    yield* yo.esperar(200);
  },
  *rascarse(yo) {
    const { t } = yo;
    yo.poner('arriba');
    yo.mano(20, -103, 16, true);
    t.ir({ cb: 0.1 }, 12);
    yield* yo.esperar(240);
    yield* menear(yo, { m1x: 17, m1y: -106, go: -0.13 }, { m1x: 21, m1y: -102, go: -0.07 }, 70, 7);
    yo.poner('harto');
    yo.reposar('cb', 'm1x', 'm1y', 'go');
    yield* yo.esperar(620);
  },
  /** Silba la melodía del mural llevando el ritmo con el pie. */
  *silbar(yo) {
    yo.poner('sopla');
    yo.sonar('silbido');
    const pie = taconear(yo, 5, 150);
    const melodia = notas(yo, 5);
    while (!melodia.next().done) {
      pie.next();
      yield;
    }
    yo.reposar('cb', 'p1a');
    yo.poner('feliz');
    yield* yo.esperar(500);
  },
  /** Golpea el suelo con el pie, mira a quien juega y suspira. */
  *impaciente(yo) {
    const { t } = yo;
    yo.poner('harto');
    yo.mano(15, -44, 14);
    for (let i = 0; i < 2; i++) {
      yield* taconear(yo, 4, 95, true);
      yield* yo.esperar(320);
    }
    t.ir({ tr: -0.1, hy: -0.8, cb: -0.16 }, 9);
    yield* yo.esperar(340);
    suspirar(yo);
    t.ir({ tr: 0.14, hy: 2.5, cb: 0.14, m0y: -34 }, 9);
    yield* yo.esperar(320);
    yo.poner('harto');
    yield* yo.esperar(620);
    yo.reposar();
    yield* yo.esperar(200);
  },
  *bostezo(yo) {
    const { t } = yo;
    yo.poner('bosteza');
    yo.sonar('bostezo');
    yo.mano(26, -106, 7);
    t.ir({ tr: -0.16, hy: -0.9, cb: -0.2, m0x: -24, m0y: -40 }, 7);
    yield* yo.esperar(620);
    yield* menear(yo, { m1y: -109 }, { m1y: -106 }, 90, 2);
    yo.poner('parpado');
    yo.reposar('m1x', 'm1y', 'm0x', 'm0y');
    t.ir({ tr: 0.16, hy: 3, cb: 0.2 }, 8);
    yield* yo.esperar(680);
    yo.poner('asombro');
    yield* menear(yo, { cb: -0.1 }, { cb: 0.08 }, 70, 3);
    yo.reposar('tr', 'hy', 'cb');
    yield* yo.esperar(160);
  },
  /** Se sienta en el maletín y balancea los pies hasta que haya algo que hacer. */
  *sentarse(yo) {
    const { t } = yo;
    yo.poner('atras');
    yield* yo.esperar(300);
    yield* sentarse(yo);
    const conDiapason = t.bolsillo && yo.agarre === null;
    for (let q = 0, hasta = 3, silba = false; ; q += yo.dt) {
      const c = Math.sin(q * Math.PI * (silba ? 1.9 : 1.1));
      const pies = {
        p0x: 17 + 4.4 * c,
        p0y: -5 - 1.6 * Math.abs(c),
        p0a: -0.12 - 0.34 * c,
        p1x: 21 - 4.4 * c,
        p1y: -6 - 1.6 * Math.abs(c),
        p1a: -0.12 + 0.34 * c,
      };
      t.ir({ ...pies, cb: 0.02 + (silba ? 0.09 : 0.03) * c, tr: -0.05 + 0.03 * c }, 14);
      if (q > hasta) {
        silba = !silba;
        hasta = q + (silba ? 3.4 : 5);
        if (silba && conDiapason) {
          // Le da al diapasón y se queda escuchándolo.
          t.diapason = true;
          t.libre[1] = false;
          t.fijar({ mz: -0.1 });
          yo.mano(27, -66, 9);
          t.ir({ mz: 0.35 }, 9);
          yo.sonar('toque');
        } else if (silba) yo.sonar('silbido');
        else {
          t.diapason = false;
          t.libre[1] = yo.agarre === null || yo.agarre === 'palma';
          yo.reposar('m1x', 'm1y', 'mz');
        }
        yo.poner(silba ? 'feliz' : Math.random() < 0.5 ? 'arriba' : 'normal');
      }
      if (silba && Math.floor(q / 0.6) !== Math.floor((q - yo.dt) / 0.6)) {
        yo.soltar(q % 1.2 < 0.6 ? 'nota_a' : 'nota_b', t.P.ox + 34, -104, [34, -74], 0.8);
      }
      yield;
    }
  },

  /** Se seca la frente, se quita el gorro y se abanica con él. */
  *calor(yo) {
    const { t } = yo;
    yo.poner('harto');
    yo.mano(25, -101, 16, true);
    yield* yo.esperar(200);
    yo.mano(9, -103, 11, true);
    for (let i = 0; i < 2; i++) {
      yo.soltar('gotita', 22, -100, [26 + i * 8, 34 - i * 10], 0.8);
      yield* yo.esperar(170);
    }
    if (yo.mano(25, -104, 18, true)) {
      yield* yo.esperar(190);
      t.libre[1] = false;
      t.gorroEn = 'mano';
      t.fijar({ ga: 0 });
      yo.mano(31, -74, 15, true);
      yield* menear(yo, { ga: 1.5 }, { ga: 1.05 }, 120, 6);
      yo.poner('feliz');
      yield* menear(yo, { ga: 1.5 }, { ga: 1.05 }, 120, 3);
      yo.mano(25, -104, 16, true);
      t.ir({ ga: 0 }, 16);
      yield* yo.esperar(240);
      t.gorroEn = 'cabeza';
      t.libre[1] = true;
      yo.sonar('toque');
    }
    suspirar(yo);
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(420);
  },
  *frio(yo) {
    const { t } = yo;
    yo.poner('parpado');
    yo.mano(20, -64, 15, true);
    t.ir({ cy: 2.4, tr: 0.13, hy: 2 }, 14);
    const tiritar = function* (ms: number): Acto {
      yield* yo.durante(ms, () => t.fijar({ hx: 0.9 * Math.sin(t.tiempo * 74) }));
    };
    yield* tiritar(450);
    yo.soltar('nube', 32, -82, [36, -22], 0.3);
    yield* tiritar(700);
    yo.poner('asombro');
    yo.soltar('nube', 32, -82, [40, -28], 0.3);
    yield* tiritar(420);
  },
  /** Algo huele muy mal. */
  *peste(yo) {
    yo.poner('peste');
    yo.mano(31, -83, 17, true);
    yo.t.libre[1] = false;
    yo.t.ir({ tr: -0.13, hx: -3 }, 14);
    yield* yo.esperar(240);
    yield* menear(yo, { cb: 0.12 }, { cb: -0.08 }, 110, 4);
    yield* yo.esperar(520);
    yo.reposar();
    yield* yo.esperar(240);
  },
  /** Una racha casi se le lleva el gorro. */
  *viento(yo) {
    const { t } = yo;
    yo.sonar('viento');
    yo.poner('parpado');
    yo.mano(25, -104, 17, true);
    t.libre[1] = false;
    t.viento = 260;
    t.ir({ tr: 0.3, hy: 4, hx: 2, p0x: -14, p1x: 9, cb: 0.1 }, 12);
    yield* menear(yo, { go: -0.15, m1y: -108 }, { go: -0.05, m1y: -104 }, 80, 9);
    t.viento = 90;
    yo.poner('normal');
    t.ir({ go: 0 }, 12);
    yo.reposar('tr', 'hy', 'hx', 'p0x', 'p1x', 'cb');
    yield* yo.esperar(300);
    t.viento = 0;
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(240);
  },
  /** Se asoma, pierde el equilibrio y se echa atrás. */
  *vertigo(yo) {
    const { t } = yo;
    t.ir({ tr: 0.34, hx: 4, ojx: 1, ojy: 1, cb: 0.14 }, 8);
    yield* yo.esperar(430);
    yo.poner('asombro', 30);
    yield* yo.durante(820, (k) => {
      const a = k * 30;
      yo.mano(18 + 11 * Math.cos(a), -76 + 15 * Math.sin(a), 24);
      t.ir({ tr: 0.42 + 0.07 * Math.sin(a * 0.6), hx: 6, p0x: -13, p0y: -7, p0a: 0.5 }, 16);
      t.ir({ m0x: -27, m0y: -46 + 5 * Math.sin(a) }, 16);
    });
    t.ir({ tr: -0.22, hx: -6, hy: 3, cb: -0.1, p0x: -16, p0y: 0, p0a: 0, p1x: 3 }, 20);
    yo.reposar('m0x', 'm0y', 'm1x', 'm1y');
    yield* yo.esperar(420);
    suspirar(yo);
    yo.reposar();
    yield* yo.esperar(500);
  },
  /** Da un brinco. */
  *susto(yo) {
    const { t } = yo;
    yo.poner('asombro', 40);
    yo.sonar('toque');
    t.gorroEn = 'aire';
    yo.mano(27, -92, 30);
    t.caja.vel -= 5;
    yield* yo.durante(260, (k) => {
      const alto = Math.sin(Math.PI * k);
      const pies = { p0y: -19 * alto, p1y: -22 * alto, p0a: 0.5 * alto, p1a: 0.3 * alto };
      t.fijar({ ...pies, hy: -18 * alto, gy: -22 * Math.sin(Math.PI * Math.min(1, k * 0.8)) });
      t.fijar({ ga: 0.22 * alto });
    });
    t.ir({ gy: 0, ga: 0, hy: 5 }, 34);
    yield* yo.esperar(90);
    t.gorroEn = 'cabeza';
    t.ir({ hy: 2 }, 16);
    yield* yo.durante(330, () => t.fijar({ hx: 1.1 * Math.sin(t.tiempo * 74) }));
    yo.reposar();
    yield* yo.esperar(360);
  },
  *estornudo(yo) {
    const { t } = yo;
    yo.poner('arriba');
    t.ir({ cb: -0.14, tr: -0.03 }, 12);
    yield* yo.esperar(420);
    yo.poner('bosteza');
    yo.mano(27, -76, 12);
    t.ir({ cb: -0.28, tr: -0.16, hy: -0.8 }, 10);
    yield* yo.esperar(480);
    yo.poner('parpado', 40);
    yo.sonar('estornudo');
    for (let i = 0; i < 3; i++) yo.soltar('nube', 36, -80, [60 + i * 18, 26 - i * 16], 0.4);
    yo.mano(31, -74, 40, true);
    t.gorroEn = 'aire';
    t.ir({ cb: 0.34, tr: 0.36, hy: 6, hx: 2, gy: -14, ga: -0.2 }, 40);
    yield* yo.esperar(150);
    t.ir({ gy: 0, ga: 0 }, 24);
    yield* yo.esperar(160);
    t.gorroEn = 'cabeza';
    yo.reposar('cb', 'tr', 'hy', 'hx');
    yo.poner('harto');
    // Se limpia la nariz con la manga.
    yield* menear(yo, { m1x: 27, m1y: -80 }, { m1x: 34, m1y: -83 }, 110, 2);
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(260);
  },
  /** Le cae una gota en el gorro. */
  *gota(yo) {
    const { t } = yo;
    yo.soltar('gotita', 0, -300, [0, 146], 1.2);
    yield* yo.esperar(430);
    yo.sonar('goteo');
    t.ir({ cb: 0.14, hy: 2.5 }, 40);
    yo.poner('asombro', 40);
    yield* yo.esperar(110);
    t.ir({ cb: 0, hy: 0 }, 18);
    yield* yo.esperar(200);
    yo.poner('arriba');
    t.ir({ cb: -0.22, tr: -0.06 }, 11);
    yield* yo.esperar(680);
    yo.poner('harto');
    for (const lado of [-1, 1]) yo.soltar('gotita', lado * 14, -132, [lado * 46, 30], 0.7);
    yield* menear(yo, { cb: 0.16 }, { cb: -0.1 }, 62, 4);
    yo.reposar();
    yield* yo.esperar(160);
  },
  *saludo(yo) {
    yo.poner('feliz');
    yo.mano(25, -98, 16);
    yield* yo.esperar(180);
    yield* menear(yo, { m1x: 31, m1y: -94 }, { m1x: 22, m1y: -99 }, 120, 4);
    yield* yo.esperar(160);
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(220);
  },
  /** Se quita el gorro y se inclina. */
  *reverencia(yo) {
    const { t } = yo;
    yield* cogerGorro(yo);
    const saluda = yo.agarre === null;
    if (saluda) {
      t.gorroEn = 'mano';
      t.fijar({ ga: 0 });
      yo.mano(33, -88, 13, true);
      t.ir({ ga: 0.35 }, 12);
    }
    yield* yo.esperar(240);
    yo.poner('parpado');
    yo.mano(25, -50, 9, true);
    t.ir({ tr: 0.52, cb: 0.3, hx: -4, hy: 3, p0x: -13, p1x: 9, ga: 0.9 }, 9);
    yield* yo.esperar(980);
    yo.reposar('tr', 'cb', 'hx', 'hy', 'p0x', 'p1x');
    yo.mano(33, -88, 12, true);
    t.ir({ ga: 0.25 }, 12);
    yield* yo.esperar(260);
    yo.mano(25, -104, 16, true);
    t.ir({ ga: 0 }, 16);
    yield* yo.esperar(230);
    t.gorroEn = 'cabeza';
    yo.sonar('toque');
    yo.poner('feliz');
    yo.reposar('m1x', 'm1y');
    yield* yo.esperar(420);
  },
  /** Pega la oreja a algo. */
  *escucha(yo) {
    yo.poner('parpado');
    yo.mano(27, -88, 16);
    yo.t.ir({ tr: 0.28, hx: 5, hy: 2, cb: 0.3, p1x: 14, p0x: -9, p0a: 0.3, p0y: -2 }, 13);
    yield* yo.esperar(900);
    yo.t.ir({ cej: 1 });
    yield* yo.esperar(240);
  },
  /** Ni respira. */
  *estatua(yo) {
    const { t } = yo;
    yo.poner('asombro', 50);
    yo.mano(27, -84, 40);
    t.ir({ tr: -0.08, hy: -0.9, p1x: 11, p1y: -6, p1a: -0.45, cb: -0.05 }, 40);
    yield* yo.esperar(150);
    yo.congelar(true);
    yield* yo.esperar(1450);
    yo.congelar(false);
    suspirar(yo);
    yo.reposar();
    yield* yo.esperar(260);
  },
  /** Chasca los dedos y salta una chispa. */
  *chispazo(yo) {
    yo.poner('atras');
    yo.mano(25, -100, 20);
    yield* yo.esperar(210);
    yo.sonar('chispa');
    yo.t.libre[1] = false;
    yo.mano(30, -94, 44);
    for (const [dx, dy] of [
      [-26, -52],
      [6, -70],
      [34, -44],
    ] as const) {
      yo.soltar('destello', 32, -100, [dx, dy], 0.4);
    }
    yo.poner('feliz');
    yield* yo.esperar(520);
  },
  /** Se llena de aire y no lo suelta. */
  *aguanta(yo) {
    const { t } = yo;
    yo.poner('arriba');
    t.ir({ tr: -0.14, hy: -0.9, cb: -0.16, cy: -1.5 }, 12);
    yield* yo.esperar(260);
    yo.poner('peste');
    yo.mano(31, -83, 20, true);
    t.libre[1] = false;
    t.ir({ tr: -0.02, cb: 0.04, cy: 2.6 }, 16);
    yield* yo.durante(1600, (k) => t.fijar({ hx: (0.4 + k) * Math.sin(t.tiempo * 66) }));
    yo.poner('grita');
    yo.soltar('vapor', 24, -84, [70, -14], 1);
    yo.sonar('suspiro');
    yo.reposar('m1x', 'm1y');
    t.ir({ tr: 0.2, hy: 3, cb: 0.1, cy: 0 }, 18);
    yield* yo.esperar(300);
    yo.reposar();
  },
  /** Con la mano junto a la boca, llama a voces. */
  *pregona(yo) {
    const { t } = yo;
    yo.poner('atras');
    t.ir({ tr: -0.15, cb: -0.14 }, 13);
    yo.mano(24, -72, 15, true);
    yield* yo.esperar(240);
    yo.poner('grita', 40);
    yo.sonar('trompetazo');
    yo.mano(25, -87, 32, true);
    t.ir({ tr: 0.24, cb: -0.1, hy: -1.5, p0a: 0.45, p0y: -4, p1a: 0.35, p1y: -3 }, 32);
    for (const [dx, dy] of [
      [96, -34],
      [116, 0],
      [96, 30],
    ] as const) {
      yo.soltar('onda', 34, -86, [dx, dy], 0.5);
    }
    yield* yo.esperar(640);
    yo.reposar();
    yield* yo.esperar(160);
  },
  /** Algo se ha quejado bajo sus pies: baja la vista y espera, por si vuelve. */
  *abajo(yo) {
    const { t } = yo;
    yo.poner('asombro', 30);
    yield* yo.durante(430, () => t.fijar({ hx: 1.1 * Math.sin(t.tiempo * 74) }));
    t.ir({ hx: 2, hy: 7, tr: 0.36, cb: 0.3, ojy: 1, ojx: 0.5 }, 10);
    yo.mano(22, -34, 11);
    yield* yo.esperar(860);
    yo.poner('atras');
    t.ir({ ojy: 0.9, tr: 0.26, cb: 0.2 }, 9);
    yield* yo.esperar(700);
    yo.poner('normal');
    yo.reposar();
    yield* yo.esperar(280);
  },
  /** Mira abajo, mira el mazo y lo baja despacio: puede que sea cosa suya. */
  *pesar(yo) {
    const { t } = yo;
    yo.poner('asombro');
    t.ir({ hy: 5, tr: 0.3, cb: 0.3, ojy: 1 }, 10);
    yield* yo.esperar(900);
    t.ir({ hy: 0, tr: 0.03, cb: 0 }, 10);
    yo.mano(-8, -82, 13);
    yield* yo.esperar(280);
    if (yo.agarre === null) {
      t.mazo = 'mano';
      t.libre[1] = false;
      t.fijar({ mz: -0.42 });
    }
    yo.mano(27, -58, 10);
    t.ir({ mz: 0.25, ojx: 1, ojy: 0.1, cb: 0.05 }, 10);
    yo.poner('normal');
    t.ir({ ojx: 1, ojy: 0.1, cej: 0.8, cejr: -0.9 });
    yield* yo.esperar(1100);
    t.ir({ ojy: 1, cb: 0.22, tr: 0.12, hy: 2, par: 0.45 }, 5);
    yo.mano(22, -40, 4.5);
    t.ir({ mz: 2.3 }, 4.5);
    yield* yo.esperar(1350);
    yo.poner('parpado');
    yield* yo.esperar(420);
    yo.mano(-8, -82, 9);
    t.ir({ mz: -0.42 }, 9);
    yo.reposar('tr', 'hy', 'cb');
    yield* yo.esperar(380);
    t.mazo = 'espalda';
    yo.reposar();
    yield* yo.esperar(260);
  },
  /** Levanta el mazo, no se atreve y lo esconde detrás. */
  *duda(yo) {
    const { t } = yo;
    yo.mano(-8, -82, 20);
    yield* yo.esperar(150);
    if (yo.agarre === null) {
      t.mazo = 'mano';
      t.libre[1] = false;
      t.fijar({ mz: -0.42 });
    }
    yo.poner('esfuerzo');
    yo.mano(14, -99, 15);
    t.ir({ mz: -0.5, tr: -0.1 }, 15);
    yield* yo.esperar(460);
    yo.poner('atras');
    yield* menear(yo, { m1y: -94, mz: -0.3 }, { m1y: -99, mz: -0.5 }, 95, 3);
    yo.mano(-10, -52, 9);
    t.ir({ mz: -2.1, tr: 0.02, cb: 0.13 }, 9);
    yield* yo.esperar(460);
    yo.poner('parpado');
    yield* yo.esperar(700);
    yo.mano(-8, -80, 13);
    t.ir({ mz: -0.42 }, 13);
    yo.reposar('cb', 'tr');
    yield* yo.esperar(280);
  },
  /** Se encoge de hombros: por ahí no hay nada que hacer. */
  *ni(yo) {
    const { t } = yo;
    yo.poner('harto');
    yo.mano(29, -62, 22);
    t.ir({ hy: -0.9, cy: 3.6, cb: 0.12, cej: 1 }, 20);
    yield* yo.esperar(360);
    yield* menear(yo, { cb: -0.07 }, { cb: 0.12 }, 110, 2);
    yo.reposar();
    yield* yo.esperar(170);
  },
  *asombro(yo) {
    const { t } = yo;
    yo.poner('asombro', 30);
    yo.mano(25, -78, 20);
    t.ir({ tr: -0.06, cb: -0.08, hx: -2, hy: -0.6 }, 20);
    yield* yo.esperar(200);
    t.ir({ tr: 0.12, hx: 2, cb: -0.02 }, 11);
    yield* yo.esperar(760);
    yo.poner('feliz');
    yo.reposar();
    yield* yo.esperar(420);
  },
} as const satisfies Record<string, (yo: Actor) => Acto>;

export type Ademan = keyof typeof ADEMANES;

/** Los que se reparten cuando no pasa nada, de menos a más aburrido. */
const RATO: readonly Ademan[] = ['gorro', 'mazo', 'mirar', 'rascarse', 'silbar'];
const HARTO: readonly Ademan[] = ['impaciente', 'gorro', 'bostezo', 'mazo'];
const HARTO_TRAS = 20000;
const SENTADO_TRAS = 42000;

/** Con algo en la mano no puede coger el mazo ni tocarse el gorro. */
const CON_LA_MANO: readonly Ademan[] = ['mazo', 'gorro', 'rascarse'];

/** Qué hace tras un rato parado, sin repetir lo último. */
export function elegirAdeman(
  quieto: number,
  ultimo: Ademan | null,
  manoLibre: boolean,
  azar = Math.random(),
): Ademan {
  if (quieto > SENTADO_TRAS) return 'sentarse';
  const posibles = (quieto > HARTO_TRAS ? HARTO : RATO).filter(
    (a) => a !== ultimo && (manoLibre || !CON_LA_MANO.includes(a)),
  );
  return posibles[Math.floor(azar * posibles.length)]!;
}

/** Cómo se hace cada cosa aprendida. La zancada no es un gesto: es un salto. */
export const GESTO_DE: Record<Exclude<Habilidad, 'zancada'>, Ademan> = {
  oreja: 'escucha',
  quieto: 'estatua',
  chispa: 'chispazo',
  aguante: 'aguanta',
  voz: 'pregona',
};
