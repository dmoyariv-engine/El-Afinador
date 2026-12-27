// Dibuja las piezas en un navegador y las guarda en src/graficos/imagenes con sus orígenes.
// Necesita Playwright. Uso: node arte/generar.cjs para todas, o node arte/generar.cjs fondo_calle caja
// para rehacer solo algunas.
const { mkdirSync, readFileSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const GRAFICOS = join(__dirname, '../src/graficos');
const IMAGENES = join(GRAFICOS, 'imagenes');
const ORIGENES = join(GRAFICOS, 'piezas.json');

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage();
  pagina.on('pageerror', (error) => {
    throw error;
  });
  await pagina.goto(pathToFileURL(join(__dirname, 'index.html')).href);
  await pagina.waitForFunction('window.listo');

  const todas = await pagina.evaluate('Object.keys(PIEZAS)');
  const pedidas = process.argv.slice(2);
  const viejas = pedidas.length ? JSON.parse(readFileSync(ORIGENES, 'utf8')) : {};
  if (!pedidas.length) rmSync(IMAGENES, { recursive: true, force: true });
  mkdirSync(IMAGENES, { recursive: true });
  const origenes = {};
  for (const nombre of todas) {
    if (pedidas.length && !pedidas.includes(nombre)) {
      if (viejas[nombre]) origenes[nombre] = viejas[nombre];
      continue;
    }
    const { url, origen } = await pagina.evaluate((n) => exportar(n), nombre);
    writeFileSync(join(IMAGENES, `${nombre}.webp`), Buffer.from(url.split(',')[1], 'base64'));
    origenes[nombre] = origen;
  }
  writeFileSync(ORIGENES, `${JSON.stringify(origenes, null, 2)}\n`);
  await navegador.close();
})();
