import { describe, expect, it } from 'vitest';
import {
  DECISIONES,
  HECHOS,
  ONDAS_GALERIA,
  ORDEN_TUBOS,
  ORDEN_VALVULAS,
  PANTALLAS,
  type Decision,
  type Tubo,
} from '../src/datos/aventura';
import {
  BALANZA_INICIAL,
  moverBalanza,
  type AccionBalanza,
  type EstadoBalanza,
} from '../src/logica/balanza';
import {
  AGUJAS_INICIALES,
  enVerde,
  moverPalanca,
  PALANCA_OXIDADA,
  type Agujas,
} from '../src/logica/caldera';
import {
  completar,
  decidir,
  desenlace,
  FINALES,
  guardar,
  hecho,
  hayPaso,
  herramientas,
  irA,
  leer,
  nuevaPartida,
  objetos,
  pendientes,
  pista,
  puedeEntrar,
  toca,
  tocaDecidir,
  vecinas,
  type Partida,
} from '../src/logica/partida';
import { tocarEnOrden } from '../src/logica/secuencia';

/** Hace todo lo que se pueda en la pantalla actual, sin decidir. */
const hacer = (partida: Partida, ...hechos: Parameters<typeof completar>[1][]): Partida =>
  hechos.reduce((actual, cual) => {
    expect(toca(actual, cual), cual).toBe(true);
    return completar(actual, cual);
  }, partida);

const porDecidir = (): Partida =>
  hacer(irA(hacer(nuevaPartida(), 'tela', 'tubos'), 'taller'), 'cajon', 'carcoma');
const enGaleria = (carcoma: 'seQueda' | 'acompana'): Partida =>
  irA(decidir(porDecidir(), 'carcoma', carcoma), 'galeria');

/** Todas las partidas a las que se puede llegar, sin contar en qué pantalla se está. */
function todas(): readonly Partida[] {
  const clave = (p: Partida): string =>
    JSON.stringify([[...p.hechos].sort(), p.carcoma, p.zancuda, p.vapor, p.nido]);
  const inicio = nuevaPartida();
  const vistas = new Map([[clave(inicio), inicio]]);
  for (const partida of vistas.values()) {
    const siguientes = [
      ...HECHOS.filter((cual) => toca(partida, cual)).map((cual) => completar(partida, cual)),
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
const PARTIDAS = todas();

describe('puzle 1', () => {
  const tocarTodos = (tubos: readonly Tubo[]): string[] => {
    let aciertos = 0;
    return tubos.map((tubo) => {
      const paso = tocarEnOrden(ORDEN_TUBOS, aciertos, tubo);
      aciertos = paso.aciertos;
      return paso.resultado;
    });
  };

  it('se resuelve con mediano, corto y largo', () => {
    expect(tocarTodos(['mediano', 'corto', 'largo'])).toEqual(['sigue', 'sigue', 'resuelto']);
  });

  it('ningún otro orden lo resuelve', () => {
    const tubos: readonly Tubo[] = ['corto', 'mediano', 'largo'];
    const ordenes = tubos.flatMap((a) => tubos.flatMap((b) => tubos.map((d) => [a, b, d])));
    const validos = ordenes.filter((orden) => tocarTodos(orden).includes('resuelto'));
    expect(validos).toEqual([ORDEN_TUBOS]);
  });

  it('tras fallar se puede volver a intentar desde el principio', () => {
    expect(tocarTodos(['mediano', 'largo', 'mediano', 'corto', 'largo'])).toEqual([
      'sigue',
      'fallo',
      'sigue',
      'sigue',
      'resuelto',
    ]);
  });
});

describe('puzle 2', () => {
  it('las válvulas van de menos a más ondas: cuarto, primero y tercero', () => {
    const conOndas = ONDAS_GALERIA.map((_, i) => i).filter((i) => ONDAS_GALERIA[i]! > 0);
    const orden = conOndas.sort((a, b) => ONDAS_GALERIA[a]! - ONDAS_GALERIA[b]!);
    expect(ORDEN_VALVULAS).toEqual(orden);
    expect(ORDEN_VALVULAS).toEqual([3, 0, 2]);
  });
});

describe('puzle 3', () => {
  const mover = (...acciones: AccionBalanza[]): string[] => {
    let estado: EstadoBalanza = BALANZA_INICIAL;
    return acciones.map((accion) => {
      const paso = moverBalanza(estado, accion);
      estado = paso.estado;
      return paso.efecto;
    });
  };

  it('se resuelve soplando, subiendo al plato y volviendo a soplar', () => {
    expect(mover('soplar', 'subir', 'soplar')).toEqual(['cruza', 'sube', 'elevado']);
  });

  it('no hay otra solución de tres pasos ni una más corta', () => {
    const acciones: readonly AccionBalanza[] = ['soplar', 'subir', 'bajar'];
    const tres = acciones.flatMap((a) => acciones.flatMap((b) => acciones.map((d) => [a, b, d])));
    const validas = tres.filter((camino) => mover(...camino).includes('elevado'));
    expect(validas).toEqual([['soplar', 'subir', 'soplar']]);
  });

  it('no se puede quedar atascado', () => {
    expect(mover('subir', 'soplar', 'soplar', 'soplar', 'subir', 'bajar', 'subir', 'soplar')).toEqual(
      ['alto', 'cruza', 'cruza', 'cruza', 'sube', 'baja', 'sube', 'elevado'],
    );
  });
});

describe('puzle 4', () => {
  const tirar = (...palancas: number[]): Agujas =>
    palancas.reduce((agujas, palanca) => moverPalanca(agujas, palanca), AGUJAS_INICIALES);

  /** Pulsaciones mínimas para dejarlo en verde, o null si no se puede. */
  const minimo = (palancas: readonly number[]): number | null => {
    const vistas = new Map([[String(AGUJAS_INICIALES), { agujas: AGUJAS_INICIALES, pasos: 0 }]]);
    for (const { agujas, pasos } of vistas.values()) {
      if (enVerde(agujas)) return pasos;
      for (const palanca of palancas) {
        const nuevas = moverPalanca(agujas, palanca);
        if (!vistas.has(String(nuevas))) {
          vistas.set(String(nuevas), { agujas: nuevas, pasos: pasos + 1 });
        }
      }
    }
    return null;
  };

  it('se resuelve en cuatro tirones, en cualquier orden', () => {
    expect(minimo([0, 1, 2])).toBe(4);
    expect(enVerde(tirar(0, 1, 1, 2))).toBe(true);
    expect(enVerde(tirar(2, 1, 0, 1))).toBe(true);
  });

  it('no se puede resolver sin engrasar la palanca oxidada', () => {
    expect(minimo([0, 1, 2].filter((palanca) => palanca !== PALANCA_OXIDADA))).toBeNull();
  });
});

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
  });

  it('la caldera y Zancuda se pueden hacer en cualquier orden', () => {
    const conFuelle = hacer(enGaleria('acompana'), 'galeria', 'valvulas', 'jaula');
    expect(toca(conFuelle, 'caldera') && toca(conFuelle, 'balanza')).toBe(true);
    const zancudaAntes = hacer(conFuelle, 'balanza', 'zancuda');
    expect(toca(zancudaAntes, 'caldera')).toBe(true);
    const calderaAntes = hacer(conFuelle, 'aceitera', 'caldera', 'palanca', 'presion');
    expect(toca(calderaAntes, 'balanza')).toBe(true);
  });

  it('el vapor decide por dónde se sube al desván', () => {
    for (const partida of PARTIDAS) {
      expect(hayPaso(partida, 'galeria', 'desvan')).toBe(partida.vapor === 'casas');
      expect(hayPaso(partida, 'sotano', 'desvan')).toBe(partida.vapor === 'organo');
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

  it('no deja entrar en una pantalla sin camino', () => {
    expect(irA(nuevaPartida(), 'taller').pantalla).toBe('llegada');
    expect(irA(porDecidir(), 'galeria').pantalla).toBe('taller');
  });
});

describe('partida', () => {
  it('desde cualquier situación se puede llegar al final', () => {
    // Quedarse sin nada pendiente solo puede significar que se ha terminado.
    for (const partida of PARTIDAS) {
      const quedan = pendientes(partida);
      expect(quedan.length === 0).toBe(hecho(partida, 'final'));
    }
  });

  it('todas las combinaciones de decisiones llegan a un final, y se ven los tres', () => {
    const acabadas = PARTIDAS.filter((p) => hecho(p, 'final'));
    const caminos = new Set(acabadas.map((p) => [p.carcoma, p.zancuda, p.vapor, p.nido].join()));
    expect(caminos.size).toBe(2 * 2 * 2 * 3);
    expect(new Set(acabadas.map(desenlace))).toEqual(new Set(FINALES));
  });

  it('el nido y los compañeros deciden el final', () => {
    const base = { ...nuevaPartida(), carcoma: 'seQueda', zancuda: 'acompana' } as const;
    expect(desenlace({ ...base, nido: 'campana' })).toBe('concierto');
    expect(desenlace({ ...base, nido: 'viaje' })).toBe('banda');
    expect(desenlace({ ...base, nido: 'tubo' })).toBe('silencio');
  });

  it('cada objeto se consigue en una zona, se gasta en otra y no se pierde antes', () => {
    const galeria = enGaleria('seQueda');
    expect(objetos(galeria)).toEqual([]);
    const cargado = hacer(galeria, 'aceitera', 'ascua');
    expect(objetos(cargado)).toEqual(['aceitera', 'ascua']);
    expect(objetos(hacer(cargado, 'caldera'))).toEqual(['aceitera']);
    expect(objetos(hacer(cargado, 'caldera', 'palanca'))).toEqual([]);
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
    const tubos = hacer(nuevaPartida(), 'tela');
    expect(pista(nuevaPartida(), 0)).toEqual(['tela']);
    expect(pista(tubos, 0)).toEqual(['pajaro']);
    expect(pista(tubos, 1)).toEqual(ORDEN_TUBOS);
    expect(pista(tubos, 9)).toEqual(ORDEN_TUBOS);
  });

  it('si aquí no queda nada, señalan el camino hacia lo pendiente', () => {
    expect(pista(irA(porDecidir(), 'llegada'), 0)).toEqual(['derecha', 'carcoma']);
    const sotano = irA(enGaleria('seQueda'), 'sotano');
    expect(pista(sotano, 0)[0]).toBe('arriba');
  });

  it('nunca faltan mientras quede algo por hacer', () => {
    for (const partida of PARTIDAS) {
      if (hecho(partida, 'final')) continue;
      for (const pantalla of PANTALLAS) {
        const aqui = irA(partida, pantalla);
        if (aqui.pantalla === pantalla) expect(pista(aqui, 0).length).toBeGreaterThan(0);
      }
    }
  });
});

describe('guardado', () => {
  it('recupera la misma partida en cualquier situación', () => {
    for (const partida of PARTIDAS) expect(leer(guardar(partida))).toEqual(partida);
  });

  it('continúa las partidas de las versiones lineales', () => {
    const fase2 = '{"version":1,"pantalla":"taller","etapa":"galeria","carcoma":"acompana"}';
    expect(leer(fase2)).toMatchObject({ pantalla: 'taller', carcoma: 'acompana', zancuda: null });
    const fase3 =
      '{"version":1,"pantalla":"puente","etapa":"camara","carcoma":"seQueda","zancuda":"acompana"}';
    const partida = leer(fase3)!;
    expect(partida).toMatchObject({ pantalla: 'puente', carcoma: 'seQueda', zancuda: 'acompana' });
    expect(herramientas(partida)).toEqual(['diapason', 'fuelle']);
    expect(toca(partida, 'ascua')).toBe(true);
  });

  it.each([
    null,
    '',
    'roto{',
    'null',
    '7',
    '{}',
    '{"version":0,"pantalla":"llegada","etapa":"tela","carcoma":null}',
    '{"version":1,"pantalla":"luna","etapa":"tela","carcoma":null}',
    '{"version":1,"pantalla":"taller","etapa":"tela","carcoma":null}',
    '{"version":1,"pantalla":"taller","etapa":"nada","carcoma":null}',
    '{"version":2,"pantalla":"llegada","hechos":["tubos"]}',
    '{"version":2,"pantalla":"camara","hechos":["tela"]}',
    '{"version":2,"pantalla":"llegada","hechos":["tela","tela"]}',
    '{"version":2,"pantalla":"llegada"}',
  ])('descarta un guardado que no sirve: %s', (texto) => {
    expect(leer(texto)).toBeNull();
  });
});
