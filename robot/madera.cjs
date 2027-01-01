// Juega el primer barrio, entero o por partes: node robot/madera.cjs solo|juntos [1|2|3]
const { jugar } = require('./manos.cjs');
const { antesDe, ELIGE } = require('./pasos.cjs');

const ruta = process.argv[2] ?? 'solo';
const partes = process.argv[3] ?? '123';
const elige = ELIGE[ruta];
const ALTO_CAJON = [343, 403, 463];

const cajones = (m) => m.pagina.evaluate(() => window.S().decorado.cajones.map(({ x }) => x));

/** Desde el menú hasta que Carcoma decide, con la cinemática de inicio. */
async function primera(m) {
  await m.foto('menu');
  await m.pulsar(640, 404);
  await m.cine('origen', 'Llegada');
  await m.foto('llegada');
  await m.quieto();
  for (const cual of ['tela', 'fieltro', 'tubos']) await m.seguir(cual, { cada: 4 });
  await m.ir('calle');
  await m.seguir('corchos');
  await m.seguir('cesta', { cada: 4 });
  await m.en('Taller');
  await m.quieto();
  await m.foto('taller');
  for (const [i, x] of (await cajones(m)).entries()) {
    await m.tocar(x, ALTO_CAJON[i], false);
    await m.pagina.waitForTimeout(2500 / m.juego.prisa);
    if (await m.fuera()) break;
    await m.quieto().catch(() => {});
    if (await m.fuera()) break;
  }
  await m.dueloConPistas('CombateCarcoma', 'Taller');
  await m.decidir('carcoma', elige.carcoma, 'Taller');
  await m.quieto();
  await m.foto('taller_despues');
  for (const [i, x] of (await cajones(m)).entries()) await m.tocar(x, ALTO_CAJON[i]);
  if (!(await m.hecho('aceitera'))) throw new Error('no coge la aceitera');
  if (ruta === 'solo') await m.tocar(1010, 440);
}

/** Los dos caminos que salen del taller: los tejados y el sótano. */
async function segunda(m) {
  await m.ir('calle');
  await m.ir('tejados');
  await m.seguir('farola');
  await m.cine('marcha', 'Tejados');
  await m.quieto();
  await m.ir('desvan');
  await m.viajar('galeria');
  await m.util('diapason');
  for (const cual of ['valvulas', 'jaula']) await m.seguir(cual, { cada: 3 });
  await m.ir('sotano');
  if (ruta === 'solo') await m.util('ascua');
  await m.tocar(420, 380);
  await m.util('aceitera');
  const junta = await m.pagina.evaluate(() => {
    const s = window.S();
    return s.hueco(s.red.oxidado);
  });
  await m.tocar(junta.x, junta.y);
  const plan = await m.pagina.evaluate(async (salida) => {
    const C = await import('/El-Afinador/src/logica/canerias.ts');
    const s = window.S();
    return C.planCanerias(s.red, salida).map((i) => s.hueco(i));
  }, elige.vapor);
  for (const { x, y } of plan) await m.tocar(x, y);
  await m.tocar(1000, 655, false);
  await m.pagina.waitForTimeout(2200 / m.juego.prisa + 700);
  await m.foto('vapor_confirmar');
  await m.pulsar(680, 652);
  await m.cine(`vapor_${elige.vapor}`, 'Sotano');
  await m.quieto();
  if (elige.vapor === 'casas') await m.ir('galeria');
  await m.ir('desvan');
  await m.seguir('campanas', { cada: 2 });
  if (ruta === 'solo') await m.seguir('manivela');
}

/** Zancuda, la Guardiana y lo que se abre debajo. */
async function tercera(m) {
  await m.seguir('balanza', { cada: 2 });
  await m.dueloConPistas('CombateZancuda', 'Puente');
  await m.decidir('zancuda', elige.zancuda, 'Puente');
  await m.quieto();
  await m.foto('puente_despues');
  if (ruta === 'solo') {
    await m.util('manivela');
    await m.tocar(1208, 380, false);
    await m.en('Camara');
    await m.quieto();
  } else {
    await m.viajar('desvan');
    await m.ir('camara');
  }
  await m.tocar(740, 400, false);
  await m.dueloConPistas('CombateGuardiana', 'Camara');
  await m.decidir('nido', elige.nido, 'Camara');
  await m.cine('ojo', 'Camara');
  await m.quieto();
  await m.foto('camara_final');
  await m.ir('pozo');
}

void jugar(`madera_${ruta}_${partes}`, {}, async (m) => {
  if (partes.includes('1')) await primera(m);
  else if (partes.includes('2')) {
    await m.empezar('taller', antesDe('farola', ruta), ['tejados', 'desvan', 'galeria', 'sotano']);
  }
  if (partes.includes('2')) await segunda(m);
  if (!partes.includes('3')) return;
  if (partes === '3') await m.empezar('pasarela', antesDe('balanza', ruta), ['puente', 'camara']);
  else await m.viajar('pasarela');
  await tercera(m);
});
