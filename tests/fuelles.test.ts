import { describe, expect, it } from 'vitest';
import {
  contrario,
  cunasLibres,
  iniciarCarros,
  moverCarros,
  pisadas,
  planCarros,
  PLAZA,
  type AccionCarros,
  type EstadoCarros,
} from '../src/logica/carros';
import {
  igualadas,
  iniciarColumnas,
  LLENA,
  moverColumnas,
  NIVELES_INICIALES,
  planColumnas,
  type AccionColumnas,
  type EstadoColumnas,
} from '../src/logica/columnas';
import {
  bostezos,
  contagiado,
  contagios,
  GARGANTA,
  girarVecino,
  planContagio,
  ve,
} from '../src/logica/contagio';
import { cabe, CORTE_INICIAL, cortado, PIEL, poner, soluciones } from '../src/logica/cuero';
import {
  cercanas,
  entrarEnMina,
  LUZ,
  moverMina,
  planMina,
  puedeVela,
  SALAS,
  VELAS,
  type AccionMina,
  type EstadoMina,
} from '../src/logica/mina';
import {
  iniciarPozo,
  LAMPARAS,
  moverPozo,
  planPozo,
  type AccionPozo,
  type EstadoPozo,
} from '../src/logica/pozo';
import {
  acompasados,
  aprieta,
  HERMANOS,
  llegadas,
  mismoRitmo,
  moverRitmo,
  planRitmo,
  RITMO_INICIAL,
  type AccionRitmo,
  type EstadoRitmo,
} from '../src/logica/ritmo';
import { alcanzables } from './util/alcanzables';

const POZO_INICIAL = iniciarPozo();
const COLUMNAS_INICIALES = iniciarColumnas();

describe('pozo: la cuerda y las polillas', () => {
  const acciones: readonly AccionPozo[] = [
    ...LAMPARAS.map((_, lampara) => ({ tipo: 'avivar', lampara }) as const),
    { tipo: 'bajar' },
  ];
  const avivar = (lampara: number): AccionPozo => ({ tipo: 'avivar', lampara });
  const estados = alcanzables<EstadoPozo>(POZO_INICIAL, (e) =>
    acciones.map((accion) => moverPozo(e, accion).estado),
  );

  it('hay que adelantar las polillas a la cesta, y nunca se queda atascado', () => {
    expect(planPozo(POZO_INICIAL)!.length).toBeGreaterThanOrEqual(7);
    for (const estado of estados) expect(planPozo(estado)).not.toBeNull();
  });

  it('la cesta no baja a oscuras', () => {
    expect(moverPozo(POZO_INICIAL, { tipo: 'bajar' }).efecto).toBe('oscuro');
  });

  it('bajar hacia la luz en la que están las polillas acaba con la cuerda', () => {
    const { estado } = moverPozo(POZO_INICIAL, avivar(1));
    expect(moverPozo(estado, { tipo: 'bajar' })).toEqual({
      estado: POZO_INICIAL,
      efecto: 'comida',
    });
  });

  it('si cruzan por encima de la cesta también', () => {
    const abajo: EstadoPozo = { ...POZO_INICIAL, cesta: 2, encendidas: [2, 1] };
    expect(moverPozo(abajo, avivar(0)).efecto).toBe('comida');
    expect(moverPozo({ ...POZO_INICIAL, encendidas: [2] }, avivar(3)).efecto).toBe('avivada');
  });
});

describe('plaza: los carros', () => {
  const acciones: readonly AccionCarros[] = [
    { tipo: 'respirar' },
    ...PLAZA.grietas.map((grieta) => ({ tipo: 'cuna', grieta }) as const),
  ];
  const estados = alcanzables<EstadoCarros>(iniciarCarros(), (e) =>
    acciones.map((accion) => moverCarros(e, accion)),
  );

  it('se resuelve desde cualquier situación, y al principio hacen falta diez pasos', () => {
    expect(planCarros(iniciarCarros())).toHaveLength(10);
    for (const estado of estados) expect(planCarros(estado)).not.toBeNull();
  });

  it('sin cuñas no se puede', () => {
    const sinCunas = alcanzables(iniciarCarros(), (e) => [moverCarros(e, { tipo: 'respirar' })]);
    expect(sinCunas.some(pisadas)).toBe(false);
  });

  it('los carros nunca se pisan, ni hay más cuñas de la cuenta', () => {
    for (const estado of estados) {
      expect(new Set(estado.carros).size).toBe(PLAZA.carros.length);
      expect(cunasLibres(estado)).toBeGreaterThanOrEqual(0);
    }
  });

  it('una cuña para al carro que rueda hacia ella', () => {
    const inicio: EstadoCarros = { ...iniciarCarros(), carros: [3, 6], puestas: [1] };
    expect(moverCarros(inicio, { tipo: 'respirar' }).carros).toEqual([2, 3]);
    expect(contrario('inspira')).toBe('espira');
  });
});

describe('entonadores: el compás de los tres hermanos', () => {
  const acciones: readonly AccionRitmo[] = [
    { tipo: 'cambiar', uno: 0, otro: 1 },
    { tipo: 'cambiar', uno: 0, otro: 2 },
    { tipo: 'cambiar', uno: 1, otro: 2 },
    ...HERMANOS.map((_, hermano) => ({ tipo: 'retrasar', hermano }) as const),
  ];
  const estados = alcanzables<EstadoRitmo>(RITMO_INICIAL, (e) =>
    acciones.map((accion) => moverRitmo(e, accion)),
  );

  it('solo un reparto de las ruedas les da el mismo ritmo', () => {
    const repartos = new Set(estados.filter(mismoRitmo).map(({ ruedas }) => ruedas.join()));
    expect(repartos.size).toBe(1);
    expect(mismoRitmo(RITMO_INICIAL)).toBe(false);
  });

  it('se resuelve desde cualquier situación, y casi nunca por casualidad', () => {
    for (const estado of estados) expect(planRitmo(estado)).not.toBeNull();
    expect(estados.filter(acompasados).length / estados.length).toBeLessThan(0.01);
    expect(planRitmo(RITMO_INICIAL)!.length).toBeGreaterThanOrEqual(5);
  });

  it('acompasados, el aire de los tres llega a la vez aunque aprieten en momentos distintos', () => {
    const final = planRitmo(RITMO_INICIAL)!.reduce(moverRitmo, RITMO_INICIAL);
    expect(new Set(llegadas(final)).size).toBe(1);
    expect(new Set(final.entradas).size).toBeGreaterThan(1);
    HERMANOS.forEach((_, i) => expect(aprieta(final, i, final.entradas[i]! + 6)).toBe(true));
  });
});

describe('curtiduría: los parches', () => {
  it('solo hay una forma de cortar los tres', () => {
    expect(soluciones()).toHaveLength(1);
    expect(cortado(soluciones()[0]!)).toBe(true);
  });

  it('cada uno por separado cabe en muchos sitios: equivocarse es fácil', () => {
    PIEL.patrones.forEach((_, patron) => {
      let sitios = 0;
      for (let giro = 0; giro < 4; giro++) {
        for (let x = 0; x < PIEL.columnas; x++) {
          for (let y = 0; y < PIEL.filas; y++) {
            if (cabe(CORTE_INICIAL, patron, { en: [x, y], giro })) sitios++;
          }
        }
      }
      expect(sitios).toBeGreaterThan(8);
    });
  });

  it('un patrón puesto donde no cabe vuelve a su sitio, y uno puesto se puede quitar', () => {
    expect(poner(CORTE_INICIAL, 0, { en: [0, 1], giro: 0 })).toBe(CORTE_INICIAL);
    const [buena] = soluciones();
    const uno = poner(CORTE_INICIAL, 0, buena![0]!);
    expect(uno[0]).toEqual(buena![0]);
    expect(poner(uno, 0, { en: null, giro: 0 })).toEqual(CORTE_INICIAL);
  });
});

describe('aljibe: las cuatro columnas', () => {
  const acciones: readonly AccionColumnas[] = [
    { tipo: 'respirar' },
    ...COLUMNAS_INICIALES.abiertas.map((_, llave) => ({ tipo: 'llave', llave }) as const),
  ];
  const estados = alcanzables<EstadoColumnas>(COLUMNAS_INICIALES, (e) =>
    acciones.map((accion) => moverColumnas(e, accion)),
  );
  const agua = NIVELES_INICIALES.reduce((a, b) => a + b);

  it('el agua no se pierde ni rebosa', () => {
    for (const { niveles } of estados) {
      expect(niveles.reduce((a, b) => a + b)).toBe(agua);
      expect(niveles.every((nivel) => nivel >= 0 && nivel <= LLENA)).toBe(true);
    }
  });

  it('se puede igualar desde cualquier situación, y al principio son catorce pasos', () => {
    const plan = planColumnas(COLUMNAS_INICIALES)!;
    expect(plan).toHaveLength(14);
    expect(igualadas(plan.reduce(moverColumnas, COLUMNAS_INICIALES))).toBe(true);
    // Todas las situaciones se alcanzan entre sí: basta con probar unas cuantas.
    for (let i = 0; i < estados.length; i += Math.ceil(estados.length / 60)) {
      expect(planColumnas(estados[i]!)).not.toBeNull();
    }
  });
});

describe('mina: el farol y las polillas', () => {
  const andar = (...salas: number[]): AccionMina[] => salas.map((a) => ({ tipo: 'andar', a }));
  const recorrer = (estado: EstadoMina, acciones: readonly AccionMina[]) =>
    acciones.map((accion) => {
      const paso = moverMina(estado, accion);
      estado = paso.estado;
      return paso;
    });
  const velas = (plan: readonly AccionMina[]): number =>
    plan.filter(({ tipo }) => tipo === 'vela').length;

  it('se llega a la rueda y al faro desde las dos bocas, y siempre hacen falta velas', () => {
    for (const boca of ['plaza', 'sotano'] as const) {
      expect(velas(planMina(entrarEnMina(boca), 'rueda')!)).toBeGreaterThan(0);
      expect(velas(planMina(entrarEnMina(boca), 'faro')!)).toBe(VELAS);
    }
  });

  it('sin velas se apaga, y se vuelve a la boca por la que se entró', () => {
    const pasos = recorrer(entrarEnMina('sotano'), andar(1, 6, 9, 12));
    expect(pasos.at(-1)!.efecto).toBe('nada');
    const apagado = pasos.find(({ efecto }) => efecto === 'apagado')!;
    expect(apagado.estado).toEqual(entrarEnMina('sotano'));
  });

  it('una vela solo se cuelga de un gancho, y se recupera al salir', () => {
    SALAS.forEach(({ que }, sala) => {
      expect(puedeVela({ ...entrarEnMina('plaza'), sala })).toBe(que === 'gancho');
    });
    const ida = recorrer(entrarEnMina('sotano'), [...andar(1, 6), { tipo: 'vela' }]);
    expect(ida.at(-1)!.estado).toMatchObject({ velas: [6], luz: LUZ });
    const vuelta = recorrer(ida.at(-1)!.estado, andar(1, 0));
    expect(vuelta.at(-1)!.estado.velas).toEqual([]);
  });

  it('no se puede quedar atascado: desde cualquier sala se llega o se vuelve a la boca', () => {
    const estados = alcanzables(entrarEnMina('plaza'), (e) =>
      [{ tipo: 'vela' } as const, ...andar(...cercanas(e.sala))].map(
        (accion) => moverMina(e, accion).estado,
      ),
    );
    for (const estado of estados) {
      expect(estado.luz).toBeGreaterThanOrEqual(0);
      expect(cercanas(estado.sala).length).toBeGreaterThan(0);
    }
    expect(planMina(entrarEnMina('plaza', true), 'faro')).not.toBeNull();
  });
});

describe('garganta: el bostezo que se contagia', () => {
  it('solo una forma de colocar las miradas lo despierta', () => {
    expect(contagios(GARGANTA)).toHaveLength(1);
    expect(contagiado(GARGANTA, GARGANTA.miradas)).toBe(false);
  });

  it('las pistas llevan hasta ella', () => {
    const plan = planContagio(GARGANTA, GARGANTA.miradas)!;
    expect(plan.length).toBeGreaterThanOrEqual(10);
    expect(contagiado(GARGANTA, plan.reduce(girarVecino, GARGANTA.miradas))).toBe(true);
  });

  it('en la cadena participan todos los vecinos', () => {
    const cuando = bostezos(GARGANTA, contagios(GARGANTA)[0]!);
    expect(cuando.every((momento) => momento !== null)).toBe(true);
    expect(Math.max(...cuando.map(Number))).toBeGreaterThanOrEqual(4);
  });

  it('un pilar no deja ver, y quien no ve a nadie no bosteza', () => {
    expect(ve(GARGANTA, 0, 'arriba')).toBeNull();
    expect(ve(GARGANTA, 6, 'izquierda')).toBe('afinador');
    expect(bostezos(GARGANTA, GARGANTA.miradas).every((momento) => momento === null)).toBe(true);
  });
});
