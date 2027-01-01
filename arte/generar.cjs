// Dibuja las piezas en un navegador y las guarda en src/graficos: las láminas grandes, sueltas en
// imagenes/; las demás, juntas en unas pocas hojas (imagenes/hoja_N.webp) para que el juego cargue antes.
// piezas.json guarda el origen de cada pieza; hojas.json, su sitio en las hojas; y grupos.json, qué hojas
// hacen falta en cada parte del juego. También dibuja los iconos con los que se instala.
// Necesita Playwright. Uso: node arte/generar.cjs
const { mkdirSync, rmSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const agrupar = require('./grupos.cjs');
const titere = require('./titere.cjs');

const GRAFICOS = join(__dirname, '../src/graficos');
const IMAGENES = join(GRAFICOS, 'imagenes');
const PUBLICO = join(__dirname, '../public');
const LADO = 2048;
/** Hueco entre piezas: sin él, al girar o escalar una asoma el borde de la de al lado. */
const MARGEN = 3;
/** Páginas que dibujan a la vez. */
const PAGINAS = 4;

const guardar = (nombre, url) =>
  writeFileSync(join(IMAGENES, `${nombre}.webp`), Buffer.from(url.split(',')[1], 'base64'));
const json = (nombre, datos) =>
  writeFileSync(
    join(GRAFICOS, nombre),
    `{\n${Object.entries(datos)
      .map(([clave, valor]) => `  ${JSON.stringify(clave)}: ${JSON.stringify(valor)}`)
      .join(',\n')}\n}\n`,
  );

/** Coloca rectángulos en hojas cuadradas: cada uno, en el hueco libre donde sobre menos por un lado. */
function repartir(piezas) {
  const hojas = [];
  const caben = (h, w, a) => h.w >= w && h.h >= a;
  const poner = (hoja, hueco, w, h) => {
    const { x, y } = hueco;
    const libres = [];
    for (const l of hoja.libres) {
      if (x >= l.x + l.w || x + w <= l.x || y >= l.y + l.h || y + h <= l.y) {
        libres.push(l);
        continue;
      }
      if (x > l.x) libres.push({ ...l, w: x - l.x });
      if (x + w < l.x + l.w) libres.push({ ...l, x: x + w, w: l.x + l.w - x - w });
      if (y > l.y) libres.push({ ...l, h: y - l.y });
      if (y + h < l.y + l.h) libres.push({ ...l, y: y + h, h: l.y + l.h - y - h });
    }
    // Sobran los huecos que están dentro de otro.
    hoja.libres = libres.filter(
      (a, i) =>
        !libres.some(
          (b, j) =>
            i !== j &&
            a.x >= b.x &&
            a.y >= b.y &&
            a.x + a.w <= b.x + b.w &&
            a.y + a.h <= b.y + b.h &&
            (j < i || a.w !== b.w || a.h !== b.h),
        ),
    );
    hoja.alto = Math.max(hoja.alto, y + h);
  };
  const sitios = {};
  const orden = [...piezas].sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h));
  for (const { nombre, w, h } of orden) {
    const [ancho, alto] = [w + MARGEN, h + MARGEN];
    if (!hojas.some(({ libres }) => libres.some((l) => caben(l, ancho, alto)))) {
      hojas.push({ libres: [{ x: 0, y: 0, w: LADO, h: LADO }], alto: 0 });
    }
    const n = hojas.findIndex(({ libres }) => libres.some((l) => caben(l, ancho, alto)));
    const hoja = hojas[n];
    const hueco = hoja.libres
      .filter((l) => caben(l, ancho, alto))
      .reduce((a, b) =>
        Math.min(b.w - ancho, b.h - alto) < Math.min(a.w - ancho, a.h - alto) ? b : a,
      );
    sitios[nombre] = [n, hueco.x, hueco.y, w, h];
    poner(hoja, hueco, ancho, alto);
  }
  return { sitios, altos: hojas.map(({ alto }) => Math.min(LADO, alto)) };
}

(async () => {
  const navegador = await chromium.launch();
  const abrir = async () => {
    const pagina = await (await navegador.newContext()).newPage();
    pagina.on('pageerror', (error) => {
      throw error;
    });
    await pagina.goto(pathToFileURL(join(__dirname, 'index.html')).href);
    await pagina.waitForFunction('window.listo');
    await pagina.addScriptTag({ content: titere });
    return pagina;
  };
  const paginas = await Promise.all(Array.from({ length: PAGINAS }, abrir));
  rmSync(IMAGENES, { recursive: true, force: true });
  mkdirSync(IMAGENES, { recursive: true });

  const todas = await paginas[0].evaluate('medidas()');
  // Cada grupo tiene sus propias hojas, numeradas seguidas.
  const sitios = {};
  const altos = [];
  const hojasDe = {};
  const sueltas = todas.filter(({ lamina }) => !lamina);
  const grupo = agrupar(sueltas.map(({ nombre }) => nombre));
  for (const cual of [...new Set(Object.values(grupo))].sort()) {
    const reparto = repartir(sueltas.filter(({ nombre }) => grupo[nombre] === cual));
    for (const [nombre, [n, ...resto]] of Object.entries(reparto.sitios)) {
      sitios[nombre] = [n + altos.length, ...resto];
    }
    hojasDe[cual] = reparto.altos.map((_, n) => n + altos.length);
    altos.push(...reparto.altos);
  }
  const tareas = [
    ...altos.map((alto, n) => async (pagina) => {
      const suyas = Object.entries(sitios).filter(([, [hoja]]) => hoja === n);
      const hoja = await pagina.evaluate((p) => dibujarHoja(p), { lado: LADO, alto, suyas });
      guardar(`hoja_${n}`, hoja);
    }),
    ...todas
      .filter(({ lamina }) => lamina)
      .map(({ nombre }) => async (pagina) => {
        guardar(nombre, await pagina.evaluate((n) => dibujarLamina(n), nombre));
      }),
  ];
  await Promise.all(
    paginas.map(async (pagina) => {
      while (tareas.length) await tareas.shift()(pagina);
    }),
  );
  json('piezas.json', Object.fromEntries(todas.map(({ nombre, origen }) => [nombre, origen])));
  json('hojas.json', sitios);
  json('grupos.json', hojasDe);
  for (const lado of [192, 512]) {
    const icono = await paginas[0].evaluate((l) => dibujarIcono(l), lado);
    writeFileSync(join(PUBLICO, `icono-${lado}.png`), Buffer.from(icono.split(',')[1], 'base64'));
  }
  await navegador.close();
})();
