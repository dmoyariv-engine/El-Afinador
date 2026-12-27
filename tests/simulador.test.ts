import { describe, expect, it } from 'vitest';
import type { Resumen } from '../simulador/azar';
import {
  ESTRATEGIAS_DUELO,
  simularAcecho,
  simularEnjambre,
  simularPulmones,
  simularZancos,
  type EstrategiaDuelo,
} from '../simulador/duelos';
import { ESTRATEGIAS, simular } from '../simulador/simulador';
import {
  BOSTEZO,
  GUARDIANA,
  PATRON_CARCOMA,
  POLILLAS,
  ZANCUDA,
} from '../src/datos/criaturas';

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

/** Todas las ayudas que pueden juntarse según lo decidido. */
const si = [false, true];
const AYUDAS = si.flatMap((golpeParado) =>
  si.flatMap((calma) => [0, 1, 2].map((templeExtra) => ({ golpeParado, calma, templeExtra }))),
);

it.each(AYUDAS)('las ayudas no regalan ningún combate: %j', (ayuda) => {
  expect(simularZancos(ZANCUDA, 'azar', 500, ayuda).victorias).toBeLessThan(0.15);
  expect(simularAcecho(GUARDIANA, 'azar', 500, ayuda).victorias).toBeLessThan(0.15);
  expect(simularEnjambre(POLILLAS, 'azar', 500, ayuda).victorias).toBeLessThan(0.15);
  expect(simularPulmones(BOSTEZO, 'azar', 500, ayuda).victorias).toBeLessThan(0.15);
});
