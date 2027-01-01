// Monta la muestra en un solo HTML: node montar.cjs carpeta-de-piezas salida.html
// Antes, `node piezas.cjs carpeta-de-piezas` dibuja las piezas. Necesita Playwright.
const { chromium } = require('playwright');
const { join } = require('node:path');
const { readFileSync, writeFileSync } = require('node:fs');
const [, , carpeta, salida] = process.argv;
const aqui = (f) => join(__dirname, f);
const datos = (f, tipo) => `data:image/${tipo};base64,${readFileSync(f).toString('base64')}`;
(async () => {
  const cajas = JSON.parse(readFileSync(join(carpeta, 'cajas.json')));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.setContent('<meta charset=utf-8>');
  await p.addScriptTag({ path: aqui('titere.js') });
  const fotos = Object.fromEntries(Object.keys(cajas).map((n) => [n, datos(join(carpeta, `${n}.webp`), 'webp')]));
  const { hoja, url, ahora } = await p.evaluate(async ({ cajas, fotos }) => {
    const I = {};
    for (const n in fotos) { I[n] = new Image(); I[n].src = fotos[n]; await I[n].decode(); }
    // Una sola hoja, por filas de más alta a más baja.
    const ANCHO = 2000, hoja = {}; let x = 2, y = 2, fila = 0;
    for (const n of Object.keys(I).sort((a, b) => I[b].height - I[a].height)) {
      const { width: w, height: h } = I[n];
      if (x + w + 2 > ANCHO) { x = 2; y += fila + 4; fila = 0; }
      hoja[n] = [x, y, w, h, cajas[n][0], cajas[n][1]]; x += w + 4; fila = Math.max(fila, h);
    }
    const k = document.createElement('canvas'); k.width = ANCHO; k.height = y + fila + 2;
    const g = k.getContext('2d'); for (const n in I) g.drawImage(I[n], hoja[n][0], hoja[n][1]);
    // El retrato de la comparación.
    const t = new Titere(); for (let i = 0; i < 200; i++) t.paso(1 / 60);
    const r = document.createElement('canvas'); r.width = 118 * 4; r.height = 190 * 4; const q = r.getContext('2d'); q.imageSmoothingQuality = 'high';
    q.translate(58 * 4, 184 * 4); q.scale(4, 4);
    for (const [n, px, py, a, sx, sy, lejos] of t.piezas()) { const B = cajas[n]; q.save(); q.translate(px, py); q.rotate(a); q.scale(sx, sy); if (lejos) q.filter = 'brightness(.72)'; q.drawImage(I[n], B[0], B[1], B[2] - B[0], B[3] - B[1]); q.restore(); }
    return { hoja, url: k.toDataURL('image/webp', 0.9), ahora: r.toDataURL('image/webp', 0.9) };
  }, { cajas, fotos });
  // El de antes, con las piezas del juego.
  const v = await b.newPage();
  await v.goto('file://' + aqui('../../arte/index.html'));
  const antes = await v.evaluate(() => {
    const k = document.createElement('canvas'); k.width = 640; k.height = 760; c = k.getContext('2d'); c.translate(352, 736); c.scale(3.125, 3.125); // al mismo tamaño que se ven en el juego
    const en = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
    en(-62, 0, cajaHerramientas); en(-6, -26, pierna); en(10, -26, pierna); en(-10, -74, bufanda); cuerpoSolo(); en(0, -85, cabezaAfinador); en(13, -66, brazoMazo); en(-11, -66, manoCadera);
    return k.toDataURL('image/webp', 0.9);
  });
  await b.close();
  const codigo = ['titere.js', 'actor.js', 'mundo.js'].map((f) => readFileSync(aqui(f), 'utf8')).join('\n');
  const cambios = { ANTES: antes, AHORA: ahora, CODIGO: codigo, HOJA: JSON.stringify(hoja), ATLAS: url, FONDO: datos(aqui('../../src/graficos/imagenes/fondo_pasarela.webp'), 'webp') };
  writeFileSync(salida, readFileSync(aqui('plantilla.html'), 'utf8').replace(/%([A-Z]+)%/g, (todo, n) => cambios[n] ?? todo));
  console.log(salida, Math.round(readFileSync(salida).length / 1024), 'KB');
})();
