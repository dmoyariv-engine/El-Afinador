import { expect, it } from 'vitest';
import { ladoTactil } from '../src/movil/tactil';

it.each([320 / 720, 390 / 720, 1, 2])('mide al menos 48 px CSS con escala %f', (escala) => {
  expect(ladoTactil(10, escala) * escala).toBeGreaterThanOrEqual(48);
});

it('no encoge una zona que ya es grande', () => {
  expect(ladoTactil(200, 0.5)).toBe(200);
});
