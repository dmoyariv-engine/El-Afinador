// El títere del juego, sin tipos, para que los dibujos de arte/ puedan poner al afinador en cualquier postura.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { stripTypeScriptTypes } = require('node:module');

const codigo = stripTypeScriptTypes(
  readFileSync(join(__dirname, '../src/graficos/titere.ts'), 'utf8'),
)
  .replace(/^export type .*$/gm, '')
  .replace(/^export /gm, '');

// Dentro de una función: los archivos de arte/ comparten nombres.
module.exports = `window.Titere = (() => {\n${codigo}\nreturn Titere;\n})();`;
