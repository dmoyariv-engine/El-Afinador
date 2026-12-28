import { expect, it } from 'vitest';

const escenas = import.meta.glob<string>('../src/escenas/*.ts', {
  query: '?raw',
  import: 'default',
  eager: true,
});

it('ninguna zona táctil queda por debajo de la de caminar', () => {
  expect(Object.keys(escenas).length).toBeGreaterThan(0);
  for (const [ruta, codigo] of Object.entries(escenas)) {
    // La de caminar ocupa toda la pantalla: a lo que se ponga detrás no le llega ningún toque.
    expect(codigo, ruta).not.toMatch(/^ *\}\)\.setDepth\(-/m);
  }
});
