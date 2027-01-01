// Dibuja las piezas: node piezas.cjs carpeta [nombre,nombre…]. Cada pieza en su lienzo; varias páginas a la vez.
const { chromium } = require('playwright');
const { join } = require('node:path');
const { mkdirSync, writeFileSync } = require('node:fs');
const [, , salida, solo] = process.argv;
const PAGINAS = Number(process.env.PAGINAS ?? 4);
(async () => {
  mkdirSync(salida, { recursive: true });
  const b = await chromium.launch();
  const abrir = async () => {
    const p = await b.newPage();
    p.on('pageerror', (e) => console.log('ERR', e.message));
    await p.setContent('<meta charset=utf-8>');
    for (const f of ['../../arte/kit.js', 'pincel.js', 'dibujo.js']) await p.addScriptTag({ path: join(__dirname, f) });
    return p;
  };
  const paginas = await Promise.all(Array.from({ length: PAGINAS }, abrir));
  const todo = await paginas[0].evaluate(() => Object.entries(CATALOGO).map(([n, [b]]) => [n, b]));
  const cola = solo ? todo.filter(([n]) => solo.split(',').includes(n)) : [...todo];
  const t0 = Date.now();
  await Promise.all(paginas.map(async (p) => {
    for (let q; (q = cola.shift()); ) {
      const url = await p.evaluate((n) => {
        const [b, f] = CATALOGO[n];
        const k = document.createElement('canvas');
        k.width = (b[2] - b[0]) * D; k.height = (b[3] - b[1]) * D;
        c = k.getContext('2d', { willReadFrequently: true });
        sem = [...n].reduce((a, x) => a * 31 + x.charCodeAt(0), 7) | 0;
        c.scale(D, D); c.translate(-b[0], -b[1]); f();
        return k.toDataURL('image/webp', 0.92);
      }, q[0]);
      writeFileSync(join(salida, `${q[0]}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    }
  }));
  writeFileSync(join(salida, 'cajas.json'), JSON.stringify(Object.fromEntries(todo)));
  console.log('piezas en', Date.now() - t0, 'ms');
  await b.close();
})();
