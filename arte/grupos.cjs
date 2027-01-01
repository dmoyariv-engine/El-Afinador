// Reparte las piezas en grupos, para que en el móvil solo estén en memoria las que pueden hacer falta: las
// comunes siempre, y las de cada barrio, del menú, del mapa o de las decisiones, cuando toca. El grupo sale
// solo, de mirar en qué archivos del juego se nombra cada pieza. Las que nadie sabe de quién son, o son de
// varios, van con las comunes.
const { readdirSync, readFileSync } = require('node:fs');
const { basename, join } = require('node:path');

const FUENTE = join(__dirname, '../src');

/** Archivos que solo usa un grupo. Las pantallas y los combates de un barrio, y sus cinemáticas. */
const GRUPOS = {
  barrio1: [
    ...['Llegada', 'Calle', 'Taller', 'Galeria', 'Sotano', 'Tejados', 'Desvan', 'Pasarela', 'Puente'],
    ...['Camara', 'CombateCarcoma', 'CombateZancuda', 'CombateGuardiana'],
    ...['taller', 'puente', 'camara', 'ZancudaAlta', 'Pistas'],
    ...['origen', 'despertar', 'marcha', 'ojo', 'decisionesMadera'],
  ],
  barrio2: [
    ...['Pozo', 'Plaza', 'Curtiduria', 'Entonadores', 'Mina', 'Columnas', 'Garganta'],
    ...['CombatePolillas', 'CombateBostezo', 'mesa', 'descenso', 'siesta', 'suelo'],
    'decisionesFuelles',
  ],
  barrio3: [
    ...['Muralla', 'Patio', 'Banda', 'Palomar', 'Fundicion', 'Torre', 'Bastion'],
    ...['CombateTrompeton', 'corneta', 'nido', 'crisol', 'fuera', 'heraldo', 'toque'],
    ...['Soldado', 'decisionesTrompeteria'],
  ],
  menu: ['Inicio', 'Pausa'],
  mapa: ['Mapa'],
  decisiones: ['Eleccion', 'Libreta'],
};
/** Declara lo de todas las pantallas, cada una con su nombre delante. */
const AMBIENTES = 'ambientes';

const grupoDe = Object.fromEntries(
  Object.entries(GRUPOS).flatMap(([grupo, archivos]) => archivos.map((a) => [a, grupo])),
);
const enMayuscula = (s) => s[0].toUpperCase() + s.slice(1);

function* archivos(carpeta) {
  for (const cosa of readdirSync(carpeta, { withFileTypes: true })) {
    const ruta = join(carpeta, cosa.name);
    if (cosa.isDirectory()) yield* archivos(ruta);
    else if (cosa.name.endsWith('.ts')) yield ruta;
  }
}

/** [quién, texto] de cada trozo de código que puede nombrar piezas. */
function* trozos() {
  for (const carpeta of ['escenas', 'graficos']) {
    for (const ruta of archivos(join(FUENTE, carpeta))) {
      const nombre = basename(ruta, '.ts');
      const texto = readFileSync(ruta, 'utf8');
      if (nombre !== AMBIENTES) {
        yield [nombre, texto];
        continue;
      }
      const partes = texto.split(/^ {2}(\w+): \{$/m);
      yield [nombre, partes[0]];
      for (let i = 1; i < partes.length; i += 2) yield [enMayuscula(partes[i]), partes[i + 1]];
    }
  }
}

/** Lo que se lleva en la caja sale en cualquier pantalla. */
const datos = ['objetos', 'herramientas'].map((n) =>
  readFileSync(join(FUENTE, `datos/${n}.ts`), 'utf8'),
);

module.exports = (piezas) => {
  const uso = Object.fromEntries(piezas.map((nombre) => [nombre, new Set()]));
  // Un prefijo de una sola letra no es de una pieza: son los canales del títere.
  // Y lo que se cuenta con `contar` son cinemáticas, aunque se llamen casi igual que una pieza.
  const anotar = (grupo, completo) => {
    const texto = completo.replace(/contar\(\[?`\w+\$\{/g, '');
    const nombres = new Set([...texto.matchAll(/'([a-z_0-9]+)'/g)].map(([, n]) => n));
    const empiezan = [...texto.matchAll(/`([a-z_0-9]{2,})\$\{/g)].map(([, n]) => n);
    for (const pieza of piezas) {
      if (nombres.has(pieza) || empiezan.some((n) => pieza.startsWith(n))) uso[pieza].add(grupo);
    }
  };
  for (const [quien, texto] of trozos()) anotar(grupoDe[quien] ?? 'comun', texto);
  for (const texto of datos) anotar('comun', texto);
  return Object.fromEntries(
    Object.entries(uso).map(([pieza, grupos]) => [pieza, grupos.size === 1 ? [...grupos][0] : 'comun']),
  );
};
