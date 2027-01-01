import { describe, expect, it } from 'vitest';
import { PANTALLAS } from '../src/datos/aventura';
import { ENTORNOS } from '../src/audio/entornos';
import { frecuencia, leer } from '../src/audio/Musico';
import { BARRIO, HIMNO, NANA, VOZ_DE, type Pieza } from '../src/audio/partituras';

const PIEZAS: readonly (readonly [string, Pieza])[] = [
  ...Object.entries(VOZ_DE),
  ...BARRIO.map((pieza, i) => [`barrio ${i + 1}`, pieza] as const),
  ['himno', HIMNO],
  ['nana', NANA],
];

describe('partituras', () => {
  it('lee los nombres de las notas', () => {
    expect(frecuencia('A4')).toBeCloseTo(440);
    expect(frecuencia('C4')).toBeCloseTo(261.63, 1);
    expect(leer('C4 -:2 A#4:3')).toMatchObject({
      golpes: 6,
      notas: [{ en: 0 }, { en: 3, dura: 3 }],
    });
  });

  it.each(PIEZAS)('%s: ninguna voz se sale de la vuelta', (_, pieza) => {
    const golpes = pieza.voces.map(({ notas }) => leer(notas).golpes);
    // Cada vuelta dura lo mismo que la melodía o un compás más: si no, las voces se descolocan.
    expect(Math.max(...golpes) - golpes[0]!).toBeLessThanOrEqual(4);
  });

  it('la melodía rota se oye desde el principio y lo demás entra después', () => {
    for (const pieza of [...BARRIO, ...Object.values(VOZ_DE)]) {
      expect(pieza.voces.filter(({ rota }) => rota)).toHaveLength(1);
      expect(pieza.voces.find(({ rota }) => rota)?.entra).toBeUndefined();
    }
  });
});

it('cada pantalla tiene su ambiente', () => {
  for (const pantalla of PANTALLAS) expect(ENTORNOS[pantalla].soplos.length).toBeGreaterThan(0);
});
