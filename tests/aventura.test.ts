import { describe, expect, it } from 'vitest';
import {
  BARRIOS,
  DECISIONES,
  HECHOS,
  LUGAR_DE,
  ORDEN_TUBOS,
  PANTALLAS,
  type Decision,
  type Hecho,
} from '../src/datos/aventura';
import { HALLAZGOS } from '../src/datos/objetos';
import {
  afinacion,
  aprender,
  ayudas,
  candidatos,
  completar,
  decidir,
  guardar,
  hallar,
  hecho,
  hayPaso,
  herramientas,
  irA,
  leer,
  lugarDe,
  nuevaPartida,
  objetos,
  otraManera,
  pendientes,
  pista,
  porAprender,
  puedeEntrar,
  rescatar,
  sabe,
  tiene,
  toca,
  tocaDecidir,
  tocaHallar,
  vecinas,
  viajan,
  type Partida,
} from '../src/logica/partida';

/** Hace todo lo que se pueda en la pantalla actual, sin decidir. */
const hacer = (partida: Partida, ...hechos: Parameters<typeof completar>[1][]): Partida =>
  hechos.reduce((actual, cual) => {
    expect(toca(actual, cual), cual).toBe(true);
    return completar(actual, cual);
  }, partida);

const EN_LLEGADA: readonly Hecho[] = ['tela', 'fieltro', 'tubos'];
const porDecidir = (): Partida =>
  hacer(
    irA(hacer(nuevaPartida(), ...EN_LLEGADA, 'corchos', 'cesta'), 'taller'),
    'cajon',
    'carcoma',
  );
const enGaleria = (carcoma: 'seQueda' | 'acompana'): Partida =>
  irA(decidir(porDecidir(), 'carcoma', carcoma), 'galeria');

/** Todas las partidas a las que se llega desde una, sin pasar de cierto hecho ni contar la pantalla. */
function todas(inicio: Partida, hasta: Hecho): readonly Partida[] {
  const posibles = HECHOS.slice(0, HECHOS.indexOf(hasta) + 1);
  const clave = (p: Partida): string =>
    JSON.stringify([
      [...p.hechos].sort(),
      ...(Object.keys(DECISIONES) as Decision[]).map((decision) => p[decision]),
    ]);
  const vistas = new Map([[clave(inicio), inicio]]);
  for (const partida of vistas.values()) {
    const siguientes = [
      ...posibles.filter((cual) => toca(partida, cual)).map((cual) => completar(partida, cual)),
      ...(Object.keys(DECISIONES) as Decision[])
        .filter((decision) => tocaDecidir(partida, decision))
        .flatMap((decision) =>
          DECISIONES[decision].map((opcion) => decidir(partida, decision, opcion)),
        ),
    ];
    for (const siguiente of siguientes) {
      if (!vistas.has(clave(siguiente))) vistas.set(clave(siguiente), siguiente);
    }
  }
  return [...vistas.values()];
}
/** Primer barrio. */
const PARTIDAS = todas(nuevaPartida(), 'registro');
const CERRADAS = PARTIDAS.filter((p) => hecho(p, 'registro'));
/** Segundo barrio. Del primero solo le importa si Carcoma viaja con el afinador. */
const FUELLES = (['seQueda', 'acompana'] as const).flatMap((carcoma) =>
  todas(
    CERRADAS.find((p) => p.carcoma === carcoma)!,
    'aliento',
  ),
);

const TERMINADAS = FUELLES.filter((p) => hecho(p, 'aliento'));
/** Tercer barrio. Lo decidido antes solo cambia de qué maneras se resuelve cada cosa. */
const METALES = todas(TERMINADAS[0]!, 'metales');
/** El último cierre construido: ahí se queda sin nada pendiente. */
const ULTIMO: Hecho = 'metales';

describe('mapa', () => {
  it('al dejar el taller hay dos caminos, y tres al conseguir el fuelle', () => {
    const galeria = enGaleria('seQueda');
    expect(pendientes(galeria)).toEqual(expect.arrayContaining(['galeria', 'aceitera', 'ascua']));
    expect(puedeEntrar(galeria, 'sotano')).toBe(true);
    expect(puedeEntrar(galeria, 'pasarela')).toBe(false);
    const conFuelle = hacer(galeria, 'galeria', 'valvulas', 'jaula');
    expect(vecinas(conFuelle, 'galeria').map(({ pantalla }) => pantalla)).toEqual([
      'taller',
      'sotano',
      'pasarela',
    ]);
    expect(puedeEntrar(galeria, 'tejados')).toBe(true);
  });

  it('la caldera y Zancuda se pueden hacer en cualquier orden', () => {
    const conFuelle = hacer(enGaleria('acompana'), 'galeria', 'valvulas', 'jaula');
    expect(toca(conFuelle, 'caldera') && toca(conFuelle, 'balanza')).toBe(true);
    const zancudaAntes = hacer(conFuelle, 'balanza', 'farola', 'zancuda');
    expect(toca(zancudaAntes, 'caldera')).toBe(true);
    const calderaAntes = hacer(conFuelle, 'aceitera', 'caldera', 'junta', 'presion');
    expect(toca(calderaAntes, 'balanza')).toBe(true);
  });

  it('el vapor decide por dónde se sube al desván', () => {
    for (const partida of PARTIDAS) {
      expect(hayPaso(partida, 'galeria', 'desvan')).toBe(partida.vapor === 'casas');
      expect(hayPaso(partida, 'sotano', 'desvan')).toBe(partida.vapor === 'organo');
    }
  });

  it('Zancuda no está en el puente hasta que se levanta de los tejados, y al irse abre un atajo', () => {
    for (const partida of PARTIDAS) {
      if (hecho(partida, 'zancuda')) expect(hecho(partida, 'farola')).toBe(true);
      expect(hayPaso(partida, 'tejados', 'desvan')).toBe(hecho(partida, 'farola'));
    }
  });

  it('Zancuda decide por dónde se entra en la cámara', () => {
    const entradas = PARTIDAS.filter((p) => puedeEntrar(p, 'camara'));
    expect(entradas.length).toBeGreaterThan(0);
    for (const partida of entradas) {
      const [desde] = vecinas(partida, 'camara');
      expect(desde!.pantalla).toBe(partida.zancuda === 'seQueda' ? 'puente' : 'desvan');
    }
  });

  it('en Los Fuelles hay tres caminos abiertos a la vez', () => {
    const abajo = hacer(CERRADAS[0]!, 'cuerda', 'carros', 'cortina', 'farol');
    expect(vecinas(abajo, 'plaza').map(({ pantalla }) => pantalla)).toEqual([
      'pozo',
      'curtiduria',
      'entonadores',
      'mina',
    ]);
    expect(pendientes(abajo)).toEqual(expect.arrayContaining(['tapon', 'llama', 'patron']));
    for (const partida of FUELLES) {
      expect(hayPaso(partida, 'sotano', 'mina')).toBe(hecho(partida, 'llama'));
      expect(hayPaso(partida, 'mina', 'garganta')).toBe(partida.bostezo !== null);
    }
  });

  it('no deja entrar en una pantalla sin camino', () => {
    expect(irA(nuevaPartida(), 'calle').pantalla).toBe('llegada');
    expect(irA(porDecidir(), 'galeria').pantalla).toBe('taller');
  });
});

describe('partida', () => {
  it('desde cualquier situación se puede llegar al final', () => {
    // Quedarse sin nada pendiente solo puede significar que se ha terminado.
    for (const partida of [...PARTIDAS, ...FUELLES, ...METALES]) {
      const quedan = pendientes(partida);
      expect(quedan.length === 0).toBe(hecho(partida, ULTIMO));
      // Y a lo pendiente siempre se puede ir.
      for (const cual of quedan)
        expect(puedeEntrar(partida, lugarDe(partida, cual)), cual).toBe(true);
    }
  });

  it('todas las combinaciones de decisiones llegan al final', () => {
    const caminos = new Set(CERRADAS.map((p) => [p.carcoma, p.zancuda, p.vapor, p.nido].join()));
    expect(caminos.size).toBe(2 * 2 * 2 * 3);
    // Y desde cualquiera de ellas se cierran los demás, decida lo que decida.
    for (const opcion of [0, 1] as const) {
      for (const cerrada of CERRADAS) {
        let partida = cerrada;
        for (let i = 0; i < 2 * HECHOS.length && !hecho(partida, ULTIMO); i++) {
          const [cual] = pendientes(partida);
          partida =
            cual! in DECISIONES && tocaDecidir(partida, cual as Decision)
              ? decidir(partida, cual as Decision, DECISIONES[cual as Decision][opcion]!)
              : completar(partida, cual as Hecho);
        }
        expect(hecho(partida, ULTIMO)).toBe(true);
      }
    }
  });

  it('Pío se lleva el diapasón en el patio, y sin él no se afina la lengüeta', () => {
    for (const partida of METALES) {
      const robado = hecho(partida, 'robo') && !hecho(partida, 'pio');
      expect(herramientas(partida).includes('diapason')).toBe(!robado);
      if (robado) expect(toca(partida, 'lengueta')).toBe(false);
    }
  });

  it('con el morrión se entra en el patio sin corneta', () => {
    const patio = hacer(TERMINADAS[0]!, 'rafagas', 'robo');
    expect(tocaHallar(patio, 'morrion')).toBe(false);
    const quieto = porAprender(patio).reduce(aprender, patio);
    expect(pendientes(quieto)).toContain('corneta');
    const con = hallar(quieto, 'morrion');
    expect(pendientes(con)).not.toContain('corneta');
    const dentro = hacer(con, 'desfile');
    expect(tiene(dentro, 'morrion')).toBe(false);
    expect(leer(guardar(dentro))).toEqual(dentro);
  });

  it('cada objeto se consigue en una zona, se gasta en otra y no se pierde antes', () => {
    const galeria = enGaleria('seQueda');
    expect(objetos(galeria)).toEqual([]);
    const cargado = hacer(galeria, 'aceitera', 'ascua');
    expect(objetos(cargado)).toEqual(['aceitera', 'ascua']);
    expect(objetos(hacer(cargado, 'caldera'))).toEqual(['aceitera']);
    expect(objetos(hacer(cargado, 'caldera', 'junta'))).toEqual([]);
  });

  it('el ascua solo existe si Carcoma se queda en la fragua', () => {
    expect(toca(enGaleria('seQueda'), 'ascua')).toBe(true);
    expect(toca(enGaleria('seQueda'), 'caldera')).toBe(false);
    expect(toca(enGaleria('acompana'), 'ascua')).toBe(false);
    expect(toca(enGaleria('acompana'), 'caldera')).toBe(true);
  });

  it('gana el diapasón en el taller y el fuelle en la galería', () => {
    expect(herramientas(nuevaPartida())).toEqual([]);
    expect(herramientas(porDecidir())).toEqual(['diapason']);
    const conFuelle = hacer(enGaleria('seQueda'), 'galeria', 'valvulas', 'jaula');
    expect(herramientas(conFuelle)).toEqual(['diapason', 'fuelle']);
  });

  it('no deja adelantar nada ni cambiar una decisión', () => {
    expect(completar(nuevaPartida(), 'carcoma')).toEqual(nuevaPartida());
    expect(decidir(nuevaPartida(), 'carcoma', 'seQueda')).toEqual(nuevaPartida());
    const decidida = decidir(porDecidir(), 'carcoma', 'seQueda');
    expect(decidir(decidida, 'carcoma', 'acompana')).toEqual(decidida);
  });
});

describe('pistas', () => {
  it('son cada vez más claras', () => {
    const tubos = hacer(nuevaPartida(), 'tela', 'fieltro');
    expect(pista(nuevaPartida(), 0).dibujos).toEqual(['tela']);
    expect(pista(tubos, 0).dibujos).toEqual(['pajaro']);
    expect(pista(tubos, 1).dibujos).toEqual(['pajaro', ORDEN_TUBOS[0]]);
    expect(pista(tubos, 2).dibujos).toEqual(ORDEN_TUBOS);
    expect(pista(tubos, 9).dibujos).toEqual(ORDEN_TUBOS);
  });

  it('si aquí no queda nada, señalan el camino hacia lo pendiente', () => {
    expect(pista(irA(porDecidir(), 'llegada'), 0)).toEqual({
      dibujos: ['derecha', 'carcoma'],
      hacia: 'taller',
      por: 'calle',
    });
    const sotano = irA(enGaleria('seQueda'), 'sotano');
    expect(pista(sotano, 0)).toMatchObject({ por: 'galeria' });
    expect(pista(sotano, 0).dibujos[0]).toBe('arriba');
  });

  it.each([
    ['el primer barrio', PARTIDAS],
    ['Los Fuelles, con Carcoma en su taller', FUELLES.filter((p) => p.carcoma === 'seQueda')],
    ['Los Fuelles, con Carcoma de viaje', FUELLES.filter((p) => p.carcoma === 'acompana')],
    ['La Trompetería', METALES],
  ])('nunca faltan en %s mientras quede algo por hacer', (_barrio, partidas) => {
    for (const [n, partida] of partidas.entries()) {
      if (hecho(partida, ULTIMO)) continue;
      // Son muchas partidas y muchas pantallas: en cada una se prueban unas cuantas, por turnos.
      for (const pantalla of PANTALLAS.filter((_, i) => i % 6 === n % 6)) {
        const aqui = irA(partida, pantalla);
        if (aqui.pantalla === pantalla && !pista(aqui, 0).dibujos.length) expect.fail(pantalla);
      }
    }
  });
});

describe('guardado', () => {
  it('recupera la misma partida en cualquier situación', () => {
    for (const partida of [...PARTIDAS, ...FUELLES, ...METALES]) {
      expect(leer(guardar(partida))).toEqual(partida);
    }
  });

  it('una partida acabada cuando solo había un barrio sigue por el segundo', () => {
    for (const partida of CERRADAS) {
      const antigua = JSON.stringify({
        ...(JSON.parse(guardar(partida)) as object),
        hechos: partida.hechos.map((cual) => (cual === 'registro' ? 'final' : cual)),
        polillas: undefined,
        bostezo: undefined,
      });
      expect(leer(antigua)).toEqual(partida);
      expect(puedeEntrar(leer(antigua)!, 'pozo')).toBe(true);
    }
  });

  it('de una partida con cosas que no conoce salva todo lo demás', () => {
    for (const partida of FUELLES.filter((_, i) => i % 40 === 0)) {
      const rara = JSON.stringify({
        ...(JSON.parse(guardar(partida)) as object),
        version: 9,
        pantalla: 'azotea',
        hechos: ['ascensor', ...partida.hechos],
      });
      expect(leer(rara)).toBeNull();
      const salvada = rescatar(rara)!;
      expect([...salvada.hechos].sort()).toEqual([...partida.hechos].sort());
      expect(salvada.visitadas).toContain(salvada.pantalla);
    }
    for (const nada of [null, '', 'roto{', '7', 'null', '{}', '{"hechos":[]}']) {
      expect(rescatar(nada)).toBeNull();
    }
  });

  it.each([
    null,
    '',
    'roto{',
    'null',
    '7',
    '{}',
    '{"version":1,"pantalla":"llegada","etapa":"tela","carcoma":null}',
    '{"version":2,"pantalla":"llegada","hechos":["tela"]}',
    '{"version":3,"pantalla":"llegada","hechos":["tubos"]}',
    '{"version":3,"pantalla":"camara","hechos":["tela"]}',
    '{"version":3,"pantalla":"luna","hechos":["tela"]}',
    '{"version":3,"pantalla":"llegada","hechos":["tela","tela"]}',
    '{"version":3,"pantalla":"llegada"}',
  ])('descarta un guardado que no sirve: %s', (texto) => {
    expect(leer(texto)).toBeNull();
  });
});

describe('lo que cambia según lo hecho', () => {
  it('el remiendo se le cose a Carcoma donde esté: acude dos veces, o manda otro fuelle', () => {
    for (const partida of FUELLES.filter((p) => hecho(p, 'remiendo'))) {
      expect(lugarDe(partida, 'remiendo')).toBe(
        partida.carcoma === 'acompana' ? 'curtiduria' : 'taller',
      );
      const acompana = partida.carcoma === 'acompana';
      const { herramientas, companeros } = ayudas(partida);
      expect(herramientas.filter((h) => h === 'fuelle')).toHaveLength(acompana ? 1 : 2);
      expect(companeros.filter((quien) => quien === 'carcoma')).toHaveLength(acompana ? 2 : 0);
    }
  });

  it('solo se elige entre quienes hacen algo en ese combate, y entran los elegidos', () => {
    for (const partida of METALES) {
      const viajeros = viajan(partida);
      expect(candidatos(partida, 'carcoma')).toEqual([]);
      for (const quien of candidatos(partida, 'trompeton')) expect(viajeros).toContain(quien);
      if (!viajeros.includes('zancuda') || !viajeros.includes('carcoma')) continue;
      expect(new Set(ayudas(partida, ['zancuda']).companeros)).toEqual(new Set(['zancuda']));
      expect(ayudas(partida, []).companeros).toEqual([]);
    }
  });

  it('cada barrio se afina por separado', () => {
    for (const { cierre, pantallas } of BARRIOS) {
      const lista = [...PARTIDAS, ...FUELLES, ...METALES].filter((p) => hecho(p, cierre));
      const todo = lista.reduce((a, b) => (b.hechos.length > a.hechos.length ? b : a));
      expect(afinacion(irA(todo, pantallas[0]!))).toBeGreaterThan(0.8);
    }
    expect(afinacion(irA(CERRADAS[0]!, 'pozo'))).toBe(0);
  });
});

describe('lo aprendido y lo encontrado', () => {
  const aprenderTodo = (partida: Partida): Partida =>
    porAprender(partida).reduce(aprender, partida);

  it('cada criatura afinada enseña una habilidad, y solo una vez', () => {
    const partida = porDecidir();
    expect(porAprender(nuevaPartida())).toEqual([]);
    expect(aprender(nuevaPartida(), 'oreja')).toEqual(nuevaPartida());
    expect(porAprender(partida)).toEqual(['oreja']);
    const conOreja = aprender(partida, 'oreja');
    expect(sabe(conOreja, 'oreja')).toBe(true);
    expect(porAprender(conOreja)).toEqual([]);
    expect(ayudas(conOreja).habilidades).toEqual(['oreja']);
  });

  it('lo aprendido y lo encontrado se guarda', () => {
    for (const partida of FUELLES) {
      const lista = aprenderTodo(partida);
      const todo = HALLAZGOS.reduce(hallar, lista);
      expect(leer(guardar(todo))).toEqual(todo);
    }
  });

  it('una partida de antes da por aprendido todo menos lo último, que se lo enseñan al volver', () => {
    const { habilidades: _, hallazgos: __, ...vieja } = CERRADAS[0]!;
    const leida = leer(JSON.stringify({ version: 3, ...vieja }))!;
    expect(leida.habilidades).toEqual(['oreja', 'zancada']);
    expect(porAprender(leida)).toEqual(['quieto']);
    expect(leida.hallazgos).toEqual([]);
  });

  it('un hallazgo sale solo con su decisión o su habilidad, y mientras sirva', () => {
    for (const cruda of [...PARTIDAS, ...FUELLES]) {
      const partida = aprenderTodo(cruda);
      expect(tocaHallar(partida, 'hierro')).toBe(
        partida.carcoma === 'seQueda' && !hecho(partida, 'carros'),
      );
      expect(tocaHallar(partida, 'pano')).toBe(
        partida.nido === 'campana' && !hecho(partida, 'parche'),
      );
      expect(tocaHallar(cruda, 'aceite')).toBe(false);
      for (const cual of HALLAZGOS) {
        const con = hallar(partida, cual);
        expect(tiene(con, cual)).toBe(tocaHallar(partida, cual));
        expect(tocaHallar(con, cual)).toBe(false);
      }
    }
  });

  it('quien viaja es quien se decidió que viajara', () => {
    for (const partida of FUELLES) {
      const con = viajan(partida);
      expect(con.includes('carcoma')).toBe(partida.carcoma === 'acompana');
      expect(con.includes('zancuda')).toBe(partida.zancuda === 'acompana');
      expect(con.includes('guardiana')).toBe(partida.nido === 'viaje');
      expect(con.includes('polillas')).toBe(partida.polillas === 'acompana');
    }
  });

  it('en todas las partidas hay algún puzle que se puede resolver de otra manera', () => {
    const cuantas = CERRADAS.map((cruda) => {
      let partida = irA(aprenderTodo(cruda), 'pozo');
      const formas = new Set<Hecho>();
      for (;;) {
        const sigue = pendientes(partida).filter((cual): cual is Hecho => cual in LUGAR_DE);
        for (const cual of sigue) if (otraManera(partida, cual).length) formas.add(cual);
        const hechas = HECHOS.filter((cual) => sigue.includes(cual));
        const decision = tocaDecidir(partida, 'polillas')
          ? decidir(partida, 'polillas', 'acompana')
          : tocaDecidir(partida, 'bostezo')
            ? decidir(partida, 'bostezo', DECISIONES.bostezo[0])
            : partida;
        const siguiente = aprenderTodo(hechas.reduce(completar, decision));
        if (siguiente === partida) break;
        partida = siguiente;
      }
      return formas.size;
    });
    expect(Math.min(...cuantas)).toBeGreaterThanOrEqual(5);
  });

  it('un compañero suple lo que ya no hace falta buscar', () => {
    const con = enGaleria('acompana');
    expect(pendientes(con)).not.toContain('aceitera');
    expect(toca(con, 'junta')).toBe(true);
    const sin = enGaleria('seQueda');
    expect(pendientes(sin)).toContain('aceitera');
    expect(toca(sin, 'junta')).toBe(false);
  });
});
