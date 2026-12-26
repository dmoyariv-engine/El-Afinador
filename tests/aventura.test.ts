import { describe, expect, it } from 'vitest';
import { ONDAS_GALERIA, ORDEN_TUBOS, ORDEN_VALVULAS, type Tubo } from '../src/datos/aventura';
import {
  BALANZA_INICIAL,
  moverBalanza,
  type AccionBalanza,
  type EstadoBalanza,
} from '../src/logica/balanza';
import {
  completar,
  decidir,
  guardar,
  herramientas,
  irA,
  leer,
  nuevaPartida,
  pista,
  type Partida,
} from '../src/logica/partida';
import { tocarEnOrden } from '../src/logica/secuencia';

const enTaller = (): Partida =>
  irA(completar(completar(nuevaPartida(), 'tela'), 'tubos'), 'taller');
const porDecidir = (): Partida => completar(completar(enTaller(), 'cajon'), 'carcoma');
const enPasarela = (): Partida => {
  const galeria = irA(decidir(porDecidir(), 'carcoma', 'seQueda'), 'galeria');
  return irA(completar(completar(completar(galeria, 'galeria'), 'valvulas'), 'jaula'), 'pasarela');
};
const enPuente = (): Partida => irA(completar(enPasarela(), 'balanza'), 'puente');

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

describe('partida', () => {
  it('recorre la aventura en orden', () => {
    const decidida = decidir(completar(enPuente(), 'zancuda'), 'zancuda', 'acompana');
    expect(decidida).toEqual({
      pantalla: 'puente',
      etapa: 'camara',
      carcoma: 'seQueda',
      zancuda: 'acompana',
    });
  });

  it('gana el diapasón en el taller y el fuelle en la galería', () => {
    expect(herramientas(enTaller())).toEqual([]);
    expect(herramientas(porDecidir())).toEqual(['diapason']);
    expect(herramientas(enPasarela())).toEqual(['diapason', 'fuelle']);
  });

  it('no deja saltarse etapas ni repetir una decisión', () => {
    expect(completar(nuevaPartida(), 'carcoma')).toEqual(nuevaPartida());
    expect(decidir(enTaller(), 'carcoma', 'seQueda')).toEqual(enTaller());
    const decidida = decidir(porDecidir(), 'carcoma', 'seQueda');
    expect(decidir(decidida, 'carcoma', 'acompana')).toEqual(decidida);
  });

  it('no deja entrar en una pantalla cerrada', () => {
    expect(irA(nuevaPartida(), 'taller').pantalla).toBe('llegada');
    expect(irA(porDecidir(), 'galeria').pantalla).toBe('taller');
    expect(irA(enPasarela(), 'puente').pantalla).toBe('pasarela');
    expect(enTaller().pantalla).toBe('taller');
  });

  it('da pistas cada vez más claras y señala la salida si no queda nada que hacer', () => {
    const tubos = completar(nuevaPartida(), 'tela');
    expect(pista(nuevaPartida(), 0)).toEqual(['tela']);
    expect(pista(tubos, 0)).toEqual(['pajaro']);
    expect(pista(tubos, 1)).toEqual(ORDEN_TUBOS);
    expect(pista(tubos, 9)).toEqual(ORDEN_TUBOS);
    expect(pista(irA(enTaller(), 'llegada'), 0)).toEqual(['salida']);
    expect(pista({ ...enTaller(), pantalla: 'galeria' }, 0)).toEqual(['vuelta']);
  });
});

describe('guardado', () => {
  it('recupera la misma partida en cada etapa', () => {
    const partidas = [
      nuevaPartida(),
      enTaller(),
      porDecidir(),
      decidir(porDecidir(), 'carcoma', 'seQueda'),
      irA(decidir(porDecidir(), 'carcoma', 'acompana'), 'llegada'),
      enPasarela(),
      decidir(completar(enPuente(), 'zancuda'), 'zancuda', 'seQueda'),
    ];
    for (const partida of partidas) expect(leer(guardar(partida))).toEqual(partida);
  });

  it('continúa las partidas guardadas en la fase 2', () => {
    const antigua = '{"version":1,"pantalla":"taller","etapa":"galeria","carcoma":"acompana"}';
    expect(leer(antigua)).toEqual(decidir(porDecidir(), 'carcoma', 'acompana'));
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
    '{"version":1,"pantalla":"taller","etapa":"galeria","carcoma":null}',
    '{"version":1,"pantalla":"pasarela","etapa":"galeria","carcoma":"seQueda"}',
  ])('descarta un guardado que no sirve: %s', (texto) => {
    expect(leer(texto)).toBeNull();
  });
});
