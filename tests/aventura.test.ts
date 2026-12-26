import { describe, expect, it } from 'vitest';
import { ORDEN_TUBOS, type Tubo } from '../src/datos/aventura';
import {
  completar,
  decidir,
  guardar,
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

describe('partida', () => {
  it('recorre las pantallas 1 y 2 en orden', () => {
    expect(decidir(porDecidir(), 'acompana')).toEqual({
      pantalla: 'taller',
      etapa: 'galeria',
      carcoma: 'acompana',
    });
  });

  it('no deja saltarse etapas ni repetir una decisión', () => {
    expect(completar(nuevaPartida(), 'carcoma')).toEqual(nuevaPartida());
    expect(decidir(enTaller(), 'seQueda')).toEqual(enTaller());
    const decidida = decidir(porDecidir(), 'seQueda');
    expect(decidir(decidida, 'acompana')).toEqual(decidida);
  });

  it('no deja entrar al taller con el portón cerrado', () => {
    expect(irA(nuevaPartida(), 'taller').pantalla).toBe('llegada');
    expect(enTaller().pantalla).toBe('taller');
  });

  it('da pistas cada vez más claras y señala la salida si no queda nada que hacer', () => {
    const tubos = completar(nuevaPartida(), 'tela');
    expect(pista(nuevaPartida(), 0)).toEqual(['tela']);
    expect(pista(tubos, 0)).toEqual(['pajaro']);
    expect(pista(tubos, 1)).toEqual(ORDEN_TUBOS);
    expect(pista(tubos, 9)).toEqual(ORDEN_TUBOS);
    expect(pista(irA(enTaller(), 'llegada'), 0)).toEqual(['salida']);
  });
});

describe('guardado', () => {
  it('recupera la misma partida en cada etapa', () => {
    const partidas = [
      nuevaPartida(),
      enTaller(),
      porDecidir(),
      decidir(porDecidir(), 'seQueda'),
      irA(decidir(porDecidir(), 'acompana'), 'llegada'),
    ];
    for (const partida of partidas) expect(leer(guardar(partida))).toEqual(partida);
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
  ])('descarta un guardado que no sirve: %s', (texto) => {
    expect(leer(texto)).toBeNull();
  });
});
