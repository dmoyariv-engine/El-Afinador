import { describe, expect, it } from 'vitest';
import { POLILLAS } from '../src/datos/criaturas';
import {
  iniciarEnjambre,
  lamparaEn,
  moverEnjambre,
  planEnjambre,
  puedeCadena,
  puedeMoverseEntre,
  rumbo,
  vuelo,
  type AccionEnjambre,
  type EstadoEnjambre,
} from '../src/logica/enjambre';

const jugar = (estado: EstadoEnjambre, ...acciones: AccionEnjambre[]): EstadoEnjambre =>
  acciones.reduce((actual, accion) => moverEnjambre(actual, accion).estado, estado);
const mover = (a: number): AccionEnjambre => ({ tipo: 'mover', a });
const CADENA: AccionEnjambre = { tipo: 'cadena' };
const ESPERAR: AccionEnjambre = { tipo: 'esperar' };
const inicio = iniciarEnjambre(POLILLAS);

describe('las lámparas', () => {
  it('hay como mucho una por columna, y ninguna sobre el cuero', () => {
    expect(new Set(POLILLAS.lamparas.map(([x]) => x)).size).toBe(POLILLAS.lamparas.length);
    for (const cuero of POLILLAS.cueros) {
      expect(POLILLAS.lamparas.map(String)).not.toContain(String(cuero));
      expect(POLILLAS.nubes.map(String)).not.toContain(String(cuero));
    }
  });

  it('solo se tira de la cadena de la propia columna', () => {
    expect(lamparaEn(inicio, POLILLAS.salida)).toBe(POLILLAS.farol);
    expect(jugar(inicio, CADENA).encendidas).toContain(POLILLAS.farol);
    const alLado = jugar(inicio, mover(2));
    expect(puedeCadena(alLado)).toBe(false);
    expect(jugar(alLado, CADENA)).toBe(alLado);
    expect(puedeMoverseEntre(inicio, 1)).toBe(false);
  });
});

describe('el vuelo', () => {
  it('cada nube va hacia la luz más cercana, y al empate gana la última encendida', () => {
    const dos: EstadoEnjambre = { ...inicio, encendidas: [1, 0], nubes: [[4, 2], null, null] };
    expect(rumbo(dos, 0)).toEqual(POLILLAS.lamparas[0]);
    expect(rumbo({ ...dos, encendidas: [0, 1] }, 0)).toEqual(POLILLAS.lamparas[1]);
    expect(rumbo(dos, 1)).toBeNull();
  });

  it('acaban el turno donde se había anunciado', () => {
    const anunciado = POLILLAS.nubes.map((_, i) => vuelo(inicio, i));
    const { estado, eventos } = moverEnjambre(inicio, ESPERAR);
    const mordida = eventos.flatMap((e) => (e.tipo === 'muerden' ? [e.nube] : []));
    estado.nubes.forEach((nube, i) => {
      expect(nube).toEqual(mordida.includes(i) ? POLILLAS.nubes[i] : anunciado[i]);
    });
  });

  it('tapan la lámpara a la que llegan, y solo el farol se las queda', () => {
    const [x, y] = POLILLAS.lamparas[1]!;
    const cerca: EstadoEnjambre = { ...inicio, nubes: [[x, y + 1], null, null] };
    const tapada = moverEnjambre(cerca, ESPERAR);
    expect(tapada.eventos).toContainEqual({ tipo: 'tapada', lampara: 1 });
    expect(tapada.estado).toMatchObject({ encendidas: [], nubes: [[x, y], null, null] });
    const farol: EstadoEnjambre = { ...inicio, encendidas: [0], nubes: [[3, 1], [0, 0], null] };
    expect(moverEnjambre(farol, ESPERAR).estado.nubes[0]).toBeNull();
  });

  it('sin ninguna luz van al cuero', () => {
    const aOscuras: EstadoEnjambre = { ...inicio, encendidas: [], nubes: [[2, 1], null, null] };
    const { estado, eventos } = moverEnjambre(aOscuras, ESPERAR);
    expect(eventos.map(({ tipo }) => tipo)).toEqual([
      'vuelan',
      'muerden',
      'templePerdido',
      'turnoTerminado',
    ]);
    expect(estado.temple).toBe(4);
  });

  it('aunque muerdan dos nubes a la vez, solo se pierde uno de temple', () => {
    const dos: EstadoEnjambre = { ...inicio, encendidas: [], nubes: [[2, 1], [4, 2], null] };
    expect(jugar(dos, ESPERAR).temple).toBe(4);
    expect(jugar({ ...dos, golpeParado: true }, ESPERAR)).toMatchObject({
      temple: 5,
      golpeParado: false,
    });
  });

  it('con el temple a 0 termina y no admite más acciones', () => {
    let estado: EstadoEnjambre = { ...inicio, temple: 1, encendidas: [], nubes: [[2, 1], null, null] };
    estado = jugar(estado, ESPERAR);
    expect(estado).toMatchObject({ resultado: 'derrota', temple: 0 });
    expect(jugar(estado, ESPERAR)).toBe(estado);
  });
});

describe('herramientas', () => {
  const equipado: EstadoEnjambre = {
    ...iniciarEnjambre(POLILLAS, { herramientas: ['diapason', 'fuelle'] }),
    encendidas: [],
    nubes: [[2, 1], null, null],
  };

  it('el diapasón hace temblar el cuero y no se atreven con él', () => {
    const estado = jugar(equipado, { tipo: 'usar', herramienta: 'diapason' }, ESPERAR);
    expect(estado).toMatchObject({ temple: 5, tiembla: false, herramientas: ['fuelle'] });
    expect(estado.nubes[0]).toEqual([2, 1]);
  });

  it('el fuelle las sujeta un turno', () => {
    const estado = jugar(equipado, { tipo: 'usar', herramienta: 'fuelle' }, ESPERAR);
    expect(estado).toMatchObject({ temple: 5, sujetas: false, herramientas: ['diapason'] });
    expect(estado.nubes).toEqual(equipado.nubes);
  });

  it('solo se usan al empezar el turno', () => {
    const empezado = jugar(equipado, mover(2));
    expect(jugar(empezado, { tipo: 'usar', herramienta: 'fuelle' })).toBe(empezado);
  });
});

it('se puede ganar sin que muerdan el cuero ni una vez', () => {
  const plan = planEnjambre(inicio)!;
  expect(jugar(inicio, ...plan)).toMatchObject({ resultado: 'victoria', temple: 5 });
  expect(plan.length).toBeGreaterThanOrEqual(12);
});
