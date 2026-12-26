// Dibuja la muestra en un navegador y la guarda como PNG. Necesita Playwright.
// Uso: node arte/muestra/generar.cjs salida.png
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  await pagina.goto(pathToFileURL(join(__dirname, 'index.html')).href);
  await pagina.waitForFunction('window.listo');
  const url = await pagina.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
  writeFileSync(process.argv[2] ?? 'muestra.png', Buffer.from(url.split(',')[1], 'base64'));
  await navegador.close();
})();
