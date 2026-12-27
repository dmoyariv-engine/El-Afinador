import { describe, expect, it } from 'vitest';
import {
  desnivel,
  iniciarBalanza,
  moverBalanza,
  PESAS,
  planBalanza,
  type AccionBalanza,
} from '../src/logica/balanza';
import {
  iniciarCarros,
  juntas,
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
  moverColumnas,
  planColumnas,
  VIAJES,
  type AccionColumnas,
  type EstadoColumnas,
} from '../src/logica/columnas';
import {
  chispear,
  contagiado,
  contagios,
  GARGANTA,
  huecos,
  planContagio,
  ve,
} from '../src/logica/contagio';
import { CORTE_INICIAL, cortado, dePano, PIEL, poner, soluciones } from '../src/logica/cuero';
import {
  cercanas,
  entrarEnMina,
  esSalto,
  HUNDIDA,
  LUZ_CON_GUARDIANA,
  moverMina,
  planMina,
  SIN_AYUDAS,
  velasLibres,
  type AccionMina,
  type AyudasMina,
} from '../src/logica/mina';
import {
  iniciarPozo,
  LAMPARAS,
  moverPozo,
  planPozo,
  type AccionPozo,
  type AyudasPozo,
  type EstadoPozo,
} from '../src/logica/pozo';
import { alcanzables } from './util/alcanzables';

/** Lo que abren las decisiones y las habilidades: cada camino se puede terminar, y sin atascos. */
describe('balanza: Carcoma de contrapeso y la cuña de hierro', () => {
  const lados = ['suelo', 'izquierda', 'derecha'] as const;
  const acciones: readonly AccionBalanza[] = [
    ...PESAS.map((_, pesa) => ({ tipo: 'coger', pesa }) as const),
    ...lados.map((en) => ({ tipo: 'dejar', en }) as const),
    ...lados.map((en) => ({ tipo: 'carcoma', en }) as const),
    { tipo: 'soplar' },
    { tipo: 'subir' },
    { tipo: 'bajar' },
  ];

  for (const con of [
    { carcoma: true, hierro: false },
    { carcoma: false, hierro: true },
  ]) {
    it(`se resuelve sin atascos con ${con.carcoma ? 'Carcoma' : 'el hierro'}`, () => {
      const inicio = iniciarBalanza(con);
      const plan = planBalanza(inicio)!;
      expect(plan.length).toBeLessThanOrEqual(7);
      const estados = alcanzables(inicio, (e) => acciones.map((a) => moverBalanza(e, a).estado));
      for (const estado of estados) expect(planBalanza(estado)).not.toBeNull();
    });
  }

  it('Carcoma salta al plato que le digan, aunque esté arriba, y lo hace bajar', () => {
    const inicio = iniciarBalanza({ carcoma: true, hierro: false });
    const antes = desnivel(inicio);
    const { estado } = moverBalanza(inicio, { tipo: 'carcoma', en: 'izquierda' });
    expect(desnivel(estado)).toBeLessThan(antes);
    // Sin ella no hay a quién mandar.
    const sola = iniciarBalanza({ carcoma: false, hierro: false });
    expect(moverBalanza(sola, { tipo: 'carcoma', en: 'izquierda' }).estado).toBe(sola);
  });
});

describe('pozo: aceite, Guardiana y brisa', () => {
  const acciones: readonly AccionPozo[] = [
    ...LAMPARAS.flatMap((_, lampara) => [
      { tipo: 'avivar', lampara } as const,
      { tipo: 'avivar', lampara, aceite: true } as const,
    ]),
    { tipo: 'farol' },
    { tipo: 'bajar' },
  ];
  const riesgo = (ayudas: AyudasPozo): number => {
    const estados = alcanzables<EstadoPozo>(iniciarPozo(ayudas), (e) =>
      acciones.filter((a) => a.tipo !== 'avivar' || !a.aceite).map((a) => moverPozo(e, a).estado),
    );
    const efectos = estados.flatMap((e) => acciones.map((a) => moverPozo(e, a).efecto));
    return efectos.filter((efecto) => efecto === 'comida').length / efectos.length;
  };

  it('desde cualquier situación se llega abajo', () => {
    for (const ayudas of [
      { brisa: false, farol: 0 },
      { brisa: true, farol: 0 },
      { brisa: false, farol: 2 },
    ]) {
      const estados = alcanzables<EstadoPozo>(iniciarPozo(ayudas), (e) =>
        acciones.map((a) => moverPozo(e, a).estado),
      );
      for (const estado of estados) expect(planPozo(estado)).not.toBeNull();
    }
  });

  it('una lámpara llena de aceite ya no se apaga', () => {
    const llenas = LAMPARAS.map((_, lampara): AccionPozo => ({
      tipo: 'avivar',
      lampara,
      aceite: true,
    }));
    const estado = [...llenas, llenas[0]!].reduce(
      (e: EstadoPozo, a) => moverPozo(e, a).estado,
      iniciarPozo(),
    );
    expect(estado.encendidas).toHaveLength(LAMPARAS.length);
  });

  it('la Guardiana alumbra un piso, y las polillas no se mueven', () => {
    const inicio = iniciarPozo({ brisa: false, farol: 1 });
    const { estado, efecto } = moverPozo(inicio, { tipo: 'farol' });
    expect(efecto).toBe('alumbra');
    expect(estado.encendidas).toEqual(inicio.encendidas);
    expect(moverPozo(estado, { tipo: 'bajar' })).toMatchObject({
      efecto: 'baja',
      estado: { cesta: 1, alumbrado: false, farol: 0 },
    });
    expect(moverPozo(iniciarPozo(), { tipo: 'farol' }).efecto).toBe('nada');
  });

  it('con el aire del tubo mudo se tropieza bastante menos', () => {
    const sin = riesgo({ brisa: false, farol: 0 });
    expect(riesgo({ brisa: true, farol: 0 })).toBeLessThan(sin / 2);
  });
});

describe('plaza: frenar y clavar', () => {
  const todas: readonly AccionCarros[] = [
    { tipo: 'respirar' },
    ...PLAZA.grietas.map((grieta) => ({ tipo: 'cuna', grieta }) as const),
    ...PLAZA.carros.map((_, carro) => ({ tipo: 'frenar', carro }) as const),
    ...juntas(PLAZA).map((junta) => ({ tipo: 'hierro', junta }) as const),
  ];

  it('con ayuda es bastante más corto, y nunca se atasca', () => {
    const sola = planCarros(iniciarCarros())!.length;
    for (const ayudas of [
      { carcoma: true, hierro: false },
      { carcoma: false, hierro: true },
    ]) {
      const inicio = iniciarCarros(ayudas);
      const plan = planCarros(inicio)!;
      expect(plan.length).toBeLessThan(sola - 3);
      expect(pisadas(plan.reduce(moverCarros, inicio))).toBe(true);
      const estados = alcanzables<EstadoCarros>(inicio, (e) => todas.map((a) => moverCarros(e, a)));
      for (const estado of estados) expect(planCarros(estado)).not.toBeNull();
    }
  });

  it('sin Carcoma ni hierro, pedirlo no hace nada', () => {
    const inicio = iniciarCarros();
    expect(moverCarros(inicio, { tipo: 'frenar', carro: 0 })).toBe(inicio);
    expect(moverCarros(inicio, { tipo: 'hierro', junta: 0 })).toBe(inicio);
  });

  it('el carro que sujeta Carcoma no rueda, y en una junta solo cabe una cuña', () => {
    const inicio = iniciarCarros({ carcoma: true, hierro: true });
    const frenado = moverCarros(inicio, { tipo: 'frenar', carro: 1 });
    expect(moverCarros(frenado, { tipo: 'respirar' }).carros[1]).toBe(PLAZA.carros[1]);
    const junta = PLAZA.grietas[0]!;
    const clavado = moverCarros(inicio, { tipo: 'hierro', junta });
    expect(moverCarros(clavado, { tipo: 'cuna', grieta: junta })).toBe(clavado);
    expect(moverCarros(clavado, { tipo: 'hierro', junta }).hierro).toBeNull();
  });
});

describe('curtiduría: el paño que sobró', () => {
  it('valga el patrón que valga, cortar los otros dos es más fácil', () => {
    PIEL.patrones.forEach((_, patron) => {
      const formas = soluciones(dePano(CORTE_INICIAL, patron));
      expect(formas.length).toBeGreaterThan(10);
      expect(cortado(formas[0]!)).toBe(true);
    });
  });

  it('solo da para uno, y se puede cambiar de idea', () => {
    const dos = dePano(dePano(CORTE_INICIAL, 0), 1);
    expect(dos.map(({ pano }) => pano ?? false)).toEqual([false, true, false]);
    expect(poner(dos, 1, { en: null, giro: 0 })).toEqual(CORTE_INICIAL);
  });
});

describe('aljibe: los cubos de la Aguadora', () => {
  const inicio = iniciarColumnas(true);
  const acciones: readonly AccionColumnas[] = [
    { tipo: 'respirar' },
    ...inicio.abiertas.map((_, llave) => ({ tipo: 'llave', llave }) as const),
    ...inicio.niveles.map((_, columna) => ({ tipo: 'cubo', columna }) as const),
  ];

  it('con ellos hacen falta menos pasos, y no se atasca', () => {
    const plan = planColumnas(inicio)!;
    expect(plan.length).toBeLessThan(planColumnas(iniciarColumnas())!.length - 3);
    expect(igualadas(plan.reduce(moverColumnas, inicio))).toBe(true);
    const estados = alcanzables<EstadoColumnas>(inicio, (e) =>
      acciones.map((a) => moverColumnas(e, a)),
    );
    for (let i = 0; i < estados.length; i += Math.ceil(estados.length / 60)) {
      expect(planColumnas(estados[i]!)).not.toBeNull();
    }
  });

  it('el agua va en el cubo, y devolverla a su sitio no gasta el viaje', () => {
    const llenar: AccionColumnas = { tipo: 'cubo', columna: 0 };
    const lleno = moverColumnas(inicio, llenar);
    expect(lleno).toMatchObject({ cubo: 0, viajes: VIAJES });
    expect(lleno.niveles[0]).toBe(inicio.niveles[0]! - 1);
    expect(moverColumnas(lleno, llenar)).toEqual(inicio);
    const pasado = moverColumnas(lleno, { tipo: 'cubo', columna: 1 });
    expect(pasado).toMatchObject({ cubo: null, viajes: VIAJES - 1 });
    // De una columna vacía no sale nada, y sin cubos tampoco.
    expect(moverColumnas(inicio, { tipo: 'cubo', columna: 1 })).toBe(inicio);
    expect(moverColumnas(iniciarColumnas(), llenar)).toEqual(iniciarColumnas());
  });
});

describe('mina: zancada, vecinos, Guardiana y una vela más', () => {
  const con = (ayuda: Partial<AyudasMina>): AyudasMina => ({ ...SIN_AYUDAS, ...ayuda });
  const largo = (ayudas: AyudasMina): number =>
    planMina(entrarEnMina('plaza', false, ayudas), 'faro')!.length;

  it('cada ayuda abre un camino más corto, o al menos no estorba', () => {
    const solo = largo(SIN_AYUDAS);
    expect(largo(con({ zancada: true }))).toBeLessThanOrEqual(solo - 4);
    expect(largo(con({ vecinos: true }))).toBeLessThan(solo);
    expect(largo(con({ guardiana: true }))).toBeLessThan(solo);
    expect(largo(con({ vela: true }))).toBeLessThanOrEqual(solo);
  });

  it('la galería hundida solo se pasa de una zancada', () => {
    const [a, b] = HUNDIDA;
    expect(esSalto(a, b)).toBe(true);
    expect(cercanas(a)).not.toContain(b);
    expect(cercanas(a, true)).toContain(b);
    const parado = { ...entrarEnMina('plaza'), sala: a };
    expect(moverMina(parado, { tipo: 'andar', a: b }).efecto).toBe('nada');
  });

  it('la vela de los vecinos no se gasta ni se recoge', () => {
    const inicio = entrarEnMina('plaza', false, con({ vecinos: true, vela: true }));
    expect(velasLibres(inicio)).toBe(3);
    expect(inicio.velas).toHaveLength(1);
    const andar: readonly AccionMina[] = [10, 7, 6].map((a) => ({ tipo: 'andar', a }));
    const colgada = [...andar, { tipo: 'vela' } as const].reduce(
      (e, accion) => moverMina(e, accion).estado,
      inicio,
    );
    expect(velasLibres(colgada)).toBe(2);
    const vuelta = [7, 10, 8].reduce((e, a) => moverMina(e, { tipo: 'andar', a }).estado, colgada);
    expect(vuelta.velas).toEqual(inicio.velas);
  });

  it('con la Guardiana el farol dura más', () => {
    expect(entrarEnMina('plaza', false, con({ guardiana: true })).luz).toBe(LUZ_CON_GUARDIANA);
  });
});

describe('garganta: chispa y polvo', () => {
  it('una chispa vuelve hacia ella a todos los que la ven, y a nadie más', () => {
    const aguadora = GARGANTA.vecinos.findIndex(({ quien }) => quien === 'aguadora');
    const corcho = GARGANTA.vecinos.findIndex(({ quien }) => quien === 'corcho');
    const miradas = chispear(GARGANTA, GARGANTA.miradas, GARGANTA.vecinos[aguadora]!.en);
    expect(ve(GARGANTA, corcho, miradas[corcho]!)).toBe(aguadora);
    expect(miradas[aguadora]).toBe(GARGANTA.miradas[aguadora]);
    const giran = miradas.filter((mirada, i) => mirada !== GARGANTA.miradas[i]);
    expect(giran.length).toBeGreaterThan(1);
  });

  it('con chispas se coloca a todo el mundo en la mitad de toques', () => {
    // La cadena buena, a base de chispas: solo hay que girar a mano a quien no se vuelve solo.
    const [meta] = contagios(GARGANTA);
    let miradas = GARGANTA.miradas;
    for (const quien of ['corcho', 'farolero', 'aguadora'] as const) {
      miradas = chispear(GARGANTA, miradas, GARGANTA.vecinos.find((v) => v.quien === quien)!.en);
    }
    const faltan = miradas.filter((mirada, i) => mirada !== meta![i]).length;
    expect(faltan).toBeLessThanOrEqual(4);
  });

  it('el polvo de las polillas abre más formas de despertarlo', () => {
    const solo = planContagio(GARGANTA, GARGANTA.miradas)!.length;
    const mejores = huecos(GARGANTA).filter((polvo) => {
      const datos = { ...GARGANTA, polvo };
      const plan = planContagio(datos, datos.miradas);
      return contagios(datos).length > 1 && plan !== null && plan.length < solo;
    });
    expect(mejores.length).toBeGreaterThanOrEqual(3);
    for (const hueco of huecos(GARGANTA)) {
      expect(contagiado({ ...GARGANTA, polvo: hueco }, GARGANTA.miradas)).toBe(false);
    }
  });
});
