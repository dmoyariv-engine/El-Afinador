import { describe, expect, it } from 'vitest';
import { TROMPETON, type Punto } from '../src/datos/criaturas';
import {
  CAPAS,
  COLADA,
  fundida,
  iniciarColada,
  METALES,
  moverColada,
  planColada,
  type EstadoColada,
} from '../src/logica/colada';
import {
  iniciarPatio,
  moverPatio,
  PATIO,
  planPatio,
  PLATILLOS,
  type EstadoPatio,
} from '../src/logica/embestida';
import {
  alumbrar,
  colocar,
  girarPieza,
  senal,
  soluciones,
  TORRE,
  torreVacia,
} from '../src/logica/espejos';
import {
  atrapado,
  iniciarPalomar,
  moverPalomar,
  PALOMAR,
  planPalomar,
  puedeTapar,
  type AccionPalomar,
} from '../src/logica/palomar';
import {
  accionesRebote,
  casillasLibres,
  esSuelo,
  gritoDesde,
  iniciarRebote,
  moverRebote,
  planRebote,
  puedeGirar,
  puedeIr,
  puedeLlamarEnRebote,
  puedeUsarEnRebote,
  tarima,
  type AccionRebote,
  type EstadoRebote,
} from '../src/logica/rebote';
import {
  contestacion,
  contestados,
  HONDO,
  nota,
  pistonesPara,
  SALUDO,
  TOQUES,
  TOQUES_INICIALES,
  tocarCorneta,
  type EstadoToques,
} from '../src/logica/toques';
import {
  accionesViento,
  ADARVE,
  alOtroLado,
  iniciarViento,
  moverViento,
  planViento,
  soplan,
  type AyudasViento,
} from '../src/logica/viento';
import { alcanzables } from './util/alcanzables';

describe('adarve: cruzar entre bocanadas', () => {
  const con = (ayudas: Partial<AyudasViento>): AyudasViento => ({
    aguante: false,
    carcoma: false,
    bostezo: false,
    ...ayudas,
  });

  it.each([con({}), con({ aguante: true }), con({ carcoma: true }), con({ bostezo: true })])(
    'desde cualquier paso se llega al otro lado: %j',
    (ayudas) => {
      const estados = alcanzables(iniciarViento(ayudas), (e) =>
        accionesViento(e).map((accion) => moverViento(e, accion).estado),
      );
      for (const estado of estados) expect(planViento(estado)).not.toBeNull();
    },
  );

  it('el camino más corto no sale volando ni una vez, y con ayuda es más corto', () => {
    const plan = planViento(iniciarViento())!;
    let estado = iniciarViento();
    for (const accion of plan) {
      const paso = moverViento(estado, accion);
      expect(paso.efecto).not.toBe('vuela');
      estado = paso.estado;
    }
    expect(alOtroLado(estado)).toBe(true);
    expect(plan.length).toBeGreaterThan(10);
    for (const ayudas of [con({ aguante: true }), con({ carcoma: true })]) {
      expect(planViento(iniciarViento(ayudas))!.length).toBeLessThan(plan.length - 3);
    }
    // Con Bostezo los pasos son los mismos o menos, y sobra tiempo.
    const conBostezo = planViento(iniciarViento(con({ bostezo: true })))!;
    expect(conBostezo.length).toBeLessThan(plan.length);
  });

  it('andar sin mirar no sirve', () => {
    let estado = iniciarViento();
    for (let i = 0; i < 40; i++) {
      estado = moverViento(estado, { tipo: 'andar', a: estado.sitio + 1 }).estado;
    }
    expect(alOtroLado(estado)).toBe(false);
  });

  it('el aire de una trompeta tapada sale por la de su derecha', () => {
    const estado = iniciarViento();
    expect(soplan(estado)).not.toContain(ADARVE.sordina);
    for (let compas = 0; compas < ADARVE.vuelta; compas++) {
      if (!ADARVE.soplos[1]![compas]) continue;
      expect(soplan({ ...estado, compas })).toContain(2);
      expect(soplan({ ...estado, compas, sordina: 5 })).toContain(1);
    }
  });
});

describe('palomar: llevar a Pío hasta el gorro', () => {
  const agujeros = PALOMAR.tubos.map((_, i) => i);

  it('los tubos van en los dos sentidos', () => {
    PALOMAR.tubos.forEach((tubos, de) => {
      for (const a of tubos) expect(PALOMAR.tubos[a]).toContain(de);
    });
  });

  it.each([
    ['solo', 0, false],
    ['con otra tapa', 1, false],
    ['quedándose quieto', 0, true],
  ])('se consigue desde cualquier sitio, %s', (_nombre, demas, conQuieto) => {
    const acciones: readonly AccionPalomar[] = [
      ...agujeros.map((en) => ({ tipo: 'tapa', en }) as const),
      ...(conQuieto ? agujeros.map((en) => ({ tipo: 'quieto', en }) as const) : []),
      { tipo: 'palmada' },
    ];
    const estados = alcanzables(iniciarPalomar(demas), (e) =>
      acciones.map((accion) => moverPalomar(e, accion)),
    );
    for (const estado of estados) expect(planPalomar(estado, PALOMAR, conQuieto)).not.toBeNull();
  });

  it('dando palmadas no basta, y las ayudas lo acortan', () => {
    let estado = iniciarPalomar();
    for (let i = 0; i < 40; i++) estado = moverPalomar(estado, { tipo: 'palmada' });
    expect(atrapado(estado)).toBe(false);
    const solo = planPalomar(iniciarPalomar())!.length;
    expect(solo).toBeGreaterThanOrEqual(6);
    expect(planPalomar(iniciarPalomar(1))!.length).toBeLessThan(solo);
    expect(planPalomar(iniciarPalomar(), PALOMAR, true)!.length).toBeLessThan(solo);
  });

  it('no se tapa donde está ni donde espera el gorro', () => {
    const estado = iniciarPalomar();
    expect(puedeTapar(estado, estado.pio)).toBe(false);
    expect(puedeTapar(estado, PALOMAR.gorro)).toBe(false);
  });
});

describe('patio: los toques de corneta', () => {
  it('los soldados de la muralla enseñan la regla', () => {
    for (const [llama, contesta] of SALUDO) expect(contesta).toBe(contestacion(llama));
  });

  it('siempre hay unos pistones que contestan, y son los contrarios', () => {
    let estado: EstadoToques = TOQUES_INICIALES;
    const efectos: string[] = [];
    while (!contestados(estado)) {
      const llama = TOQUES[estado.ronda]![estado.dadas]!;
      const pistones = pistonesPara(estado)!;
      expect(nota(pistones) + llama).toBe(HONDO);
      const paso = tocarCorneta(estado, pistones);
      efectos.push(paso.efecto);
      estado = paso.estado;
    }
    expect(efectos).toHaveLength(TOQUES.flat().length);
    expect(efectos.filter((efecto) => efecto === 'ronda')).toHaveLength(TOQUES.length - 1);
    expect(pistonesPara(estado)).toBeNull();
  });

  it('un fallo repite la ronda, no el diálogo entero', () => {
    const estado = { ronda: 1, dadas: 1 };
    expect(tocarCorneta(estado, [true, true, true])).toEqual({
      estado: { ronda: 1, dadas: 0 },
      efecto: 'mal',
    });
  });
});

describe('fundición: tres capas en el molde', () => {
  const volcar = METALES.map((metal) => ({ tipo: 'volcar', metal }) as const);

  it('se puede desde cualquier posición de las paletas, y sujetando una es más corto', () => {
    const estados = alcanzables<EstadoColada>(iniciarColada(), (e) =>
      volcar.map((accion) => moverColada(e, accion).estado),
    );
    for (const estado of estados) expect(planColada(estado)).not.toBeNull();
    const solo = planColada(iniciarColada())!.length;
    expect(solo).toBeGreaterThanOrEqual(7);
    expect(planColada(iniciarColada(), true)!.length).toBeLessThan(solo);
  });

  it('cada cazo pasa por paletas que cambian de lado, menos la que se sujeta', () => {
    const inicio = iniciarColada();
    const paso = moverColada(inicio, { tipo: 'volcar', metal: 'cobre' });
    paso.recorrido.forEach((i) => expect(paso.estado.derecha[i]).toBe(!COLADA.inicio[i]));
    const sujeta = moverColada(inicio, { tipo: 'sujetar', paleta: 0 }).estado;
    const otro = moverColada(sujeta, { tipo: 'volcar', metal: 'cobre' });
    expect(otro.estado.derecha[0]).toBe(COLADA.inicio[0]);
  });

  it('la capa que no toca echa a perder el molde', () => {
    let estado = iniciarColada();
    let estropeada = false;
    for (let i = 0; i < 60 && !fundida(estado); i++) {
      const paso = moverColada(estado, { tipo: 'volcar', metal: 'estano' });
      if (paso.echada === 'estropeada') {
        estropeada = true;
        expect(paso.estado.capas).toBe(0);
      }
      estado = paso.estado;
    }
    expect(estropeada).toBe(true);
    expect(fundida(estado)).toBe(false);
    expect(CAPAS).toHaveLength(3);
  });
});

describe('torre: luz en las tres ventanas', () => {
  it('hay muy pocas maneras, y con otro espejo hay más', () => {
    const formas = soluciones();
    expect(formas.length).toBeGreaterThan(0);
    expect(formas.length).toBeLessThanOrEqual(2);
    for (const forma of formas) expect(senal(forma)).toBe(true);
    const conOtro = { ...TORRE, piezas: ['espejo', 'espejo', 'prisma', 'prisma'] } as const;
    expect(soluciones(conOtro).length).toBeGreaterThan(3);
  });

  it('vacía llega a una, y la luz siempre acaba en algún sitio', () => {
    expect(alumbrar(torreVacia()).ventanas).toHaveLength(1);
    for (const soporte of TORRE.soportes.keys()) {
      const puesta = colocar(torreVacia(), 1, soporte);
      expect(alumbrar(puesta).tramos.length).toBeLessThan(30);
      expect(alumbrar(girarPieza(puesta, 1)).tramos.length).toBeLessThan(30);
    }
  });

  it('en un soporte solo cabe una pieza', () => {
    const una = colocar(torreVacia(), 0, 2);
    expect(colocar(una, 1, 2)).toBe(una);
    expect(colocar(una, 0, null)).toEqual(torreVacia());
  });
});

describe('bastión: que embista el muro', () => {
  const correr = PLATILLOS.map((hacia) => ({ tipo: 'platillo', hacia }) as const);

  it('se consigue, y con Carcoma en medio es bastante más corto', () => {
    const plan = planPatio(iniciarPatio())!;
    expect(plan.length).toBeGreaterThanOrEqual(8);
    const fin = plan.reduce((e: EstadoPatio, a) => moverPatio(e, a).estado, iniciarPatio());
    expect(fin.caido).toBe(true);
    expect(planPatio(iniciarPatio(), true)!.length).toBeLessThan(plan.length - 3);
  });

  it('nunca acaba encima de nada', () => {
    const estados = alcanzables(iniciarPatio(), (e) => correr.map((a) => moverPatio(e, a).estado));
    for (const { trompeton, cajones } of estados) {
      const todo = [trompeton, ...cajones, ...PATIO.fijos].map(String);
      expect(new Set(todo).size).toBe(todo.length);
    }
    // Casi siempre se puede seguir; si no, se vuelven a poner los cajones en su sitio.
    const atascados = estados.filter((e) => planPatio(e) === null);
    expect(atascados.length / estados.length).toBeLessThan(0.1);
  });
});

describe('combate 6: el grito de Trompetón', () => {
  const inicio = iniciarRebote(TROMPETON);
  const jugar = (estado: EstadoRebote, ...acciones: AccionRebote[]) =>
    acciones.reduce(
      (paso, accion) => {
        const siguiente = moverRebote(paso.estado, accion);
        return { estado: siguiente.estado, eventos: [...paso.eventos, ...siguiente.eventos] };
      },
      { estado, eventos: [] as ReturnType<typeof moverRebote>['eventos'][number][] },
    );
  const ESPERAR: AccionRebote = { tipo: 'esperar' };

  it('se gana sin ayuda y sin perder temple', () => {
    const plan = planRebote(inicio)!;
    const { estado } = jugar(inicio, ...plan);
    expect(estado.resultado).toBe('victoria');
    expect(estado.temple).toBe(inicio.temple);
  });

  it('desde cada tarima hay planchas que le devuelven el grito', () => {
    TROMPETON.ronda.forEach((_, compas) => {
      const alguna = Array.from({ length: 2 ** TROMPETON.planchas.length }, (__, bits) => ({
        ...inicio,
        compas,
        // Lejos, para que no estorbe.
        sitio: [5, 3] as Punto,
        giros: TROMPETON.planchas.map((___, i) => (bits >> i) & 1 ? ('sube' as const) : ('baja' as const)),
      })).some((estado) => gritoDesde(estado).alcanza === 'trompeton');
      expect(alguna, `tarima ${compas}`).toBe(true);
    });
  });

  it('un grito que se escapa rompe un cristal, y sin cristales quita temple', () => {
    let estado = inicio;
    for (let i = 0; i < 30 && estado.resultado === 'enCurso'; i++) {
      const antes = estado;
      const paso = moverRebote(estado, ESPERAR);
      estado = paso.estado;
      const grito = paso.eventos.find((evento) => evento.tipo === 'grita');
      if (grito?.tipo !== 'grita' || grito.grito.alcanza !== 'fuera') continue;
      if (antes.cristales > 0) expect(estado.cristales).toBe(antes.cristales - 1);
      else expect(estado.temple).toBe(antes.temple - 1);
    }
    expect(estado.resultado).toBe('derrota');
  });

  it('solo se anda por el suelo, y solo se gira la plancha que se alcanza', () => {
    expect(esSuelo(TROMPETON, TROMPETON.salida)).toBe(true);
    for (const { en } of [...TROMPETON.planchas, ...TROMPETON.ronda]) {
      expect(puedeIr(inicio, en)).toBe(false);
    }
    TROMPETON.planchas.forEach(({ en }, plancha) => {
      const lejos = Math.max(...en.map((v, eje) => Math.abs(v - inicio.sitio[eje]!)));
      expect(puedeGirar(inicio, plancha)).toBe(lejos === 1);
    });
  });

  it('el grito se lleva por delante al afinador, y con aguante la primera vez no cuenta', () => {
    const delante = (estado: EstadoRebote): EstadoRebote => {
      const { camino } = gritoDesde({ ...estado, sitio: [-9, -9] });
      return { ...estado, sitio: camino.find((en) => esSuelo(TROMPETON, en))! };
    };
    const sin = moverRebote(delante(inicio), ESPERAR);
    expect(sin.estado.temple).toBe(inicio.temple - 1);
    const fuerte = iniciarRebote(TROMPETON, { habilidades: ['aguante'] });
    const con = moverRebote(delante(fuerte), ESPERAR);
    expect(con.eventos.some(({ tipo }) => tipo === 'aguantado')).toBe(true);
    expect(con.estado.temple).toBe(fuerte.temple);
    expect(con.estado.aguante).toBe(false);
    const estatua = iniciarRebote(TROMPETON, { habilidades: ['quieto'] });
    expect(moverRebote(delante(estatua), ESPERAR).estado.temple).toBe(estatua.temple);
  });

  it('cada ayuda hace lo suyo, y solo una vez', () => {
    const estado = iniciarRebote(TROMPETON, {
      herramientas: ['diapason', 'fuelle'],
      companeros: ['carcoma', 'zancuda', 'guardiana', 'polillas'],
      habilidades: ['chispa', 'zancada'],
      impulso: true,
    });
    expect(estado.acciones).toBe(3);
    const callado = moverRebote(estado, { tipo: 'usar', herramienta: 'diapason' }).estado;
    expect(puedeUsarEnRebote(callado, 'diapason')).toBe(false);
    const sinGrito = jugar(callado, ESPERAR);
    expect(sinGrito.eventos.some(({ tipo }) => tipo === 'grita')).toBe(false);
    const plantada = moverRebote(estado, { tipo: 'plantar' }).estado;
    expect(puedeLlamarEnRebote(plantada, 'carcoma')).toBe(false);
    const [a] = casillasLibres(estado);
    expect(moverRebote(estado, { tipo: 'llevar', a: a! }).estado).toMatchObject({
      sitio: a,
      aSalvo: true,
    });
    for (const quien of ['guardiana', 'polillas'] as const) {
      const { estado: girada } = moverRebote(estado, { tipo: 'enviar', quien, plancha: 0 });
      expect(girada.giros[0]).not.toBe(estado.giros[0]);
      expect(puedeLlamarEnRebote(girada, quien)).toBe(false);
    }
    expect(accionesRebote(estado).some(({ tipo }) => tipo === 'mover')).toBe(true);
    expect(tarima(estado, 1).en).not.toEqual(tarima(estado).en);
  });
});
