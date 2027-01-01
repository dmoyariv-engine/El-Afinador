// Juega La Trompetería, entera o por partes: node robot/trompeteria.cjs solo|juntos [1|2|3]
const { jugar } = require('./manos.cjs');
const { antesDe, ELIGE } = require('./pasos.cjs');

const PISTON = { x: 500, y: 562, paso: 81 };
const SOPLAR = [990, 596];
const LIMA = { x: 300, punta: 204, medio: 364, base: 516 };
const NUEVAS = ['muralla', 'patio', 'banda', 'palomar', 'fundicion', 'torre', 'bastion'];

const ruta = process.argv[2] ?? 'solo';
const partes = process.argv[3] ?? '123';
const elige = ELIGE[ruta];
const juntos = ruta === 'juntos';

/** Contesta al centinela con los pistones que tocan. */
async function contestar(m) {
  const rondas = await m.pagina.evaluate(async () => {
    const T = await import('/El-Afinador/src/logica/toques.ts');
    return T.TOQUES.map((toque, ronda) =>
      toque.map((_, dadas) => T.pistonesPara({ ronda, dadas })),
    );
  });
  await m.pagina.waitForTimeout(600);
  for (const ronda of rondas) {
    let puestos = [false, false, false];
    await m.pagina.waitForTimeout(3600 / m.juego.prisa + 500);
    await m.foto('corneta');
    for (const buenos of ronda) {
      for (const [i, bueno] of buenos.entries()) {
        if (bueno !== puestos[i]) await m.pulsar(PISTON.x + (i - 1) * PISTON.paso, PISTON.y);
        await m.pagina.waitForTimeout(60);
      }
      puestos = buenos;
      await m.pulsar(...SOPLAR);
      await m.pagina.waitForTimeout(700 / m.juego.prisa + 350);
    }
  }
}

async function espejos(m) {
  const plan = await m.pagina.evaluate(async () => {
    const E = await import('/El-Afinador/src/logica/espejos.ts');
    const s = window.S();
    const [meta] = E.soluciones();
    return meta.map((p, i) => ({
      ...p,
      desde: { x: s.piezas[i].x, y: s.piezas[i].y },
      hasta: {
        x: 361 + E.TORRE.soportes[p.soporte][0] * 93,
        y: 94 + E.TORRE.soportes[p.soporte][1] * 80,
      },
    }));
  });
  for (const { desde, hasta, giro } of plan) {
    if (await m.hecho('senal')) break;
    // La pieza va un poco por encima del dedo, para verla.
    await m.arrastrar(desde, { x: hasta.x, y: hasta.y + 30 });
    if (giro === 'baja') await m.tocar(hasta.x, hasta.y);
    await m.foto('espejos');
  }
  await m.quieto();
}

async function limar(m) {
  const plan = await m.pagina.evaluate(async () => {
    const L = await import('/El-Afinador/src/logica/lengueta.ts');
    return L.planLengueta(L.LENGUETA_INICIAL);
  });
  await m.pagina.waitForTimeout(500);
  await m.foto('lengueta');
  for (const zona of plan) {
    await m.pulsar(LIMA.x, LIMA[zona]);
    await m.pagina.waitForTimeout(1500 / m.juego.prisa + 300);
  }
  await m.foto('lengueta');
  await m.quieto();
}

/** La muralla, el patio y el palomar, hasta que se abre la reja. */
async function primera(m) {
  await m.tocar(1056, 440, false);
  await m.cine('fuera', 'Muralla');
  await m.quieto();
  await m.foto('muralla');
  await m.seguir('rafagas', { cada: 4 });
  await m.ir('patio');
  if (!(await m.hecho('robo'))) throw new Error('Pío no ha robado el diapasón');
  if (juntos) {
    // Sin corneta: quieto entre los soldados hasta que le dan un morrión, y a desfilar.
    await m.tocar(700, 690);
    await m.util('quieto');
    await m.foto('morrion');
    await m.util('quieto');
    await m.foto('desfile');
    if (!(await m.hecho('desfile'))) throw new Error('no desfila');
  }
  await m.ir('banda');
  if (!juntos) await m.seguir('corneta', { cada: 3 });
  await m.ir('palomar');
  await m.seguir('pio', { cada: 3 });
  await m.foto('pio');
  await m.ir('banda');
  await m.ir('patio');
  if (!juntos) {
    await m.tocar(1640, 450, false);
    await contestar(m);
    await m.quieto();
    if (!(await m.hecho('desfile'))) throw new Error('no se abre la reja');
  }
}

/** La fundición: la lengüeta nueva. */
async function segunda(m) {
  await m.ir('fundicion');
  await m.util('farol');
  await m.tocar(208, 390, false);
  await m.decidir('metal', elige.metal, 'Fundicion');
  await m.quieto();
  await m.foto('metal');
  await m.viajar('taller');
  await m.tocar(268, 268);
  if (!(await m.hecho('molde'))) throw new Error('no coge el molde');
  await m.viajar('fundicion');
  if (juntos) {
    await m.util('zancuda');
    await m.tocar(640, 286);
    await m.foto('sujeta');
  }
  await m.seguir('colada', { cada: 3 });
  await m.tocar(1072, 390, false);
  await limar(m);
  if (!(await m.hecho('lengueta'))) throw new Error('no se afina la lengüeta');
  await m.seguir('plomada');
}

/** La torre y Trompetón. */
async function tercera(m) {
  await m.ir('torre');
  if (juntos) {
    const ventana = await m.pagina.evaluate(() => {
      const { x, y } = window.S().ventanas[0];
      return { x, y };
    });
    await m.util('guardiana');
    await m.tocar(ventana.x, ventana.y);
    await m.foto('guardiana');
  }
  await espejos(m);
  if (!(await m.hecho('senal'))) throw new Error('no se da la señal');
  await m.tocar(1060, 440);
  if (!(await m.hecho('tulipa'))) throw new Error('no coge la tulipa');
  await m.ir('bastion');
  await m.seguir('muro', { cada: 3 });
  await m.duelo('CombateTrompeton', 'Cine');
  await m.cine('heraldo', 'Bastion');
  await m.decidir('trompeton', elige.trompeton, 'Bastion');
  await m.quieto();
  await m.foto('bastion_despues');
  await m.ir('patio');
  await m.ir('muralla');
  await m.foto('muralla_puentes');
  if (juntos) {
    await m.util('plomada');
    await m.tocar(700, 690);
  }
}

void jugar(`trompeteria_${ruta}_${partes}`, {}, async (m) => {
  if (partes.includes('1')) {
    await m.empezar('entonadores', antesDe('rafagas', ruta), NUEVAS);
    await primera(m);
  }
  if (partes.includes('2')) {
    if (!partes.includes('1')) {
      await m.empezar('patio', antesDe('horno', ruta), ['fundicion', 'torre', 'bastion']);
    }
    await segunda(m);
  }
  if (!partes.includes('3')) return;
  if (partes === '3') await m.empezar('fundicion', antesDe('senal', ruta), ['torre', 'bastion']);
  await tercera(m);
});
