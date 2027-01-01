import { describe, expect, it } from 'vitest';
import {
  afinada,
  LENGUETA_INICIAL,
  LIMITE,
  planLengueta,
  rascar,
  ZONAS,
  type EstadoLengueta,
} from '../src/logica/lengueta';
import { destapada, moverTuba, planTuba, TUBA_INICIAL, type AccionTuba } from '../src/logica/tuba';
import { alcanzables } from './util/alcanzables';

describe('la tuba atascada', () => {
  const acciones: readonly AccionTuba[] = [
    { tipo: 'soplar' },
    ...[0, 1, 2].map((cual) => ({ tipo: 'piston', cual }) as const),
  ];

  it('hay que mover pistones y soplar varias veces', () => {
    const plan = planTuba(TUBA_INICIAL)!;
    expect(plan.filter(({ tipo }) => tipo === 'soplar')).toHaveLength(3);
    expect(plan.filter(({ tipo }) => tipo === 'piston').length).toBeGreaterThanOrEqual(3);
    const final = plan.reduce((e, accion) => moverTuba(e, accion).estado, TUBA_INICIAL);
    expect(destapada(final)).toBe(true);
  });

  it('desde cualquier posición se puede destapar', () => {
    const todos = alcanzables(TUBA_INICIAL, (e) =>
      acciones.map((accion) => moverTuba(e, accion).estado),
    );
    expect(todos.length).toBeGreaterThan(20);
    for (const estado of todos) expect(planTuba(estado)).not.toBeNull();
  });

  it('el atasco no pasa si hay otro pistón apretado: el aire se va por él', () => {
    const { fugas, avanza } = moverTuba(
      { pistones: [true, true, false], atasco: 0 },
      { tipo: 'soplar' },
    );
    expect(fugas).toEqual([1]);
    expect(avanza).toBe(false);
  });

  it('un pistón arrastra a los de al lado', () => {
    const { estado } = moverTuba(TUBA_INICIAL, { tipo: 'piston', cual: 0 });
    expect(estado.pistones).toEqual([true, true, false]);
  });
});

describe('afinar la lengüeta', () => {
  it('no basta con rascar siempre en el mismo sitio', () => {
    for (const zona of ZONAS) {
      let estado = LENGUETA_INICIAL;
      for (let i = 0; i < LENGUETA_INICIAL.grosor; i++) {
        const paso = rascar(estado, zona);
        // El sitio de en medio, solo, llegaría justo al gastarla del todo.
        if (paso.gastada) break;
        estado = paso.estado;
      }
      if (zona !== 'medio') expect(afinada(estado)).toBe(false);
    }
    expect(planLengueta(LENGUETA_INICIAL)!.length).toBeGreaterThanOrEqual(2);
  });

  it('desde cualquier punto se puede afinar, aunque haya que volver a empezar', () => {
    const todos: readonly EstadoLengueta[] = alcanzables(LENGUETA_INICIAL, (e) =>
      ZONAS.map((zona) => rascar(e, zona).estado),
    );
    for (const estado of todos) {
      expect(planLengueta(estado)).not.toBeNull();
      expect(Math.abs(estado.desvio)).toBeLessThanOrEqual(LIMITE);
      expect(estado.grosor).toBeGreaterThan(estado.desvio === 0 ? -1 : 0);
    }
  });
});
