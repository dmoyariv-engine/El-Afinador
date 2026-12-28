import { describe, expect, it } from 'vitest';
import { GUARDIANA } from '../src/datos/criaturas';
import {
  accionesAcecho,
  iniciarAcecho,
  miradaSiguiente,
  moverAcecho,
  planAcecho,
  puedeGolpear,
  puedeTela,
  type AccionAcecho,
  type EstadoAcecho,
} from '../src/logica/acecho';

const jugar = (estado: EstadoAcecho, ...acciones: AccionAcecho[]): EstadoAcecho =>
  acciones.reduce((actual, accion) => moverAcecho(actual, accion).estado, estado);
const mover = (a: number): AccionAcecho => ({ tipo: 'mover', a });
const ESPERAR: AccionAcecho = { tipo: 'esperar' };
const TELA: AccionAcecho = { tipo: 'tela' };
const GOLPEAR: AccionAcecho = { tipo: 'golpear' };
const inicio = iniciarAcecho(GUARDIANA);
const tipos = (estado: EstadoAcecho, accion: AccionAcecho): readonly string[] =>
  moverAcecho(estado, accion).eventos.map(({ tipo }) => tipo);

describe('la mirada', () => {
  it('barre la cámara en el orden anunciado', () => {
    let estado = inicio;
    for (let i = 0; i < 8; i++) {
      const anunciada = miradaSiguiente(estado);
      estado = jugar(estado, ESPERAR);
      expect(estado.mirada).toBe(anunciada);
    }
  });

  it('no ve a quien está tras una columna', () => {
    let estado = inicio;
    for (let i = 0; i < 8; i++) estado = jugar(estado, ESPERAR);
    expect(estado.temple).toBe(5);
  });

  it('si lo ve, pierde temple, suelta la tela y corre a la columna más cercana', () => {
    // La mirada va a la izquierda, al centro, a la derecha y otra vez al centro.
    const conTela = jugar(inicio, ESPERAR, mover(0), TELA, mover(1), mover(2));
    expect(conTela).toMatchObject({ mirada: 'derecha', temple: 5, telas: ['mano', 'suelo'] });
    const visto = moverAcecho(conTela, ESPERAR);
    expect(visto.eventos.map(({ tipo }) => tipo)).toEqual([
      'mira',
      'visto',
      'templePerdido',
      'turnoTerminado',
    ]);
    expect(visto.estado).toMatchObject({ temple: 4, puesto: 1 });
    expect(visto.estado.telas[0]).toBe('suelo');
  });
});

describe('el ruido', () => {
  it('atrae la mirada al otro lado durante dos turnos y luego sigue el barrido', () => {
    const golpe = jugar(inicio, GOLPEAR, ESPERAR);
    expect(golpe.mirada).toBe('derecha');
    expect(jugar(golpe, ESPERAR).mirada).toBe('derecha');
    expect(jugar(golpe, ESPERAR, ESPERAR).mirada).toBe('izquierda');
  });

  it('un tubo no vuelve a sonar hasta que suena otro', () => {
    const golpe = jugar(inicio, GOLPEAR);
    expect(puedeGolpear(golpe)).toBe(false);
    expect(jugar(golpe, GOLPEAR)).toBe(golpe);
    const alOtroLado = jugar(golpe, ESPERAR, mover(2), mover(3), mover(4), mover(5));
    expect(alOtroLado).toMatchObject({ puesto: 5, temple: 5 });
    expect(puedeGolpear(alOtroLado)).toBe(true);
    expect(jugar(alOtroLado, GOLPEAR).mudo).toBe(1);
  });
});

describe('las telas', () => {
  it('se lleva una cada vez y solo se deja en el nido', () => {
    const conTela = jugar(inicio, ESPERAR, mover(0), TELA);
    expect(puedeTela(conTela)).toBe(false);
    expect(jugar(conTela, TELA)).toBe(conTela);
  });

  it('con dos devueltas se pone nerviosa, salvo que haya recuperado su huevo', () => {
    const casi: EstadoAcecho = {
      ...inicio,
      puesto: 3,
      mirada: 'izquierda',
      telas: ['nido', 'mano', 'suelo'],
    };
    expect(tipos(casi, TELA)).toEqual(['devuelta', 'nerviosa']);
    let nervios = jugar(casi, TELA, mover(4), mover(5));
    const miradas = Array.from({ length: 6 }, () => {
      nervios = jugar(nervios, ESPERAR);
      return nervios.mirada;
    });
    expect(miradas.filter((zona) => zona === 'centro')).toHaveLength(4);
    expect(tipos({ ...casi, calma: true }, TELA)).toEqual(['devuelta']);
  });
});

describe('herramientas', () => {
  const equipado = iniciarAcecho(GUARDIANA, { herramientas: ['diapason', 'fuelle'] });

  it('el diapasón suena donde se quiera, desde cualquier sitio', () => {
    const estado = jugar(equipado, { tipo: 'diapason', zona: 'izquierda' }, ESPERAR);
    expect(estado).toMatchObject({ mirada: 'izquierda', mudo: null, herramientas: ['fuelle'] });
  });

  it('el fuelle apaga el farol un turno', () => {
    const estado = jugar(equipado, { tipo: 'fuelle' }, mover(0));
    expect(estado).toMatchObject({ mirada: null, temple: 5, puesto: 0 });
    expect(miradaSiguiente(estado)).toBe('izquierda');
  });
});

describe('victoria', () => {
  it('se puede ganar sin que lo vea, y hacen falta los dos tubos', () => {
    const plan = planAcecho(inicio)!;
    expect(jugar(inicio, ...plan)).toMatchObject({ resultado: 'victoria', temple: 5 });
    expect(plan.filter(({ tipo }) => tipo === 'golpear').length).toBeGreaterThanOrEqual(2);
  });

  it('desde ninguna situación queda sin salida', () => {
    const clave = (e: EstadoAcecho): string =>
      JSON.stringify([e.paso % 4, e.acciones, e.puesto, e.telas, e.atraida, e.mudo]);
    // Con temple de sobra se llega también a las situaciones que hay después de cada golpe.
    const vistas = new Map([[clave(inicio), { ...inicio, temple: 1000 }]]);
    for (const estado of vistas.values()) {
      for (const accion of accionesAcecho(estado)) {
        const siguiente = moverAcecho(estado, accion).estado;
        if (siguiente.resultado === 'enCurso' && !vistas.has(clave(siguiente))) {
          vistas.set(clave(siguiente), siguiente);
        }
      }
    }
    const alEmpezar = [...vistas.values()].filter(({ acciones }) => acciones === 2);
    expect(alEmpezar.length).toBeGreaterThan(100);
    const muestra = alEmpezar.filter((_, i) => i % 7 === 0);
    for (const estado of muestra) {
      const plan = planAcecho(estado)!;
      expect(jugar(estado, ...plan)).toMatchObject({
        resultado: 'victoria',
        temple: estado.temple,
      });
    }
  });
});
