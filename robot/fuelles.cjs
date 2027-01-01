// Juega Los Fuelles, entero o por partes: node robot/fuelles.cjs solo|juntos [1|2|3]
const { jugar } = require('./manos.cjs');
const { antesDe, ELIGE } = require('./pasos.cjs');

const ruta = process.argv[2] ?? 'solo';
const partes = process.argv[3] ?? '123';
const elige = ELIGE[ruta];
/** Dónde espera cada pieza de cuero antes de ponerla en el patrón. */
const BANDEJA = [
  { x: 936, y: 190 },
  { x: 1130, y: 330 },
  { x: 936, y: 500 },
];

async function cortarCuero(m) {
  await m.tocar(792, 438, false);
  await m.pagina.waitForTimeout(1400 / m.juego.prisa + 200);
  await m.foto('mesa');
  const piezas = await m.pagina.evaluate(async () => {
    const C = await import('/El-Afinador/src/logica/cuero.ts');
    const [solucion] = C.soluciones(C.CORTE_INICIAL);
    return solucion.map(({ en, giro }, i) => ({
      en,
      giros: (giro - C.CORTE_INICIAL[i].giro + 4) % 4,
    }));
  });
  for (const [i, { en, giros }] of piezas.entries()) {
    for (let g = 0; g < giros; g++) {
      await m.pulsar(BANDEJA[i].x, BANDEJA[i].y);
      await m.pagina.waitForTimeout(330 / m.juego.prisa + 60);
    }
    await m.arrastrar(BANDEJA[i], { x: 96 + (en[0] + 0.5) * 84, y: 150 + (en[1] + 0.5) * 84 });
  }
  await m.quieto();
  if (!(await m.hecho('parche'))) throw new Error('no se corta el parche');
}

/** El pozo, la plaza y la curtiduría. */
async function primera(m) {
  await m.ir('pozo');
  await m.seguir('cuerda', { cada: 3 });
  await m.cine('descenso', 'Plaza');
  await m.quieto();
  await m.foto('plaza');
  await m.ir('curtiduria');
  for (const cual of ['cortina', 'farol']) await m.seguir(cual);
  await m.ir('plaza');
  for (const cual of ['carros', 'tapon']) await m.seguir(cual, { cada: 4 });
  await m.ir('entonadores');
  await m.seguir('patron');
  await m.ir('plaza');
  await m.ir('curtiduria');
  await cortarCuero(m);
  await m.seguir('retal');
}

/** La mina y las Polillas. */
async function segunda(m) {
  await m.util('farol');
  await m.tocar(420, 380);
  await m.ir('mina');
  await m.seguir('rueda', { cada: 4 });
  await m.seguir('galerias', { cada: 4 });
  await m.tocar(1070, 160, false);
  await m.duelo('CombatePolillas', 'Mina');
  await m.decidir('polillas', elige.polillas, 'Mina');
  await m.quieto();
  await m.foto('mina_despues');
}

/** Los entonadores, las columnas y Bostezo. */
async function tercera(m) {
  await m.ir('plaza');
  await m.ir('entonadores');
  await m.util('parche');
  await m.tocar(312, 436);
  await m.util('rueda');
  await m.tocar(352, 300);
  for (let i = 0; i < 14 && !(await m.hecho('ritmo')); i++) {
    const punto = await m.pagina.evaluate(() => {
      const toca = window.S().siguiente();
      return toca && { x: toca.x, y: toca.y };
    });
    if (punto) await m.tocar(punto.x, punto.y, false);
    else await m.pagina.waitForTimeout(900);
    await m.pagina.waitForTimeout(400);
    await m.quieto();
  }
  if (!(await m.hecho('ritmo'))) throw new Error('no se ponen de acuerdo');
  await m.foto('ritmo');
  await m.ir('columnas');
  await m.util('tapon');
  await m.tocar(930, 400);
  await m.seguir('nivel', { cada: 4 });
  await m.ir('garganta');
  await m.seguir('boca', { cada: 3 });
  await m.tocar(640, 452, false);
  await m.duelo('CombateBostezo', 'Cine');
  await m.cine('siesta', 'Garganta');
  await m.decidir('bostezo', elige.bostezo, 'Garganta');
  await m.quieto();
  await m.foto('garganta_despues');
  await m.viajar('plaza');
  await m.seguir('aliento');
  await m.cine('suelo', 'Plaza');
  await m.quieto();
  await m.foto('plaza_final');
}

void jugar(`fuelles_${ruta}_${partes}`, {}, async (m) => {
  const nuevas = ['pozo', 'plaza', 'curtiduria', 'entonadores', 'mina', 'columnas', 'garganta'];
  if (partes.includes('1')) {
    await m.empezar('camara', antesDe('cuerda', ruta), nuevas);
    await primera(m);
  }
  if (partes.includes('2')) {
    if (partes.includes('1')) await m.viajar('sotano');
    else
      await m.empezar('sotano', antesDe('llama', ruta), [
        'entonadores',
        'mina',
        'columnas',
        'garganta',
      ]);
    await segunda(m);
  }
  if (!partes.includes('3')) return;
  if (partes === '3') {
    const hechos = antesDe('fuga', ruta).filter(
      (paso) => !['fuelles', 'eje', 'ritmo'].includes(paso),
    );
    await m.empezar('mina', hechos, ['columnas', 'garganta']);
  }
  await tercera(m);
});
