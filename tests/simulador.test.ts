import { describe, expect, it } from 'vitest';
import { ESTRATEGIAS, simular } from '../simulador/simulador';
import { CRIATURAS } from '../src/datos/criaturas';

describe.each(CRIATURAS)('1.000 partidas contra $id', ({ id, patron, herramientas }) => {
  const datos = Object.fromEntries(
    Object.entries(ESTRATEGIAS).map(([nombre, estrategia]) => [
      nombre,
      simular(patron, estrategia, 1000, 1, { herramientas }),
    ]),
  );
  console.log(id);
  console.table(datos);

  it.each(['azar', 'azarTotal'])('jugar al azar (%s) gana menos del 15 %%', (nombre) => {
    expect(datos[nombre]!.victorias).toBeLessThan(0.15);
  });

  it.each(['memoria', 'herramientas'])('jugar con cabeza (%s) gana más del 90 %%', (nombre) => {
    expect(datos[nombre]!.victorias).toBeGreaterThan(0.9);
  });
});
