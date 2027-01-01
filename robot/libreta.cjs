// Abre la libreta en todas las pantallas y la vuelve a cerrar: node robot/libreta.cjs solo|juntos [1|2|3]
// Debajo queda la pantalla parada, que se sigue pintando: nada de lo suyo se puede soltar.
const { jugar } = require('./manos.cjs');
const { antesDe } = require('./pasos.cjs');

const ruta = process.argv[2] ?? 'solo';
const barrio = process.argv[3];
const LIBRETA = [1112, 58];
const PASAR = [1146, 622];
const CERRAR = [1222, 58];

void jugar(`libreta_${ruta}_${barrio ?? 'todo'}`, {}, async (m) => {
  const pantallas = await m.pagina.evaluate(async (barrio) => {
    const { BARRIOS } = await import('/El-Afinador/src/datos/aventura.ts');
    return BARRIOS.filter((_, i) => !barrio || i === barrio - 1).flatMap((b) => b.pantallas);
  }, barrio);
  for (const pantalla of pantallas) {
    await m.empezar(pantalla, antesDe('muro', ruta));
    await m.pulsar(...LIBRETA);
    await m.en('Libreta');
    await m.pagina.waitForTimeout(600);
    await m.foto(`${pantalla}_busca`);
    await m.pulsar(...PASAR);
    await m.pagina.waitForTimeout(600);
    await m.foto(`${pantalla}_decidido`);
    await m.pulsar(...CERRAR);
    await m.en(await m.pagina.evaluate((p) => window.ESCENA[p], pantalla));
    await m.foto(pantalla);
  }
});
