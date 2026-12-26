// Dibuja las piezas en un navegador y las guarda en src/graficos/imagenes con sus orígenes.
// Necesita Playwright. Uso: node arte/generar.cjs
const { mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const GRAFICOS = join(__dirname, '../src/graficos');
const IMAGENES = join(GRAFICOS, 'imagenes');

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (error) => {
    throw error;
  });
  await pagina.goto(pathToFileURL(join(__dirname, 'index.html')).href);
  await pagina.waitForFunction('window.listo');

  rmSync(IMAGENES, { recursive: true, force: true });
  mkdirSync(IMAGENES, { recursive: true });
  const origenes = {};
  for (const nombre of await pagina.evaluate('Object.keys(PIEZAS)')) {
    const { url, origen } = await pagina.evaluate((n) => exportar(n), nombre);
    writeFileSync(join(IMAGENES, `${nombre}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    origenes[nombre] = origen;
  }
  writeFileSync(join(GRAFICOS, 'piezas.json'), `${JSON.stringify(origenes, null, 2)}\n`);
  await navegador.close();
})();
