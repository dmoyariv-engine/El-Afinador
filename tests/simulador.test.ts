import { describe, expect, it } from 'vitest';
import { ESTRATEGIAS, simular, type Resumen } from '../simulador/simulador';
import { CARCOMA, CRIATURAS, type DatosCriatura } from '../src/datos/criaturas';
import type { Preparacion } from '../src/logica/combate';

const jugar = (
  { patron, herramientas, invierteEn }: DatosCriatura,
  ayuda: Preparacion = {},
): Record<string, Resumen> =>
  Object.fromEntries(
    Object.entries(ESTRATEGIAS).map(([nombre, estrategia]) => [
      nombre,
      simular(patron, estrategia, 1000, 1, { herramientas, invierteEn, ...ayuda }),
    ]),
  );

describe.each(CRIATURAS)('1.000 partidas contra $id', (criatura) => {
  const datos = jugar(criatura);
  console.log(criatura.id);
  console.table(datos);

  it.each(['azar', 'azarTotal'])('jugar al azar (%s) gana menos del 15 %%', (nombre) => {
    expect(datos[nombre]!.victorias).toBeLessThan(0.15);
  });

  it.each(['memoria', 'herramientas'])('jugar con cabeza (%s) gana más del 90 %%', (nombre) => {
    expect(datos[nombre]!.victorias).toBeGreaterThan(0.9);
  });
});

/** Todas las ayudas que pueden juntarse según lo decidido. */
const si = [false, true];
const AYUDAS: readonly Preparacion[] = si.flatMap((primerGestoVisto) =>
  si.flatMap((golpeParado) =>
    si.flatMap((calma) => [
      { primerGestoVisto, golpeParado, calma, cadenaInicial: 1 },
      { primerGestoVisto, golpeParado, calma, escuchasExtra: 2 },
    ]),
  ),
);

describe.each(CRIATURAS.filter((c) => c !== CARCOMA))('con ayudas contra $id', (criatura) => {
  it.each(AYUDAS)('ni regalan el combate ni lo estropean: %j', (ayuda) => {
    const datos = jugar(criatura, ayuda);
    expect(datos['azar']!.victorias).toBeLessThan(0.15);
    expect(datos['azarTotal']!.victorias).toBeLessThan(0.15);
    expect(datos['memoria']!.victorias).toBeGreaterThan(0.9);
    expect(datos['herramientas']!.victorias).toBeGreaterThan(0.9);
  });
});
