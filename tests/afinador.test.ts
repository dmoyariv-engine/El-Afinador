import { describe, expect, it } from 'vitest';
import { Actor, type Acto } from '../src/graficos/actor';
import { ADEMANES, type Ademan } from '../src/graficos/ademanes';
import * as maneras from '../src/graficos/maneras';
import { ASA, REPOSO, type Canal, type Lado } from '../src/graficos/titere';

const INSTANTE = 1 / 60;
const LADOS = [0, 1] as const;
const nuevo = (): Actor => new Actor({ soltar: () => undefined, sonar: () => undefined });

/** Deja pasar un rato, moviéndolo a esa velocidad. */
function pasar(yo: Actor, segundos: number, vx = 0, vy = 0, cada?: () => void): void {
  for (let i = 0; i < segundos * 60; i++) {
    yo.paso(INSTANTE, vx * INSTANTE, vy * INSTANTE);
    cada?.();
  }
}

/** Lo hace y dice cuántos segundos ha tardado. */
function hacer(yo: Actor, acto: Acto, tope = 30): number {
  let acabado = false;
  void yo.empezar(
    (function* (): Acto {
      yield* acto;
      acabado = true;
    })(),
  );
  let t = 0;
  for (; !acabado && t < tope; t += INSTANTE) yo.paso(INSTANTE, 0, 0);
  return t;
}

/** Tal como está cuando no hace nada: de pie, con el gorro puesto y el maletín en la mano. */
function enReposo(yo: Actor, que: string): void {
  const { t } = yo;
  expect([t.vista, t.maletin, t.mazo, t.gorroEn, t.fuelle], que).toEqual(['lado', 'mano', 'espalda', 'cabeza', 'no']);
  expect([t.diapason, t.libre[0], yo.tumbo, yo.ancho], que).toEqual([false, false, 0, 1]);
  for (const canal of ['p0x', 'p0y', 'p1x', 'p1y', 'm0x', 'm0y', 'tr', 'hy', 'ag'] as readonly Canal[]) {
    expect(Math.abs(t.P[canal] - REPOSO[canal]), `${que}: ${canal}`).toBeLessThan(4);
  }
}

const MANERAS: Record<string, (yo: Actor) => Acto> = {
  alargar: (yo) => maneras.alargar(yo, [40, -60], () => undefined),
  golpear: (yo) => maneras.golpear(yo, [44, -60], () => undefined),
  tocarDiapason: (yo) => maneras.tocarDiapason(yo, () => undefined),
  soplar: (yo) => maneras.soplar(yo, [120, -160], () => undefined),
  encajar: (yo) => maneras.encajar(yo),
  caerse: (yo) => maneras.caerse(yo),
  volarGorro: (yo) => maneras.volarGorro(yo),
  patalear: (yo) => maneras.patalear(yo),
  descolgarse: (yo) => maneras.descolgarse(yo),
};
/** Siguen hasta que pasa otra cosa. */
const SIN_FIN = ['sentarse', 'caerse', 'patalear'];
const TODO: Record<string, (yo: Actor) => Acto> = { ...ADEMANES, ...MANERAS };

describe('lo que hace', () => {
  it.each(Object.keys(TODO).filter((que) => !SIN_FIN.includes(que)))('%s termina y lo deja como estaba', (que) => {
    const yo = nuevo();
    pasar(yo, 0.5);
    expect(hacer(yo, TODO[que]!(yo)), que).toBeLessThan(20);
    pasar(yo, 1.5);
    enReposo(yo, que);
  });

  it.each(Object.keys(TODO))('%s se puede dejar a medias en cualquier momento', (que) => {
    for (const medio of [0.02, 0.1, 0.22, 0.4, 0.7, 1.1, 1.8, 3]) {
      const yo = nuevo();
      void yo.empezar(TODO[que]!(yo), que in ADEMANES);
      pasar(yo, medio);
      yo.dejar();
      pasar(yo, 1.5);
      enReposo(yo, `${que} a los ${medio} s`);
    }
  });

  it('quien espera a que termine algo sigue aunque se interrumpa', async () => {
    const yo = nuevo();
    const fin = yo.empezar(ADEMANES['bostezo' satisfies Ademan](yo), true);
    pasar(yo, 0.2);
    void yo.empezar(maneras.alargar(yo, [40, -60], () => undefined));
    await fin;
    expect(yo.distraido).toBe(false);
  });

  it('pone la mano donde toca, esté alto o bajo', () => {
    for (const [x, y] of [[36, -60], [30, -92], [34, -30], [26, -14]] as const) {
      const yo = nuevo();
      pasar(yo, 0.3);
      let lejos = Infinity;
      hacer(yo, maneras.alargar(yo, [x, y], () => {
        const [mx, my] = yo.t.mano(1);
        lejos = Math.hypot(mx - x, my - y);
      }));
      expect(lejos, `${x}, ${y}`).toBeLessThan(13);
    }
  });

  it('el fuelle apunta hacia donde sopla', () => {
    for (const [x, y] of [[200, -60], [150, -260], [10, -300], [160, 0]] as const) {
      const yo = nuevo();
      let desvio = Infinity;
      hacer(yo, maneras.soplar(yo, [x, y], () => {
        const boca = yo.t.boquilla;
        desvio = Math.abs(boca.angulo - Math.atan2(y - boca.y, x - boca.x));
      }));
      expect(desvio, `${x}, ${y}`).toBeLessThan(0.35);
    }
  });
});

describe('andar', () => {
  it.each([90, 200, 320])('a %i por segundo, el pie que pisa no resbala', (v) => {
    const yo = nuevo();
    yo.andar();
    pasar(yo, 1, v);
    const { t } = yo;
    let antes: readonly number[] | null = null;
    let [resbala, pisadas] = [0, 0];
    pasar(yo, 2, v, 0, () => {
      const pies = LADOS.map((i) => t.x + t.P[`p${i}x`]);
      for (const i of LADOS) {
        if (antes && t.P[`p${i}y`] > -0.05 && Math.abs(t.P[`p${i}a`]) < 0.05) {
          resbala = Math.max(resbala, Math.abs(pies[i]! - antes[i]!));
          pisadas++;
        }
      }
      antes = pies;
    });
    expect(pisadas).toBeGreaterThan(20);
    expect(resbala).toBeLessThan((v / 60) * 0.3);
  });

  it('el maletín va siempre colgado de la mano', () => {
    const yo = nuevo();
    yo.andar();
    pasar(yo, 2, 220, 0, () => {
      const [x, y] = yo.t.mano(0);
      const maletin = yo.t.piezas().find(([nombre]) => nombre === 'maletin')!;
      expect(Math.hypot(maletin[1] - x, maletin[2] - y)).toBeLessThan(4);
    });
  });

  it('al pararse junta los pies', () => {
    const yo = nuevo();
    yo.andar();
    pasar(yo, 1, 220);
    yo.parar();
    pasar(yo, 1);
    enReposo(yo, 'parado');
  });
});

describe('las escalas', () => {
  const PASO = 31;
  /** Se cuelga al pie de una escala con un travesaño a esa altura sobre las botas. */
  function colgado(arriba: boolean): Actor {
    const yo = nuevo();
    void yo.empezar(maneras.colgarse(yo, arriba));
    void yo.cuandoCuelgue(() => ({ paso: PASO, altura: 12, ancho: 24 }));
    pasar(yo, 0.5);
    return yo;
  }

  it.each([-1, 1])('las manos se agarran a los travesaños y no resbalan (sentido %i)', (sentido) => {
    const yo = colgado(sentido < 0);
    const { t } = yo;
    expect(t.vista).toBe('espalda');
    expect(t.maletin).toBe('espalda');
    const suelo = t.y;
    pasar(yo, 0.4, 0, sentido * 150);
    let sueltas = 0;
    pasar(yo, 1.4, 0, sentido * 150, () => {
      const agarradas = LADOS.filter((i: Lado) => {
        // El travesaño más cercano, en el sitio de la escala.
        const alto = suelo - (t.y + t.P[`m${i}y`]);
        const k = (alto - 12) / PASO;
        return Math.abs(k - Math.round(k)) * PASO < 3;
      });
      if (!agarradas.length) sueltas++;
    });
    expect(sueltas).toBe(0);
  });

  it('al llegar se baja y vuelve a llevar el maletín en la mano', () => {
    const yo = colgado(true);
    pasar(yo, 1, 0, -150);
    yo.soltarse();
    hacer(yo, maneras.descolgarse(yo));
    pasar(yo, 1.2);
    enReposo(yo, 'arriba');
  });
});

it('el maletín en el suelo descansa en el suelo', () => {
  const yo = nuevo();
  yo.posarMaletin();
  const maletin = yo.t.piezas().find(([nombre]) => nombre === 'maletin')!;
  expect(maletin[2]).toBeCloseTo(-ASA);
});
