import { describe, expect, it } from 'vitest';
import { ZANCUDA } from '../src/datos/criaturas';
import {
  iniciarZancos,
  moverZancos,
  pisadas,
  planZancos,
  puedeMover,
  puedeTocarPata,
  type AccionZancos,
  type EstadoZancos,
} from '../src/logica/zancos';

const jugar = (estado: EstadoZancos, ...acciones: AccionZancos[]): EstadoZancos =>
  acciones.reduce((actual, accion) => moverZancos(actual, accion).estado, estado);
const mover = (a: number): AccionZancos => ({ tipo: 'mover', a });
const tocar = (pata: number): AccionZancos => ({ tipo: 'tocarPata', pata });
const ESPERAR: AccionZancos = { tipo: 'esperar' };
const inicio = iniciarZancos(ZANCUDA);

describe('la danza de Zancuda', () => {
  it('nunca pone dos patas en la misma tabla y siempre deja sitio', () => {
    const pasos = ZANCUDA.danza[0]!.length;
    for (let i = 0; i < pasos; i++) {
      const fila = ZANCUDA.danza.map((tablas) => tablas[i]!);
      expect(new Set(fila).size).toBe(ZANCUDA.danza.length);
      expect(fila.every((tabla) => tabla >= 0 && tabla < ZANCUDA.tablas)).toBe(true);
    }
    expect(ZANCUDA.danza.every((tablas) => tablas.length === pasos)).toBe(true);
  });

  it('pisa donde había anunciado', () => {
    let estado = inicio;
    for (let i = 0; i < 6 && estado.resultado === 'enCurso'; i++) {
      const anunciadas = pisadas(estado);
      estado = jugar(estado, ESPERAR);
      expect(estado.patas.map(({ tabla }) => tabla)).toEqual(anunciadas);
    }
  });
});

describe('moverse y tensar', () => {
  it('se da un paso cada vez y no se atraviesa una pata tensada', () => {
    expect(puedeMover(inicio, 2)).toBe(true);
    expect(puedeMover(inicio, 1)).toBe(false);
    const tensada = jugar(inicio, tocar(2));
    expect(puedeMover(tensada, 2)).toBe(false);
  });

  it('solo se alcanzan las patas de las tablas de al lado', () => {
    expect([0, 1, 2, 3].map((pata) => puedeTocarPata(inicio, pata))).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });

  it('una pata tensada se queda clavada; si otra iba a pisar ahí, se queda en el aire', () => {
    const { estado } = moverZancos(jugar(inicio, tocar(2)), mover(4));
    expect(estado.patas[2]).toEqual({ tabla: 2, tensada: true });
    const despues = jugar(estado, ESPERAR);
    expect(despues.patas[1]).toEqual({ tabla: null, tensada: false });
  });

  it('tocar una pata tensada la afloja', () => {
    const estado = jugar(inicio, tocar(2), tocar(2));
    expect(estado.orden).toEqual([]);
  });
});

describe('golpes', () => {
  it('si una pata le cae encima pierde temple, lo aparta y se suelta la última tensada', () => {
    const { estado, eventos } = moverZancos(jugar(inicio, tocar(2)), ESPERAR);
    expect(eventos.map(({ tipo }) => tipo)).toEqual([
      'paso',
      'pisado',
      'templePerdido',
      'aflojada',
      'turnoTerminado',
    ]);
    expect(estado).toMatchObject({ temple: 4, orden: [] });
    expect(estado.patas.some(({ tabla }) => tabla === estado.sitio)).toBe(false);
  });

  it('un compañero para el primer golpe', () => {
    const { estado, eventos } = moverZancos(iniciarZancos(ZANCUDA, { golpeParado: true }), ESPERAR);
    expect(eventos.map(({ tipo }) => tipo)).toContain('golpeParado');
    expect(estado).toMatchObject({ temple: 5, golpeParado: false });
  });

  it('con el temple a 0 termina y no admite más acciones', () => {
    let estado = inicio;
    for (let i = 0; i < 200 && estado.resultado === 'enCurso'; i++) {
      const riesgo = pisadas(estado).findIndex(
        (tabla, i) => tabla !== null && !estado.patas[i]!.tensada && puedeMover(estado, tabla),
      );
      const a = pisadas(estado)[riesgo];
      estado = a === undefined || a === null ? jugar(estado, ESPERAR) : jugar(estado, mover(a), ESPERAR);
    }
    expect(estado).toMatchObject({ resultado: 'derrota', temple: 0 });
    expect(jugar(estado, ESPERAR)).toBe(estado);
  });
});

describe('herramientas', () => {
  const equipado = iniciarZancos(ZANCUDA, { herramientas: ['diapason', 'fuelle'] });

  it('el fuelle la deja en el mismo paso un turno más', () => {
    const estado = jugar(equipado, { tipo: 'usar', herramienta: 'fuelle' }, ESPERAR);
    expect(estado).toMatchObject({ turno: 1, paso: 0, herramientas: ['diapason'] });
    expect(estado.patas).toEqual(equipado.patas);
  });

  it('el diapasón enseña dos pasos durante tres turnos', () => {
    let estado = jugar(equipado, { tipo: 'usar', herramienta: 'diapason' });
    expect(estado).toMatchObject({ previstos: 3, acciones: 1 });
    expect(pisadas(estado, 2)).toEqual([1, 2, 3, 5]);
    for (let i = 0; i < 3; i++) estado = jugar(estado, ESPERAR);
    expect(estado.previstos).toBe(0);
  });

  it('solo se usan al empezar el turno, y una vez cada una', () => {
    const empezado = jugar(equipado, tocar(2));
    expect(jugar(empezado, { tipo: 'usar', herramienta: 'fuelle' })).toBe(empezado);
    const usado = jugar(equipado, { tipo: 'usar', herramienta: 'fuelle' }, ESPERAR);
    expect(jugar(usado, { tipo: 'usar', herramienta: 'fuelle' })).toBe(usado);
  });
});

describe('victoria', () => {
  it('se puede ganar sin recibir ningún golpe', () => {
    const plan = planZancos(inicio)!;
    expect(jugar(inicio, ...plan)).toMatchObject({ resultado: 'victoria', temple: 5 });
    expect(plan.length).toBeGreaterThanOrEqual(8);
  });
});
