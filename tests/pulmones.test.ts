import { describe, expect, it } from 'vitest';
import { BOSTEZO } from '../src/datos/criaturas';
import {
  alientos,
  iniciarPulmones,
  moverPulmones,
  planPulmones,
  puedeIrACompuerta,
  puedeUsarEnPulmones,
  type AccionPulmones,
  type EstadoPulmones,
} from '../src/logica/pulmones';

const jugar = (estado: EstadoPulmones, ...acciones: AccionPulmones[]): EstadoPulmones =>
  acciones.reduce((actual, accion) => moverPulmones(actual, accion).estado, estado);
const mover = (a: number): AccionPulmones => ({ tipo: 'mover', a });
const COMPUERTA: AccionPulmones = { tipo: 'compuerta' };
const ESPERAR: AccionPulmones = { tipo: 'esperar' };
const inicio = iniciarPulmones(BOSTEZO);
const con = (cambios: Partial<EstadoPulmones>): EstadoPulmones => ({ ...inicio, ...cambios });

describe('la respiración', () => {
  it('se repite en bucle y se ve venir', () => {
    const largo = BOSTEZO.respiracion.length;
    expect(alientos(inicio, largo * 2)).toEqual([...BOSTEZO.respiracion, ...BOSTEZO.respiracion]);
    expect(alientos(jugar(inicio, ESPERAR), 1)).toEqual([BOSTEZO.respiracion[1]]);
  });

  it('al inspirar pasa una bocanada hacia dentro por cada compuerta abierta', () => {
    const estado = con({ sitio: 1, abiertas: [true, false, true], pulmones: [0, 1, 0] });
    expect(jugar(estado, ESPERAR)).toMatchObject({ pulmones: [1, 0, 1], temple: 5 });
  });

  it('al espirar sale por donde entró', () => {
    const estado = con({ compas: 2, sitio: 1, abiertas: [true, false, true], pulmones: [1, 0, 1] });
    expect(jugar(estado, ESPERAR)).toMatchObject({ pulmones: [0, 1, 0], temple: 5 });
  });

  it('de un pulmón vacío no pasa nada', () => {
    const { eventos } = moverPulmones(
      con({ sitio: 1, abiertas: [false, true, true], pulmones: [0, 0, 1] }),
      ESPERAR,
    );
    expect(eventos).toContainEqual({ tipo: 'respira', aliento: 'inspira', pasan: [] });
  });

  it('si no cabe más, tose y ese pulmón se vacía', () => {
    const estado = con({ sitio: 1, abiertas: [true, false, false], pulmones: [2, 0, 0] });
    const paso = moverPulmones(estado, ESPERAR);
    expect(paso.eventos).toContainEqual({ tipo: 'tose', pulmon: 0 });
    expect(paso.estado).toMatchObject({ pulmones: [0, 0, 0], temple: 4 });
  });

  it('el aire arrastra a quien está en una compuerta por la que pasa', () => {
    const estado = con({ sitio: 0, abiertas: [true, false, false], pulmones: [0, 0, 0] });
    const paso = moverPulmones(estado, ESPERAR);
    expect(paso.eventos.map(({ tipo }) => tipo)).toEqual([
      'respira',
      'arrastrado',
      'templePerdido',
      'turnoTerminado',
    ]);
    expect(paso.estado).toMatchObject({ sitio: 1, temple: 4 });
    expect(jugar({ ...estado, golpeParado: true }, ESPERAR)).toMatchObject({
      temple: 5,
      golpeParado: false,
    });
  });

  it('con el temple a 0 termina y no admite más acciones', () => {
    const estado = jugar(
      con({ temple: 1, sitio: 0, abiertas: [true, false, false], pulmones: [0, 0, 0] }),
      ESPERAR,
    );
    expect(estado).toMatchObject({ resultado: 'derrota', temple: 0 });
    expect(jugar(estado, ESPERAR)).toBe(estado);
  });
});

describe('moverse y herramientas', () => {
  const equipado = iniciarPulmones(BOSTEZO, { herramientas: ['diapason', 'fuelle'] });

  it('se va de compuerta en compuerta y solo se toca la propia', () => {
    expect([0, 1, 2].map((a) => puedeIrACompuerta(inicio, a))).toEqual([true, false, true]);
    expect(jugar(inicio, mover(2), mover(0)).sitio).toBe(2);
    expect(jugar(inicio, COMPUERTA).abiertas).toEqual([true, true, true]);
  });

  it('con el diapasón contiene el aliento y no pierde el compás', () => {
    const estado = jugar(equipado, { tipo: 'usar', herramienta: 'diapason' }, ESPERAR);
    expect(estado).toMatchObject({ turno: 1, compas: 0, pulmones: BOSTEZO.pulmones });
  });

  it('el fuelle llena un poco el pulmón de al lado, si cabe', () => {
    const estado = jugar(equipado, { tipo: 'usar', herramienta: 'fuelle' });
    expect(estado).toMatchObject({ pulmones: [0, 1, 1], acciones: 1, herramientas: ['diapason'] });
    expect(puedeUsarEnPulmones({ ...equipado, pulmones: [0, 2, 0] }, 'fuelle')).toBe(false);
  });

  it('si el fuelle da la última bocanada, se gana en el acto', () => {
    const casi: EstadoPulmones = { ...equipado, pulmones: [2, 1, 2] };
    expect(jugar(casi, { tipo: 'usar', herramienta: 'fuelle' }).resultado).toBe('victoria');
  });
});

it('se puede ganar sin perder temple', () => {
  const plan = planPulmones(inicio)!;
  expect(jugar(inicio, ...plan)).toMatchObject({ resultado: 'victoria', temple: 5 });
  expect(plan.length).toBeGreaterThanOrEqual(14);
});
