// Pierde cada combate y vuelve a entrar en él tocando a la criatura: node robot/combates.cjs solo|juntos [cuál]
// Así se comprueba también que se puede retomar tras cerrar el juego con el combate pendiente.
const { jugar } = require('./manos.cjs');
const { hastaLaTrompeteria } = require('./pasos.cjs');

const ruta = process.argv[2] ?? 'solo';
const TERCERO = ['rafagas', 'robo', 'corneta', 'desfile', 'senal', 'muro', 'trompeton'];
/** Dónde espera cada criatura. */
const COMBATES = [
  { criatura: 'carcoma', pantalla: 'taller' },
  { criatura: 'zancuda', pantalla: 'puente' },
  { criatura: 'guardiana', pantalla: 'camara' },
  { criatura: 'polillas', pantalla: 'mina' },
  { criatura: 'bostezo', pantalla: 'garganta' },
  { criatura: 'trompeton', pantalla: 'bastion' },
];

const elegidos = COMBATES.filter(
  ({ criatura }) => !process.argv[3] || criatura === process.argv[3],
);

jugar(`combates_${ruta}`, {}, async (m) => {
  const todos = [...hastaLaTrompeteria(ruta), ...TERCERO];
  for (const { criatura, pantalla } of elegidos) {
    const escena = `Combate${criatura[0].toUpperCase()}${criatura.slice(1)}`;
    await m.empezar(pantalla, todos.slice(0, todos.indexOf(criatura)));
    for (const vez of ['al volver a abrir el juego', 'tras perder']) {
      await m.foto(`${criatura}_antes`);
      const punto = await m.pagina.evaluate((quien) => {
        const s = window.S();
        const suya = s[quien] ?? s.heraldo;
        const { x, y } = s.siguiente() ?? { x: suya.x, y: suya.y - 110 };
        return { x, y };
      }, criatura);
      await m.tocar(punto.x, punto.y, false);
      await m.entrar(escena);
      await m.libre();
      m.decir(`${criatura}: entra ${vez}`);
      await m.pagina.evaluate(() => void window.S().perdido());
      await m.en(await m.pagina.evaluate((p) => window.ESCENA[p], pantalla));
      await m.quieto();
    }
  }
});
