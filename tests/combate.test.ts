import { describe, expect, it } from 'vitest';
import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../src/datos/gestos';
import {
  aplicarAccion,
  gestoVisible,
  iniciarCombate,
  pistas,
  puedeEscuchar,
  puedeUsar,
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

describe('herramientas', () => {
  const PATRON_4: readonly Gesto[] = ['embestir', 'inflarse', 'chirriar', 'aflojarse'];
  const usar = (herramienta: 'diapason' | 'fuelle'): Accion => ({ tipo: 'usar', herramienta });
  const responderA = (e: EstadoCombate): EstadoCombate =>
    jugar(e, responder(RESPUESTA_CORRECTA[e.patron[e.posicion]!]));
  const inicio = iniciarCombate(PATRON_4, { herramientas: ['diapason', 'fuelle'] });

  it('el diapasón gasta una acción y revela el gesto actual y el siguiente', () => {
    const { estado, eventos } = aplicarAccion(inicio, usar('diapason'));
    expect(estado).toMatchObject({ acciones: 1, escuchas: 5, turno: 0, herramientas: ['fuelle'] });
    expect(pistas(estado)).toEqual(['embestir', 'inflarse', null, null]);
    expect(eventos).toEqual([
      { tipo: 'gestoRevelado', gesto: 'embestir' },
      { tipo: 'siguienteRevelado', gesto: 'inflarse' },
    ]);
  });

  it('acertar los dos gestos del diapasón conserva la cadena, y el tercero ya suma', () => {
    const uno = responderA(inicio);
    const dos = responderA(jugar(uno, usar('diapason')));
    expect(dos).toMatchObject({ cadena: 1, escuchado: true });
    expect(gestoVisible(dos)).toBe('chirriar');
    const tres = responderA(dos);
    expect(tres).toMatchObject({ cadena: 1, escuchado: false });
    expect(responderA(tres).cadena).toBe(2);
  });

  it('en el último gesto del patrón, el diapasón enseña el primero', () => {
    const ultimo = responderA(responderA(responderA(inicio)));
    expect(pistas(jugar(ultimo, usar('diapason')))[0]).toBe('embestir');
  });

  it('el fuelle gasta el turno, repite el gesto y no cambia cadena ni temple', () => {
    const antes = responderA(inicio);
    const { estado, eventos } = aplicarAccion(antes, usar('fuelle'));
    expect(estado).toMatchObject({ turno: 2, posicion: 1, acciones: 2, cadena: 1, temple: 5 });
    expect(eventos).toEqual([{ tipo: 'gestoAplazado' }, { tipo: 'turnoTerminado' }]);
    expect(gestoVisible(estado)).toBeNull();
    expect(responderA(responderA(estado))).toMatchObject({ posicion: 3, cadena: 3 });
  });

  it('el fuelle en el segundo turno del diapasón deja que ese gesto sume', () => {
    const segundo = responderA(jugar(inicio, usar('diapason')));
    expect(responderA(segundo).cadena).toBe(0);
    expect(responderA(jugar(segundo, usar('fuelle'))).cadena).toBe(1);
  });

  it('cada herramienta se usa una vez y solo al empezar el turno', () => {
    for (const herramienta of ['diapason', 'fuelle'] as const) {
      const usada = responderA(jugar(inicio, usar(herramienta)));
      expect(puedeUsar(usada, herramienta)).toBe(false);
      expect(jugar(usada, usar(herramienta))).toBe(usada);
      const empezado = jugar(inicio, ESCUCHAR);
      expect(jugar(empezado, usar(herramienta))).toBe(empezado);
    }
    expect(puedeUsar(iniciarCombate(PATRON_4), 'diapason')).toBe(false);
  });

  it('la ayuda de Carcoma destapa el primer gesto y acertarlo suma', () => {
    const ayudado = iniciarCombate(PATRON_4, { primerGestoVisto: true });
    expect(pistas(ayudado)).toEqual(['embestir', null, null, null]);
    expect(responderA(ayudado).cadena).toBe(1);
  });
});

describe('patrón invertido', () => {
  const VUELTA: readonly Gesto[] = ['inflarse', 'chirriar', 'embestir', 'aflojarse'];
  const actual = (e: EstadoCombate): Gesto => e.patron[e.posicion]!;
  const bien = (e: EstadoCombate): EstadoCombate =>
    jugar(e, responder(RESPUESTA_CORRECTA[actual(e)]));

  it('retrocede desde el gesto recién acertado al llegar a la cadena indicada', () => {
    let estado = iniciarCombate(VUELTA, { invierteEn: 2 });
    const orden: Gesto[] = [];
    while (estado.resultado === 'enCurso') {
      orden.push(actual(estado));
      estado = bien(estado);
    }
    expect(orden).toEqual(['inflarse', 'chirriar', 'inflarse', 'aflojarse']);
    expect(estado.resultado).toBe('victoria');
  });

  it('solo se da la vuelta una vez, aunque se rompa la cadena', () => {
    let estado = bien(bien(iniciarCombate(VUELTA, { invierteEn: 2 })));
    expect(estado.sentido).toBe(-1);
    const error = actual(estado) === 'inflarse' ? 'tensar' : 'golpear';
    estado = jugar(estado, responder(error), responder(error));
    expect(estado).toMatchObject({ cadena: 0, sentido: -1 });
    estado = bien(bien(estado));
    expect(estado).toMatchObject({ cadena: 2, sentido: -1 });
  });

  it('avisa con un evento propio', () => {
    const uno = bien(iniciarCombate(VUELTA, { invierteEn: 2 }));
    const { eventos } = aplicarAccion(uno, responder('silenciar'));
    expect(eventos.map(({ tipo }) => tipo)).toContain('patronInvertido');
  });

  it('si la Guardiana está en calma, el patrón no cambia', () => {
    const estado = bien(bien(iniciarCombate(VUELTA, { invierteEn: 2, calma: true })));
    expect(estado.sentido).toBe(1);
  });
});

describe('ayudas de las decisiones', () => {
  it('Zancuda para el primer golpe, pero la cadena se rompe igual', () => {
    const inicio = iniciarCombate(PATRON, { golpeParado: true, cadenaInicial: 1 });
    const primero = fallar(inicio);
    expect(primero).toMatchObject({ temple: 5, cadena: 0, golpeParado: false });
    const mismoTurno = fallar(primero);
    expect(mismoTurno.temple).toBe(5);
    expect(fallar(mismoTurno).temple).toBe(4);
  });

  it('el órgano da la primera nota y los vecinos ayudan a escuchar', () => {
    expect(iniciarCombate(PATRON, { cadenaInicial: 1 }).cadena).toBe(1);
    expect(iniciarCombate(PATRON, { escuchasExtra: 2 }).escuchas).toBe(6);
  });
});
