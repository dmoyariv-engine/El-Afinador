// Abre el juego en desarrollo con la pantalla y los dedos de un móvil, y permite acelerarlo.
const { chromium } = require('playwright');
const fs = require('node:fs');

const PUERTO = process.env.PUERTO ?? 5199;
const FOTOS = process.env.FOTOS ?? 'dist/robot';
const ARGUMENTOS = [
  '--use-gl=angle',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--ignore-gpu-blocklist',
];

/** Sustituye los relojes de la página para que el tiempo corra más deprisa. */
function acelerar(prisa) {
  const ahora = Date.now.bind(Date);
  const marca = performance.now.bind(performance);
  const cuadro = window.requestAnimationFrame.bind(window);
  const [fecha, inicio] = [ahora(), marca()];
  Date.now = () => fecha + (ahora() - fecha) * prisa;
  performance.now = () => inicio + (marca() - inicio) * prisa;
  window.requestAnimationFrame = (f) => cuadro(() => f(performance.now()));
}

/** Deja de pintar salvo cuando se va a hacer una foto: sin tarjeta gráfica, pintar es lo que más cuesta. */
function cegar() {
  const { renderer } = window.juego;
  for (const paso of ['preRender', 'render', 'postRender']) {
    const pintar = renderer[paso].bind(renderer);
    renderer[paso] = (...datos) => {
      if (window.viendo) return pintar(...datos);
      if (paso !== 'render') return;
      // Phaser decide qué objetos se pueden tocar según lo que ha pintado la cámara.
      const [, objetos, camara] = datos;
      const apuntar = (lista) => {
        for (const objeto of lista) {
          if (!objeto.visible) continue;
          camara.addToRenderList(objeto);
          if (objeto.list) apuntar(objeto.list);
        }
      };
      apuntar(objetos);
    };
  }
}

exports.abrir = async ({ ancho = 844, alto = 390, prisa = 6 } = {}) => {
  const navegador = await chromium.launch({ args: ARGUMENTOS });
  const contexto = await navegador.newContext({
    viewport: { width: ancho, height: alto },
    hasTouch: true,
    isMobile: true,
  });
  const pagina = await contexto.newPage();
  const errores = [];
  const apuntar = (texto) => {
    errores.push(texto);
    console.log('  ERROR', texto.split('\n').slice(0, 5).join(' | '));
  };
  pagina.on('pageerror', (error) => apuntar(error.stack ?? error.message));
  pagina.on('console', (mensaje) => {
    if (mensaje.type() === 'error') apuntar(mensaje.text());
  });
  await pagina.addInitScript(acelerar, prisa);
  await pagina.goto(`http://localhost:${PUERTO}/El-Afinador/`);
  await pagina.waitForFunction(() => window.juego?.scene?.isActive('Inicio'), null, {
    timeout: 90000,
  });
  await pagina.evaluate(cegar);
  fs.mkdirSync(FOTOS, { recursive: true });
  return {
    pagina,
    prisa,
    errores,
    cerrar: () => navegador.close(),
    foto: async (nombre) => {
      await pagina.evaluate(
        () =>
          new Promise((seguir) => {
            window.viendo = true;
            let cuadros = 0;
            const mirar = () => (++cuadros > 2 ? seguir() : setTimeout(mirar, 60));
            mirar();
          }),
      );
      await pagina.screenshot({ path: `${FOTOS}/${nombre}.jpg`, type: 'jpeg', quality: 80 });
      await pagina.evaluate(() => (window.viendo = false));
    },
  };
};
