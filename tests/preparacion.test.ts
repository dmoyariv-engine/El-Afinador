import { describe, expect, it } from 'vitest';
import { COMPANEROS, type IdCompanero } from '../src/datos/companeros';
import { BOSTEZO, GUARDIANA, POLILLAS, TROMPETON, ZANCUDA } from '../src/datos/criaturas';
import { HABILIDADES } from '../src/datos/habilidades';
import {
  accionesAcecho,
  iniciarAcecho,
  moverAcecho,
  planAcecho,
  puedePlantar,
  recursosAcecho,
  type AccionAcecho,
  type EstadoAcecho,
} from '../src/logica/acecho';
import {
  accionesEnjambre,
  iniciarEnjambre,
  moverEnjambre,
  planEnjambre,
  puedeTaparCuero,
  recursosEnjambre,
  rumbo,
  type AccionEnjambre,
  type EstadoEnjambre,
} from '../src/logica/enjambre';
import { TURNOS_PLANTADA } from '../src/logica/preparacion';
import {
  accionesPulmones,
  iniciarPulmones,
  moverPulmones,
  planPulmones,
  recursosPulmones,
  type AccionPulmones,
  type EstadoPulmones,
} from '../src/logica/pulmones';
import { iniciarRebote, moverRebote } from '../src/logica/rebote';
import {
  accionesZancos,
  iniciarZancos,
  moverZancos,
  pisadas,
  planZancos,
  recursosZancos,
  type EstadoZancos,
} from '../src/logica/zancos';

const ESPERAR = { tipo: 'esperar' } as const;
const PLANTAR = { tipo: 'plantar' } as const;
const todos = { companeros: COMPANEROS, habilidades: HABILIDADES };

describe('quedarse quieto', () => {
  const con = { habilidades: ['quieto'] } as const;
  it.each([
    ['las polillas', () => iniciarEnjambre(POLILLAS, con), moverEnjambre],
    ['Bostezo', () => iniciarPulmones(BOSTEZO, con), moverPulmones],
    ['Trompetón', () => iniciarRebote(TROMPETON, con), moverRebote],
  ] as [string, () => object, (estado: never, accion: never) => { estado: object; eventos: readonly { tipo: string }[] }][])(
    'contra %s no sale dos turnos seguidos',
    (_, iniciar, mover) => {
      const veces: boolean[] = [];
      let estado = iniciar();
      for (let i = 0; i < 4; i++) {
        const paso = mover(estado as never, ESPERAR as never);
        veces.push(paso.eventos.some(({ tipo }) => tipo === 'quieto'));
        estado = paso.estado;
      }
      expect(veces).toEqual([true, false, true, false]);
    },
  );
});

describe('contra Zancuda', () => {
  const inicio = iniciarZancos(ZANCUDA, todos);

  it('solo puede ayudar Carcoma: en la tabla que ocupa no pisa nadie durante tres turnos', () => {
    expect(inicio.companeros).toEqual(['carcoma']);
    let estado: EstadoZancos = moverZancos(inicio, PLANTAR).estado;
    expect(estado).toMatchObject({ acciones: 1, companeros: [] });
    const libre = inicio.sitio;
    for (let i = 0; i < TURNOS_PLANTADA; i++) {
      expect(pisadas(estado)).not.toContain(libre);
      estado = moverZancos(estado, ESPERAR).estado;
      expect(estado.temple).toBe(inicio.temple);
    }
    expect(estado.plantada).toBeNull();
  });

  it('no se planta dos veces a la vez', () => {
    const dos = iniciarZancos(ZANCUDA, { companeros: ['carcoma', 'carcoma'] });
    const una = moverZancos(dos, PLANTAR).estado;
    expect(una.companeros).toEqual(['carcoma']);
    expect(moverZancos(una, PLANTAR).estado).toBe(una);
  });
});

describe('contra la Guardiana', () => {
  const inicio = iniciarAcecho(GUARDIANA, todos);
  const jugar = (estado: EstadoAcecho, ...acciones: AccionAcecho[]): EstadoAcecho =>
    acciones.reduce((actual, accion) => moverAcecho(actual, accion).estado, estado);

  it('detrás de Carcoma no se le ve, y donde hay columna no hace falta', () => {
    expect(puedePlantar(inicio)).toBe(false);
    let estado = jugar(inicio, { tipo: 'mover', a: 3 }, PLANTAR);
    for (let i = 1; i < TURNOS_PLANTADA; i++) estado = jugar(estado, ESPERAR);
    expect(estado).toMatchObject({ puesto: 3, temple: inicio.temple, plantada: null });
    expect(jugar(inicio, { tipo: 'mover', a: 3 }, ESPERAR, ESPERAR).puesto).not.toBe(3);
  });

  it('Zancuda lo lleva a cualquier puesto sin que lo vean ese turno', () => {
    const estado = jugar(inicio, { tipo: 'llevar', a: 4 }, ESPERAR, ESPERAR);
    expect(estado.temple).toBe(inicio.temple - 1);
    const sana = jugar(inicio, { tipo: 'llevar', a: 0 }, { tipo: 'tela' });
    expect(sana).toMatchObject({ puesto: 0, temple: inicio.temple, aSalvo: false });
    expect(sana.telas[0]).toBe('mano');
  });

  it('con la zancada llega dos puestos más allá', () => {
    const saltos = accionesAcecho(inicio).filter(({ tipo }) => tipo === 'mover');
    expect(saltos).toContainEqual({ tipo: 'mover', a: 3 });
    const sin = accionesAcecho(iniciarAcecho(GUARDIANA));
    expect(sin).not.toContainEqual({ tipo: 'mover', a: 3 });
  });
});

describe('contra las polillas', () => {
  const inicio = iniciarEnjambre(POLILLAS, todos);
  const jugar = (estado: EstadoEnjambre, ...acciones: AccionEnjambre[]): EstadoEnjambre =>
    acciones.reduce((actual, accion) => moverEnjambre(actual, accion).estado, estado);
  const anteElCuero: EstadoEnjambre = {
    ...inicio,
    sitio: 2,
    encendidas: [],
    nubes: [[2, 1], null, null],
  };

  it('Carcoma tapa el cuero de su columna, y solo donde hay cuero', () => {
    expect(puedeTaparCuero({ ...inicio, sitio: 3 })).toBe(false);
    const estado = jugar(anteElCuero, PLANTAR, ESPERAR);
    expect(estado).toMatchObject({ temple: inicio.temple, nubes: [[2, 1], null, null] });
  });

  it('Zancuda lo lleva de una punta a otra', () => {
    expect(jugar(inicio, { tipo: 'llevar', a: 6 })).toMatchObject({ sitio: 6, acciones: 1 });
  });

  it('el farol de la Guardiana atrae un turno y no lo tapa ninguna', () => {
    const estado = jugar({ ...anteElCuero, sitio: 5 }, { tipo: 'alumbrar' });
    expect(rumbo(estado, 0)).toEqual([5, 2]);
    expect(jugar(estado, ESPERAR)).toMatchObject({ guardiana: null, temple: inicio.temple });
  });

  it('si hace de estatua todo el turno, no pasan por el cuero', () => {
    expect(jugar(anteElCuero, ESPERAR)).toMatchObject({
      temple: inicio.temple,
      nubes: [[2, 1], null, null],
    });
    // Con una acción gastada ya no es una estatua.
    const movido = jugar(anteElCuero, { tipo: 'mover', a: 3 }, ESPERAR);
    expect(movido.temple).toBe(inicio.temple - 1);
  });
});

describe('contra Bostezo', () => {
  const inicio = iniciarPulmones(BOSTEZO, todos);
  const jugar = (estado: EstadoPulmones, ...acciones: AccionPulmones[]): EstadoPulmones =>
    acciones.reduce((actual, accion) => moverPulmones(actual, accion).estado, estado);
  const enLaBoca: EstadoPulmones = {
    ...inicio,
    sitio: 0,
    abiertas: [true, false, false],
    pulmones: [0, 0, 0],
  };
  const sinEstatua: EstadoPulmones = { ...enLaBoca, habilidades: [] };

  it('por la compuerta que atasca Carcoma no pasa el aire', () => {
    expect(jugar(sinEstatua, ESPERAR)).toMatchObject({ sitio: 1, temple: inicio.temple - 1 });
    expect(jugar(sinEstatua, PLANTAR, ESPERAR)).toMatchObject({
      sitio: 0,
      temple: inicio.temple,
      pulmones: [0, 0, 0],
    });
  });

  it('ni el aire mueve a quien lleva Zancuda o hace de estatua', () => {
    const llevado = jugar({ ...sinEstatua, sitio: 2 }, { tipo: 'llevar', a: 0 }, ESPERAR);
    expect(llevado).toMatchObject({ sitio: 0, temple: inicio.temple, pulmones: [1, 0, 0] });
    expect(jugar(enLaBoca, ESPERAR)).toMatchObject({ sitio: 0, temple: inicio.temple });
  });

  it('la Guardiana y las polillas llegan a donde él no llega', () => {
    const estado = jugar(enLaBoca, { tipo: 'aletear', pulmon: 2 }, { tipo: 'enviar', cual: 2 });
    expect(estado.pulmones[2]).toBe(1);
    expect(estado.abiertas[2]).toBe(true);
    expect(estado.companeros).toEqual(['carcoma', 'zancuda']);
  });

  it('una chispa le hace cosquillas y se salta una respiración, una sola vez', () => {
    const estado = jugar(sinEstatua, { tipo: 'chispa' }, ESPERAR);
    expect(estado).toMatchObject({ compas: 0, temple: inicio.temple, chispa: false });
    expect(jugar(estado, { tipo: 'chispa' })).toBe(estado);
  });
});

/** Sin nada, con cada compañero y con todos: pasos hasta ganar sin un rasguño. */
describe('llevar compañía acorta los combates, y ninguno la necesita', () => {
  const pasos = (
    planear: (preparacion: { companeros: readonly IdCompanero[] }) => readonly unknown[] | null,
  ): readonly number[] =>
    [[], ...COMPANEROS.map((quien) => [quien])].map(
      (companeros) => planear({ companeros })!.length,
    );
  const mejora = ([solo, ...conAlguien]: readonly number[]): void => {
    for (const largo of conAlguien) expect(largo).toBeLessThanOrEqual(solo!);
    expect(Math.min(...conAlguien)).toBeLessThan(solo!);
  };

  it('contra la Guardiana', () => {
    mejora(
      pasos((con) =>
        planAcecho(iniciarAcecho(GUARDIANA, con), (e) => [
          ...accionesAcecho(e),
          ...recursosAcecho(e),
        ]),
      ),
    );
  });
  it('contra las polillas', () => {
    mejora(
      pasos((con) =>
        planEnjambre(iniciarEnjambre(POLILLAS, con), (e) => [
          ...accionesEnjambre(e),
          ...recursosEnjambre(e),
        ]),
      ),
    );
  });
  it('contra Bostezo', () => {
    mejora(
      pasos((con) =>
        planPulmones(iniciarPulmones(BOSTEZO, con), (e) => [
          ...accionesPulmones(e),
          ...recursosPulmones(e),
        ]),
      ),
    );
  });
  it('contra Zancuda, con Carcoma se puede ganar igual', () => {
    const con = iniciarZancos(ZANCUDA, { companeros: ['carcoma'] });
    const largo = planZancos(con, (e) => [...accionesZancos(e), ...recursosZancos(e)])!.length;
    expect(largo).toBeLessThanOrEqual(planZancos(iniciarZancos(ZANCUDA))!.length);
  });
});
