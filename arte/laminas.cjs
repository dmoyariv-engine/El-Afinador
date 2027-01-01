// Dibuja las láminas de diseño en docs/laminas. Uso: node arte/laminas.cjs [nombre]
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const titere = require('./titere.cjs');

const LAMINAS = { mapa: 'laminaMapa', reparto: 'laminaReparto' };

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (error) => {
    throw error;
  });
  await pagina.goto(pathToFileURL(join(__dirname, 'index.html')).href);
  await pagina.waitForFunction('window.listo');
  await pagina.addScriptTag({ content: titere });
  for (const [nombre, funcion] of Object.entries(LAMINAS)) {
    if (process.argv[2] && process.argv[2] !== nombre) continue;
    const url = await pagina.evaluate((f) => {
      const lienzo = document.createElement('canvas');
      lienzo.width = W * S;
      lienzo.height = H * S;
      c = lienzo.getContext('2d');
      c.scale(S, S);
      sem = 11;
      eval(f)();
      return lienzo.toDataURL('image/jpeg', 0.86);
    }, funcion);
    writeFileSync(join(__dirname, '../docs/laminas', `${nombre}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
  }
  await navegador.close();
})();
