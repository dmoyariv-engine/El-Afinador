import { describe, expect, it } from 'vitest';
import { ESTRATEGIAS, simular } from '../simulador/simulador';
import { CRIATURAS } from '../src/datos/criaturas';

describe.each(CRIATURAS)('1.000 partidas contra $id', ({ id, patron }) => {
  const datos = Object.fromEntries(
    Object.entries(ESTRATEGIAS).map(([nombre, estrategia]) => [nombre, simular(patron, estrategia)]),
  );
  console.log(id);
  console.table(datos);

  it('responder al azar gana menos del 15 %', () => {
    expect(datos['azar']!.victorias).toBeLessThan(0.15);
  });

  it('escuchar, memorizar y responder gana más del 90 %', () => {
    expect(datos['memoria']!.victorias).toBeGreaterThan(0.9);
  });
});
