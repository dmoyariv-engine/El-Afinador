import { describe, expect, it } from 'vitest';
import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../src/datos/gestos';
import {
  aplicarAccion,
  gestoVisible,
  iniciarCombate,
  pistas,
  puedeEscuchar,
  type Accion,
  type EstadoCombate,
} from '../src/logica/combate';

const PATRON: readonly Gesto[] = ['inflarse', 'aflojarse', 'chirriar'];
const ESCUCHAR: Accion = { tipo: 'escuchar' };
const responder = (respuesta: Respuesta): Accion => ({ tipo: 'responder', respuesta });

function jugar(estado: EstadoCombate, ...acciones: Accion[]): EstadoCombate {
  return acciones.reduce((actual, accion) => aplicarAccion(actual, accion).estado, estado);
}

const gestoDe = (e: EstadoCombate): Gesto => e.patron[e.turno % e.patron.length]!;
const acertar = (e: EstadoCombate): EstadoCombate =>
  jugar(e, responder(RESPUESTA_CORRECTA[gestoDe(e)]));
const fallo = (e: EstadoCombate): Accion =>
  responder(gestoDe(e) === 'inflarse' ? 'tensar' : 'golpear');
const fallar = (e: EstadoCombate): EstadoCombate => jugar(e, fallo(e));

describe('inicio', () => {
  it('empieza con 5 de temple, 2 acciones y una escucha más que gestos', () => {
    expect(iniciarCombate(PATRON)).toMatchObject({ temple: 5, acciones: 2, escuchas: 4, cadena: 0 });
    expect(iniciarCombate([...PATRON, 'embestir']).escuchas).toBe(5);
  });

  it('solo admite patrones de 3 o 4 gestos', () => {
    expect(() => iniciarCombate(['inflarse', 'chirriar'])).toThrow(RangeError);
    expect(() => iniciarCombate([...PATRON, ...PATRON])).toThrow(RangeError);
  });
});

describe('respuestas', () => {
  it.each([
    ['inflarse', 'golpear'],
    ['aflojarse', 'tensar'],
    ['chirriar', 'silenciar'],
    ['embestir', 'usarEscenario'],
  ] as const)('%s se afina con %s y con ninguna otra', (gesto, correcta) => {
    const inicio = iniciarCombate([gesto, 'inflarse', 'inflarse']);
    for (const respuesta of Object.values(RESPUESTA_CORRECTA)) {
      expect(jugar(inicio, responder(respuesta)).cadena).toBe(respuesta === correcta ? 1 : 0);
    }
  });

  it('un acierto a ciegas suma cadena, termina el turno y repone las acciones', () => {
    expect(acertar(iniciarCombate(PATRON))).toMatchObject({
      cadena: 1,
      turno: 1,
      acciones: 2,
      temple: 5,
    });
  });

  it('un fallo rompe la cadena, quita 1 de temple y deja reintentar', () => {
    const estado = fallar(acertar(iniciarCombate(PATRON)));
    expect(estado).toMatchObject({ cadena: 0, temple: 4, turno: 1, acciones: 1 });
    expect(acertar(estado)).toMatchObject({ cadena: 1, temple: 4, turno: 2 });
  });

  it('dos fallos en un turno quitan solo 1 de temple y terminan el turno', () => {
    expect(fallar(fallar(iniciarCombate(PATRON)))).toMatchObject({
      temple: 4,
      cadena: 0,
      turno: 1,
      acciones: 2,
    });
  });

  it('en el turno siguiente se vuelve a poder perder temple', () => {
    expect(fallar(fallar(fallar(iniciarCombate(PATRON)))).temple).toBe(3);
  });

  it('fallar el turno entero rompe la cadena', () => {
    const estado = fallar(fallar(acertar(iniciarCombate(PATRON))));
    expect(estado).toMatchObject({ cadena: 0, temple: 4, turno: 2 });
  });
});

describe('escuchar', () => {
  it('cuesta una acción y un uso, y revela el gesto', () => {
    const inicio = iniciarCombate(PATRON);
    expect(gestoVisible(inicio)).toBeNull();
    const estado = jugar(inicio, ESCUCHAR);
    expect(estado).toMatchObject({ acciones: 1, escuchas: 3, turno: 0 });
    expect(gestoVisible(estado)).toBe('inflarse');
  });

  it('acertar tras escuchar conserva la cadena sin sumar ni perder temple', () => {
    const estado = acertar(jugar(acertar(iniciarCombate(PATRON)), ESCUCHAR));
    expect(estado).toMatchObject({ cadena: 1, temple: 5, turno: 2 });
  });

  it('fallar tras escuchar agota el turno', () => {
    expect(fallar(jugar(iniciarCombate(PATRON), ESCUCHAR))).toMatchObject({ temple: 4, turno: 1 });
  });

  it('oculta el gesto del turno siguiente', () => {
    expect(gestoVisible(acertar(jugar(iniciarCombate(PATRON), ESCUCHAR)))).toBeNull();
  });

  it('no gasta nada si el gesto ya se ve', () => {
    const escuchado = jugar(iniciarCombate(PATRON), ESCUCHAR);
    expect(jugar(escuchado, ESCUCHAR)).toBe(escuchado);
    const fallado = fallar(iniciarCombate(PATRON));
    expect(gestoVisible(fallado)).toBe('inflarse');
    expect(jugar(fallado, ESCUCHAR)).toBe(fallado);
  });

  it('se agota tras longitud + 1 usos', () => {
    let estado = iniciarCombate(PATRON);
    for (let i = 0; i < 4; i++) estado = acertar(jugar(estado, ESCUCHAR));
    expect(estado.escuchas).toBe(0);
    expect(puedeEscuchar(estado)).toBe(false);
    expect(jugar(estado, ESCUCHAR)).toBe(estado);
  });
});

describe('pistas', () => {
  it('empiezan ocultas y se descubren al escuchar', () => {
    const inicio = iniciarCombate(PATRON);
    expect(pistas(inicio)).toEqual([null, null, null]);
    expect(pistas(jugar(inicio, ESCUCHAR))).toEqual(['inflarse', null, null]);
  });

  it('también se descubren al acertar o al fallar', () => {
    expect(pistas(fallar(acertar(iniciarCombate(PATRON))))).toEqual(['inflarse', 'aflojarse', null]);
  });

  it('siguen a la vista en las vueltas siguientes', () => {
    let estado = iniciarCombate(PATRON);
    for (const _ of PATRON) estado = acertar(jugar(estado, ESCUCHAR));
    expect(gestoVisible(estado)).toBeNull();
    expect(pistas(estado)).toEqual(PATRON);
  });
});

describe('final', () => {
  it.each([[PATRON], [[...PATRON, 'embestir'] as const]])(
    'escuchar un ciclo y repetirlo de memoria gana sin perder temple (%s)',
    (patron) => {
      let estado = iniciarCombate(patron);
      for (const _ of patron) estado = acertar(jugar(estado, ESCUCHAR));
      for (const _ of patron) {
        expect(estado.resultado).toBe('enCurso');
        estado = acertar(estado);
      }
      expect(estado).toMatchObject({ resultado: 'victoria', temple: 5, cadena: patron.length });
    },
  );

  it('la cadena puede empezar a mitad del patrón', () => {
    const estado = acertar(acertar(acertar(fallar(fallar(iniciarCombate(PATRON))))));
    expect(estado.resultado).toBe('victoria');
  });

  it('el temple a 0 termina el combate al instante y no admite más acciones', () => {
    let estado = iniciarCombate(PATRON);
    for (let i = 0; i < 4; i++) estado = fallar(fallar(estado));
    estado = fallar(estado);
    expect(estado).toMatchObject({ resultado: 'derrota', temple: 0, acciones: 1 });
    expect(acertar(estado)).toBe(estado);
  });
});

describe('eventos', () => {
  it('cuenta en orden lo que pasa en un fallo', () => {
    const estado = acertar(iniciarCombate(PATRON));
    expect(aplicarAccion(estado, fallo(estado)).eventos.map((e) => e.tipo)).toEqual([
      'gestoRevelado',
      'fallo',
      'cadenaRota',
      'templePerdido',
    ]);
  });

  it('no modifica el estado recibido', () => {
    const estado = Object.freeze(iniciarCombate(PATRON));
    expect(() => fallar(estado)).not.toThrow();
    expect(estado).toEqual(iniciarCombate(PATRON));
  });
});
