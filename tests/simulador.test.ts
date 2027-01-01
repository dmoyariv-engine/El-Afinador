import { describe, expect, it } from 'vitest';
import type { Resumen } from '../simulador/azar';
import {
  ESTRATEGIAS_DUELO,
  simularAcecho,
  simularEnjambre,
  simularPulmones,
  simularRebote,
  simularZancos,
  type EstrategiaDuelo,
} from '../simulador/duelos';
import { ESTRATEGIAS, simular } from '../simulador/simulador';
import type { IdCompanero } from '../src/datos/companeros';
import {
  BOSTEZO,
  GUARDIANA,
  PATRON_CARCOMA,
  POLILLAS,
  TROMPETON,
  ZANCUDA,
} from '../src/datos/criaturas';
import { HABILIDADES } from '../src/datos/habilidades';

/** Con las que piensan bastan menos partidas: juegan casi siempre igual. */
const PARTIDAS: Record<EstrategiaDuelo, number> = { azar: 1000, prudente: 100, pistas: 1 };
const DUELOS = Object.keys(ESTRATEGIAS_DUELO) as EstrategiaDuelo[];

const resultados: Record<string, Record<string, Resumen>> = {
  carcoma: Object.fromEntries(
    Object.entries(ESTRATEGIAS).map(([nombre, estrategia]) => [
      nombre,
      simular(PATRON_CARCOMA, estrategia),
    ]),
  ),
  zancuda: Object.fromEntries(
    DUELOS.map((nombre) => [nombre, simularZancos(ZANCUDA, nombre, PARTIDAS[nombre])]),
  ),
  guardiana: Object.fromEntries(
    DUELOS.map((nombre) => [nombre, simularAcecho(GUARDIANA, nombre, PARTIDAS[nombre])]),
  ),
  polillas: Object.fromEntries(
    DUELOS.map((nombre) => [nombre, simularEnjambre(POLILLAS, nombre, PARTIDAS[nombre])]),
  ),
  bostezo: Object.fromEntries(
    DUELOS.map((nombre) => [nombre, simularPulmones(BOSTEZO, nombre, PARTIDAS[nombre])]),
  ),
  trompeton: Object.fromEntries(
    DUELOS.map((nombre) => [nombre, simularRebote(TROMPETON, nombre, PARTIDAS[nombre])]),
  ),
};

describe.each(Object.entries(resultados))('partidas contra %s', (criatura, datos) => {
  console.log(criatura);
  console.table(datos);

  it.each(Object.keys(datos).filter((nombre) => nombre.startsWith('azar')))(
    'jugar al azar (%s) gana menos del 15 %%',
    (nombre) => {
      expect(datos[nombre]!.victorias).toBeLessThan(0.15);
    },
  );

  it.each(Object.keys(datos).filter((n) => ['memoria', 'prudente', 'pistas'].includes(n)))(
    'jugar con cabeza (%s) gana más del 90 %%',
    (nombre) => {
      expect(datos[nombre]!.victorias).toBeGreaterThan(0.9);
    },
  );
});

/** Todo lo que puede juntarse según lo decidido, y nada de ello. */
const COMPANIAS: readonly (readonly IdCompanero[])[] = [
  [],
  ['carcoma'],
  ['zancuda'],
  ['guardiana'],
  ['polillas'],
  ['carcoma', 'carcoma', 'zancuda', 'guardiana', 'guardiana', 'polillas'],
];
const AYUDAS = COMPANIAS.flatMap((companeros) =>
  [0, 2].map((templeExtra) => ({
    companeros,
    templeExtra,
    calma: templeExtra > 0,
    herramientas: ['diapason', 'diapason', 'fuelle'] as const,
  })),
);

it.each(AYUDAS)('las ayudas no regalan ningún combate: %j', (ayuda) => {
  const gana = (resumen: Resumen): number => resumen.victorias;
  expect(gana(simularZancos(ZANCUDA, 'azar', 500, ayuda))).toBeLessThan(0.15);
  const guardiana = { ...ayuda, habilidades: HABILIDADES.slice(0, 2) };
  expect(gana(simularAcecho(GUARDIANA, 'azar', 500, guardiana))).toBeLessThan(0.15);
  const polillas = { ...ayuda, habilidades: HABILIDADES.slice(0, 3) };
  expect(gana(simularEnjambre(POLILLAS, 'azar', 500, polillas))).toBeLessThan(0.15);
  const bostezo = { ...ayuda, habilidades: HABILIDADES.slice(0, 4) };
  expect(gana(simularPulmones(BOSTEZO, 'azar', 500, bostezo))).toBeLessThan(0.15);
  const trompeton = { ...ayuda, habilidades: HABILIDADES.slice(0, 5) };
  expect(gana(simularRebote(TROMPETON, 'azar', 500, trompeton))).toBeLessThan(0.15);
});
