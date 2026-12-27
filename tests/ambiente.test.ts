import { expect, it } from 'vitest';
import { PANTALLAS } from '../src/datos/aventura';
import { ADEMANES, elegirAdeman, type Ademan } from '../src/graficos/ademanes';
import { AMBIENTES } from '../src/graficos/ambientes';

const arte = import.meta.glob<string>('../arte/*.js', { query: '?raw', import: 'default', eager: true });

const repetidos = (nombres: readonly string[]): string[] =>
  nombres.filter((nombre, i) => nombres.indexOf(nombre) !== i);

it('todas las pantallas tienen vida propia', () => {
  for (const pantalla of PANTALLAS) expect(AMBIENTES[pantalla]?.adornos?.length, pantalla).toBeGreaterThan(4);
});

it('ningún archivo de arte pisa un nombre de otro', () => {
  const nombres = Object.values(arte).flatMap((codigo) =>
    [...codigo.matchAll(/^(?:function|const|let) ([\w$]+)/gm)].map(([, nombre]) => nombre!),
  );
  expect(nombres.length).toBeGreaterThan(100);
  expect(repetidos(nombres)).toEqual([]);
});

it('ninguna pieza está declarada dos veces', () => {
  const piezas = [...arte['../arte/exportar.js']!.matchAll(/(?:^|[ {,])(\w+): \[\[/gm)].map(([, n]) => n!);
  expect(piezas.length).toBeGreaterThan(100);
  expect(repetidos(piezas)).toEqual([]);
});

it('el afinador no repite gesto, no usa el mazo si lleva otra cosa y acaba sentándose', () => {
  const azares = [0, 0.2, 0.4, 0.6, 0.8, 0.999];
  for (const quieto of [5000, 15000, 25000, 40000])
    for (const ultimo of Object.keys(ADEMANES) as Ademan[])
      for (const azar of azares) {
        expect(elegirAdeman(quieto, ultimo, true, azar)).not.toBe(ultimo);
        expect(elegirAdeman(quieto, ultimo, false, azar)).not.toBe('mazo');
        expect(ADEMANES).toHaveProperty(elegirAdeman(quieto, ultimo, false, azar));
      }
  expect(elegirAdeman(60000, null, true)).toBe('sentarse');
});
