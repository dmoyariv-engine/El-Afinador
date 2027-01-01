// Lo que ha hecho cada quien antes de llegar a un barrio. `solo` deja a todos en su casa; `juntos` los lleva a todos.
const COMUN_I = [
  'tela',
  'fieltro',
  'tubos',
  'corchos',
  'cesta',
  'cajon',
  'carcoma',
  'carcoma:?',
  'aceitera',
  'ascua',
  'farola',
  'galeria',
  'valvulas',
  'jaula',
  'caldera',
  'junta',
  'presion',
  'vapor:?',
  'campanas',
  'manivela',
  'balanza',
  'zancuda',
  'zancuda:?',
  'puerta',
  'guardiana',
  'nido:?',
  'registro',
];
const COMUN_II = [
  'cuerda',
  'carros',
  'tapon',
  'cortina',
  'farol',
  'llama',
  'patron',
  'parche',
  'retal',
  'remiendo',
  'fuelles',
  'rueda',
  'eje',
  'ritmo',
  'galerias',
  'polillas',
  'polillas:?',
  'fuga',
  'nivel',
  'boca',
  'bostezo',
  'bostezo:?',
  'aliento',
];
const COMUN_III = [
  'rafagas',
  'robo',
  'corneta',
  'pio',
  'desfile',
  'horno',
  'metal:?',
  'molde',
  'colada',
  'lengueta',
  'plomada',
  'senal',
  'tulipa',
  'muro',
  'trompeton',
];
const ELIGE = {
  solo: {
    carcoma: 'seQueda',
    zancuda: 'seQueda',
    nido: 'campana',
    vapor: 'organo',
    polillas: 'seQueda',
    bostezo: 'pulmon',
    metal: 'canones',
    trompeton: 'acompana',
  },
  juntos: {
    carcoma: 'acompana',
    zancuda: 'acompana',
    nido: 'viaje',
    vapor: 'casas',
    polillas: 'acompana',
    bostezo: 'libre',
    metal: 'campana',
    trompeton: 'seQueda',
  },
};
/** Solo hacen falta si Carcoma o Zancuda se quedan. */
const DE_CASA = ['ascua', 'manivela', 'puerta'];

const preparar = (pasos, ruta) =>
  pasos
    .filter((paso) => ruta === 'solo' || !DE_CASA.includes(paso))
    .map((paso) => paso.replace(/^(\w+):\?$/, (_, cual) => `${cual}:${ELIGE[ruta][cual]}`));

exports.ELIGE = ELIGE;
/** Los pasos del principio hasta uno, sin contarlo. */
exports.antesDe = (cual, ruta) => {
  const pasos = preparar([...COMUN_I, ...COMUN_II, ...COMUN_III], ruta);
  return pasos.slice(0, pasos.indexOf(cual));
};
