// Comprueba los contactos y que nada se queda a medias: node comprobar.cjs
const vm = require('node:vm');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const codigo = ['titere.js', 'actor.js', 'mundo.js'].map((f) => readFileSync(join(__dirname, f), 'utf8').replace(/^if \(typeof module.*$/m, '')).join('\n');
const { Mundo, ESCALA, SUELO, PASARELA, PELDANO, ESCALERA } = vm.runInNewContext(`${codigo};({Mundo,ESCALA,SUELO,PASARELA,PELDANO,ESCALERA})`, { Math, Object });
const falla = (m) => { console.error('FALLA:', m); process.exitCode = 1; };
const DT = 1 / 60;

// 1. En la escalera, cada mano y cada pie está quieto sobre un travesaño salvo mientras cambia de uno a otro.
{
  const m = new Mundo(), a = m.actor; a.x = ESCALERA;
  a.hacer(a.trepar(true));
  let previo = null, quietos = 0, total = 0, peor = 0, alcance = 0, sueltos = 0, subiendo = 0;
  for (let i = 0; i < 900 && a.ocupado; i++) {
    m.paso(DT);
    const { t } = a;
    if (t.vista !== 'espalda' || a.y > SUELO - 30 || a.y < PASARELA + 30) { previo = null; continue; }
    const pos = ['m0y', 'm1y', 'p0y', 'p1y'].map((k) => a.y + t.P[k] * ESCALA);
    if (previo) {
      subiendo++;
      const parados = pos.map((p, k) => Math.abs(p - previo[k]) < 0.02);
      pos.forEach((p, k) => { total++; if (!parados[k]) return; quietos++; const n = (SUELO - p) / PELDANO - 0.6; peor = Math.max(peor, Math.abs(n - Math.round(n)) * PELDANO); });
      if (!parados[0] && !parados[1]) sueltos++;
    }
    // Y la mano dibujada llega de verdad adonde debe.
    const manos = t.piezas().filter((p) => p[0] === 'mano_dorso');
    manos.forEach((p, k) => (alcance = Math.max(alcance, Math.hypot(p[1] - t.P[`m${k}x`], p[2] - t.P[`m${k}y`]))));
    previo = pos;
  }
  console.log(`escalera: ${subiendo} fotogramas, apoyos quietos ${Math.round((100 * quietos) / total)} %, error máximo contra el travesaño ${peor.toFixed(2)} px, fotogramas sin ninguna mano agarrada ${sueltos}, mano dibujada a ${alcance.toFixed(2)} unidades de su sitio`);
  if (peor > 0.5 || sueltos || alcance > 1) falla('pierde el agarre');
}
// 2. El asa del maletín está siempre en el puño mientras lo lleva.
{
  const m = new Mundo(), a = m.actor; a.hacer(a.caminar(900)); let peor = 0;
  while (a.ocupado) { m.paso(DT); const L = a.t.piezas(), q = L.find((p) => p[0] === 'maletin'), n = L.filter((p) => p[0] === 'puno').at(-1); peor = Math.max(peor, Math.hypot(q[1] - n[1], q[2] - n[2])); }
  console.log(`maletín: distancia máxima entre asa y muñeca ${peor.toFixed(2)} unidades`);
  if (peor > 4) falla('el maletín se separa de la mano');
}
// 3. Diez minutos de toques al azar: sin números rotos y siempre vuelve a estar listo.
{
  let s = 11; const azar = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const m = new Mundo(), a = m.actor, que = ['caminar', 'escalera', 'fuelle', 'mazo', 'sentarse', 'todo'];
  for (let i = 0; i < 36000; i++) {
    if (azar() < 0.012) { if (azar() < 0.5) m.pedir(que[Math.floor(azar() * 6)]); else m.tocar(azar() * 1280, azar() * 720); }
    m.paso(DT);
    if (i % 7 === 0) for (const p of a.t.piezas()) if (p.slice(1, 6).some((v) => !Number.isFinite(v))) { falla(`número roto en ${p[0]}`); i = 1e9; break; }
    if (a.x < 0 || a.x > 1280) { falla(`fuera de la escena: ${a.x}`); break; }
  }
  a.parar = true; a.luego = null;
  let i = 0; while (a.ocupado && i++ < 1800) { a.parar = true; m.paso(DT); }
  const { t } = a;
  const bien = !a.ocupado && t.maletin === 'mano' && t.mazo === 'espalda' && !t.fuelle && !t.diapason && t.vista === 'lado' && [SUELO, PASARELA].includes(Math.round(a.y));
  console.log(`azar: 600 s simulados, ${bien ? 'termina en reposo con el maletín en la mano' : 'NO termina bien'}`);
  if (!bien) falla(JSON.stringify({ oc: a.ocupado, mal: t.maletin, mazo: t.mazo, fuelle: t.fuelle, vista: t.vista, y: a.y }));
}
