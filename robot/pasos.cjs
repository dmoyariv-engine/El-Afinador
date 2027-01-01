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
  'vapor:organo',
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
const ELIGE = {
  solo: {
    carcoma: 'seQueda',
    zancuda: 'seQueda',
    nido: 'campana',
    polillas: 'seQueda',
    bostezo: 'pulmon',
  },
  juntos: {
    carcoma: 'acompana',
    zancuda: 'acompana',
    nido: 'viaje',
    polillas: 'acompana',
    bostezo: 'libre',
  },
};
/** Solo hacen falta si Carcoma o Zancuda se quedan. */
const DE_CASA = ['ascua', 'manivela', 'puerta'];

const preparar = (pasos, ruta) =>
  pasos
    .filter((paso) => ruta === 'solo' || !DE_CASA.includes(paso))
    .map((paso) => paso.replace(/^(\w+):\?$/, (_, cual) => `${cual}:${ELIGE[ruta][cual]}`));

exports.hastaLosFuelles = (ruta) => preparar(COMUN_I, ruta);
exports.hastaLaTrompeteria = (ruta) => preparar([...COMUN_I, ...COMUN_II], ruta);
