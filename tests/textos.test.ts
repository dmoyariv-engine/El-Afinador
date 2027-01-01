import { describe, expect, it } from 'vitest';
import { BARRIOS, DECISIONES, HECHOS, type Decision } from '../src/datos/aventura';
import { OFICIOS } from '../src/datos/companeros';
import {
  APUNTE,
  BARRIO,
  DILEMAS,
  FAVORES,
  METAS,
  MISIONES,
  PRESENTACION,
  RELATO,
  SABER,
  SABIDO,
  SIN_METAS,
  textoDe,
} from '../src/datos/textos';
import { decidido, metas, mision, sabido } from '../src/logica/historia';
import {
  completar,
  hecho,
  irA,
  lugarDe,
  nuevaPartida,
  OPCIONALES,
  pendientes,
} from '../src/logica/partida';
import { todas } from './util/partidas';

const TODAS_LAS_DECISIONES = Object.keys(DECISIONES) as Decision[];
const INICIO = todas(nuevaPartida(), 'registro');
const SEGUNDO = todas(INICIO.find((p) => hecho(p, 'registro'))!, 'aliento');
const TERCERO = todas(SEGUNDO.find((p) => hecho(p, 'aliento'))!, 'metales');

/** Cada frase cabe en su sitio en un móvil, y se lee de un vistazo. */
describe('los textos son cortos', () => {
  const largo = (frases: readonly string[], maximo: number): void => {
    for (const frase of frases) expect(frase.length, frase).toBeLessThanOrEqual(maximo);
  };

  it('en las cinemáticas y en lo que se comenta al vuelo', () => {
    largo(Object.values(RELATO).flatMap((cine) => Object.values<string>(cine)), 70);
    largo([...Object.values(APUNTE), ...Object.values(SABER)], 60);
  });

  it('en las decisiones', () => {
    for (const decision of TODAS_LAS_DECISIONES) {
      largo([DILEMAS[decision].pregunta], 54);
      for (const opcion of DECISIONES[decision]) {
        const { titulo, gana, pierde, pasa, queda } = textoDe(decision, opcion);
        largo([titulo], 24);
        largo([gana, pierde], DECISIONES[decision].length > 2 ? 52 : 56);
        largo(pasa, 70);
        largo([queda], 48);
      }
    }
  });

  it('en los combates, las metas y la libreta', () => {
    largo(Object.values(PRESENTACION).flatMap(({ quien, meta }) => [quien, meta]), 64);
    largo([...METAS.map(({ texto }) => texto), SIN_METAS], 60);
    largo([...MISIONES, ...FAVORES, ...SABIDO].map(({ texto }) => texto), 60);
  });
});

describe('todo está contado', () => {
  it('cada criatura, cada barrio y cada opción', () => {
    expect(Object.keys(PRESENTACION).sort()).toEqual(Object.keys(OFICIOS).sort());
    expect(BARRIO).toHaveLength(BARRIOS.length);
    for (const decision of TODAS_LAS_DECISIONES) {
      expect(Object.keys(DILEMAS[decision].opciones).sort()).toEqual(
        [...DECISIONES[decision]].sort(),
      );
      for (const opcion of DECISIONES[decision]) {
        expect(textoDe(decision, opcion).pasa.length, `${decision}_${opcion}`).toBeGreaterThan(0);
      }
    }
  });

  it('cada cosa necesaria está en una meta, y solo en una', () => {
    const enMetas = METAS.flatMap(({ cosas }) => cosas);
    expect(new Set(enMetas).size).toBe(enMetas.length);
    for (const cual of [...HECHOS.filter((h) => !OPCIONALES.includes(h)), ...TODAS_LAS_DECISIONES]) {
      expect(enMetas, cual).toContain(cual);
    }
  });

  it('lo que no hace falta está entre los favores', () => {
    const favores = FAVORES.flatMap(({ cosas }) => cosas);
    for (const cual of OPCIONALES) expect(favores, cual).toContain(cual);
  });
});

describe('lo que se busca', () => {
  it('en cualquier situación hay una meta que se puede cumplir ya', () => {
    for (const partida of [...INICIO, ...SEGUNDO, ...TERCERO]) {
      const faltan = pendientes(partida);
      const { ahora } = metas(partida);
      if (!faltan.length) {
        expect(ahora).toBe(SIN_METAS);
        continue;
      }
      const meta = METAS.find(({ texto }) => texto === ahora);
      expect(meta?.cosas.some((cual) => faltan.includes(cual)), ahora).toBe(true);
    }
  });

  it('no salta: sigue siendo la misma en todas las pantallas', () => {
    for (const partida of [...INICIO, ...SEGUNDO, ...TERCERO]) {
      const { ahora } = metas(partida);
      for (const pantalla of partida.visitadas) {
        expect(metas({ ...partida, pantalla }).ahora).toBe(ahora);
      }
    }
  });

  it('si donde está puede hacer otra cosa, lo dice aparte', () => {
    for (const partida of [...INICIO, ...SEGUNDO, ...TERCERO]) {
      const faltan = pendientes(partida).filter((cual) => !OPCIONALES.includes(cual as never));
      for (const pantalla of new Set(faltan.map((cual) => lugarDe(partida, cual)))) {
        const alli = { ...partida, pantalla };
        const { ahora, aqui, tambien } = metas(alli);
        const meta = METAS.find(({ texto }) => texto === (aqui ?? ahora))!;
        expect(
          meta.cosas.some((cual) => faltan.includes(cual) && lugarDe(alli, cual) === pantalla),
          `${pantalla}: ${faltan.join()}`,
        ).toBe(true);
        if (aqui && partida.visitadas.includes(pantalla)) expect(tambien).toContain(aqui);
      }
    }
  });

  it('sigue con lo último que se ha empezado, mientras se pueda', () => {
    const conMetal = TERCERO.find(
      (p) => p.metal && !hecho(p, 'molde') && !hecho(p, 'senal') && hecho(p, 'desfile'),
    )!;
    const caldera = INICIO.find((p) => p.hechos.at(-1) === 'caldera' && hecho(p, 'farola'))!;
    expect(metas({ ...caldera, pantalla: 'llegada' }).ahora).toContain('caldera');
    expect(metas({ ...conMetal, pantalla: 'taller' }).aqui).toContain('molde');
  });

  it('no repite la de ahora entre las demás, ni cuenta lo de sitios que no conoce', () => {
    for (const partida of [...INICIO, ...SEGUNDO]) {
      const { ahora, tambien } = metas(partida);
      expect(tambien).not.toContain(ahora);
    }
    expect(metas(nuevaPartida()).tambien).toEqual([]);
  });
});

describe('la libreta', () => {
  const final = TERCERO.find((p) => hecho(p, 'metales'))!;

  it('empieza con lo que cuenta la cinemática de inicio y sin decisiones', () => {
    const partida = nuevaPartida();
    expect(mision(partida)).toBe(MISIONES[0]!.texto);
    expect(sabido(partida)).toEqual([SABIDO[0]!.texto]);
    expect(decidido(partida)).toEqual([]);
  });

  it('cambia una sospecha por lo que se descubre después', () => {
    const conTela = completar(irA(nuevaPartida(), 'llegada'), 'tela');
    expect(sabido(conTela)).toHaveLength(2);
    expect(sabido(final)).not.toContain(SABIDO[1]!.texto);
    expect(mision(final)).toBe(MISIONES.at(-1)!.texto);
  });

  it('recuerda todas las decisiones, y cabe entera', () => {
    expect(decidido(final).map(({ decision }) => decision)).toEqual(TODAS_LAS_DECISIONES);
    for (const partida of [...INICIO, ...SEGUNDO, ...TERCERO]) {
      expect(sabido(partida).length).toBeLessThanOrEqual(7);
      expect(decidido(partida).length).toBeLessThanOrEqual(8);
    }
  });
});
