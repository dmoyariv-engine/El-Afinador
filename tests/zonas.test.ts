import { expect, it } from 'vitest';
import { PASOS, type Pantalla } from '../src/datos/aventura';
import { ESCENA } from '../src/escenas/nombres';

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

it('cada paso del mapa dice en su pantalla por dónde se va: la mano lo señala', () => {
  const lleva = (de: Pantalla, a: Pantalla): boolean => {
    const codigo = escenas[`../src/escenas/${ESCENA[de]}.ts`]!;
    return new RegExp(`(\\ba: .*|this\\.arco\\('\\w+', |SALA\\.${a}, .*)'${a}'`).test(codigo);
  };
  const faltan = PASOS.flatMap(([a, , b]) => [
    ...(lleva(a, b) ? [] : [`${a} → ${b}`]),
    ...(lleva(b, a) ? [] : [`${b} → ${a}`]),
  ]);
  expect(faltan).toEqual([]);
});
