import { expect, it } from 'vitest';

const modulos = import.meta.glob<string>(['../src/logica/**/*.ts', '../src/datos/**/*.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

it('la lógica y los datos solo importan de logica/ y datos/', () => {
  expect(Object.keys(modulos).length).toBeGreaterThan(0);
  for (const [ruta, codigo] of Object.entries(modulos)) {
    const importados = [...codigo.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)];
    for (const [, origen] of importados) {
      expect(origen, ruta).toMatch(/^(\.\/|(\.\.\/)+(logica|datos)\/)/);
    }
  }
});
