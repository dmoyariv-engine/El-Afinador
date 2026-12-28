import { describe, expect, it } from 'vitest';
import {
  ORDEN_CAMPANAS,
  ORDEN_TUBOS,
  SIGNOS,
  SIGNOS_EN_MURAL,
  TUBOS_CON_AIRE,
  TUBOS_GALERIA,
} from '../src/datos/aventura';
import {
  abrirValvula,
  AIRE_INICIAL,
  CABEN,
  planAire,
  UNISONO,
  type Aire,
} from '../src/logica/aire';
import {
  alAlcance,
  BALANZA_INICIAL,
  BALANZA_RESUELTA,
  moverBalanza,
  PESAS,
  planBalanza,
  type AccionBalanza,
  type EfectoBalanza,
  type EstadoBalanza,
} from '../src/logica/balanza';
import {
  girarTramo,
  planCanerias,
  RED_INICIAL,
  recorrido,
  type Red,
  type Salida,
} from '../src/logica/canerias';
import { tocarEnOrden } from '../src/logica/secuencia';
import {
  cerrada,
  fuerza,
  moverSoplo,
  planSoplo,
  REJILLAS,
  SOPLO_INICIAL,
  SOPLO_RESUELTO,
  type AccionSoplo,
  type EstadoSoplo,
} from '../src/logica/soplo';
import { alcanzables } from './util/alcanzables';

describe('repetir un orden: los tubos del portón y las campanas', () => {
  const tocar = <T>(orden: readonly T[], tocados: readonly T[]): string[] => {
    let aciertos = 0;
    return tocados.map((tocado) => {
      const paso = tocarEnOrden(orden, aciertos, tocado);
      aciertos = paso.aciertos;
      return paso.resultado;
    });
  };

  it('solo se resuelve con el orden entero', () => {
    expect(tocar(ORDEN_TUBOS, ORDEN_TUBOS).at(-1)).toBe('resuelto');
    expect(tocar(ORDEN_CAMPANAS, ORDEN_CAMPANAS).at(-1)).toBe('resuelto');
    expect(tocar(ORDEN_TUBOS, ['mediano', 'corto', 'largo', 'mediano'])).not.toContain('resuelto');
  });

  it('tras fallar se empieza de nuevo', () => {
    expect(tocar(ORDEN_TUBOS, ['mediano', 'corto', ...ORDEN_TUBOS])).toEqual([
      'sigue',
      'fallo',
      'sigue',
      'sigue',
      'sigue',
      'resuelto',
    ]);
  });

  it('el portón necesita el tubo que estaba mudo', () => {
    expect(ORDEN_TUBOS).toContain('largo');
  });

  it('ninguna de las dos mitades del orden de las campanas basta por sí sola', () => {
    expect(SIGNOS_EN_MURAL).toBeGreaterThan(0);
    expect(SIGNOS_EN_MURAL).toBeLessThan(ORDEN_CAMPANAS.length - 1);
    for (const signo of ORDEN_CAMPANAS) expect(SIGNOS).toContain(signo);
  });
});

describe('calle: los ronquidos y la cesta', () => {
  const acciones: readonly AccionSoplo[] = [
    ...Array.from({ length: REJILLAS }, (_, rejilla) => ({ tipo: 'corcho', rejilla }) as const),
    { tipo: 'farola' },
  ];
  const estados = alcanzables<EstadoSoplo>(SOPLO_INICIAL, (e) =>
    acciones.map((accion) => moverSoplo(e, accion)),
  );

  it('los corchos no bastan: hace falta la farola', () => {
    const sinFarola = alcanzables<EstadoSoplo>(SOPLO_INICIAL, (e) =>
      acciones.filter((a) => a.tipo === 'corcho').map((accion) => moverSoplo(e, accion)),
    );
    expect(Math.max(...sinFarola.map(fuerza))).toBe(REJILLAS - 1);
    expect(fuerza(SOPLO_RESUELTO)).toBe(REJILLAS);
  });

  it('nunca se pierde un corcho ni se queda atascado', () => {
    for (const estado of estados) {
      expect(estado.corchos + estado.tapadas.filter(Boolean).length).toBe(2);
      expect(planSoplo(estado)).not.toBeNull();
    }
  });

  it('la farola expulsa el corcho que pisa', () => {
    const conCorcho = moverSoplo(SOPLO_INICIAL, { tipo: 'corcho', rejilla: 1 });
    const pisada = moverSoplo(conCorcho, { tipo: 'farola' });
    expect(pisada).toMatchObject({ corchos: 2, farola: 1 });
    expect(cerrada(pisada, 1)).toBe(true);
  });
});

describe('galería: tres tubos que comparten el aire', () => {
  it('desde cualquier reparto se llega al unísono, y no es cosa de dos toques', () => {
    const estados = alcanzables<Aire>(AIRE_INICIAL, (aire) =>
      aire.map((_, i) => abrirValvula(aire, i)),
    );
    expect(estados.length).toBeGreaterThan(5);
    for (const aire of estados) {
      expect(planAire(aire)).not.toBeNull();
      aire.forEach((ondas, i) => expect(ondas).toBeLessThanOrEqual(CABEN[i]!));
    }
    expect(planAire(AIRE_INICIAL)).toHaveLength(6);
  });

  it('el aire ni se crea ni se pierde: lo que sale de un tubo entra en el siguiente', () => {
    const suma = (aire: Aire): number => aire.reduce((a, b) => a + b, 0);
    AIRE_INICIAL.forEach((_, i) => {
      expect(suma(abrirValvula(AIRE_INICIAL, i))).toBe(suma(AIRE_INICIAL));
    });
    expect(suma(AIRE_INICIAL)).toBe(UNISONO * CABEN.length);
    // Un tubo vacío no sopla, y a uno lleno no le cabe más.
    expect(abrirValvula([0, 3, 2], 0)).toEqual([0, 3, 2]);
    expect(abrirValvula([1, 3, 2], 1)).toEqual([1, 3, 2]);
  });

  it('los tres tubos con válvula están en la galería', () => {
    expect(new Set(TUBOS_CON_AIRE).size).toBe(AIRE_INICIAL.length);
    for (const tubo of TUBOS_CON_AIRE) expect(tubo).toBeLessThan(TUBOS_GALERIA);
  });
});

describe('sótano: cañerías', () => {
  const recorrer = (red: Red, toques: readonly number[]): Red => toques.reduce(girarTramo, red);
  const salidas: readonly Salida[] = ['casas', 'organo'];

  it('se puede llevar el vapor a cualquiera de las dos salidas, y no sale solo', () => {
    expect(recorrido(RED_INICIAL).salida).toBeNull();
    for (const salida of salidas) {
      const plan = planCanerias(RED_INICIAL, salida)!;
      expect(plan.length).toBeGreaterThanOrEqual(8);
      expect(recorrido(recorrer(RED_INICIAL, plan)).salida).toBe(salida);
    }
  });

  it('las dos soluciones pasan por la junta oxidada', () => {
    for (const salida of salidas) {
      expect(planCanerias(RED_INICIAL, salida)).toContain(RED_INICIAL.oxidado);
    }
  });

  it('una vez resuelta para una salida, se puede cambiar a la otra', () => {
    const aCasas = recorrer(RED_INICIAL, planCanerias(RED_INICIAL, 'casas')!);
    const cambio = planCanerias(aCasas, 'organo')!;
    expect(recorrido(recorrer(aCasas, cambio)).salida).toBe('organo');
  });

  it('girar al azar rara vez lo resuelve', () => {
    // Generador fijo: la prueba da siempre lo mismo.
    let semilla = 20261227;
    const azar = (n: number): number => {
      semilla = (semilla * 1103515245 + 12345) % 2147483648;
      return Math.floor((semilla / 2147483648) * n);
    };
    let resueltas = 0;
    for (let i = 0; i < 2000; i++) {
      const toques = Array.from({ length: 40 }, () => azar(RED_INICIAL.tramos.length));
      if (recorrido(recorrer(RED_INICIAL, toques)).salida) resueltas++;
    }
    expect(resueltas / 2000).toBeLessThan(0.02);
  });
});

describe('pasarela: la balanza', () => {
  const mover = (
    estado: EstadoBalanza,
    ...acciones: readonly AccionBalanza[]
  ): { estado: EstadoBalanza; efecto: EfectoBalanza } =>
    acciones.reduce<{ estado: EstadoBalanza; efecto: EfectoBalanza }>(
      (paso, accion) => moverBalanza(paso.estado, accion),
      { estado, efecto: 'nada' },
    );
  const acciones: readonly AccionBalanza[] = [
    ...PESAS.map((_, pesa) => ({ tipo: 'coger', pesa }) as const),
    ...(['suelo', 'izquierda', 'derecha'] as const).map((en) => ({ tipo: 'dejar', en }) as const),
    { tipo: 'soplar' },
    { tipo: 'subir' },
    { tipo: 'bajar' },
  ];
  const estados = alcanzables(BALANZA_INICIAL, (e) =>
    acciones.map((accion) => moverBalanza(e, accion).estado),
  );

  it('se resuelve en siete pasos', () => {
    const plan = planBalanza(BALANZA_INICIAL)!;
    expect(plan).toHaveLength(7);
    expect(mover(BALANZA_INICIAL, ...plan).efecto).toBe('elevado');
  });

  it('solo vale una forma de repartir las pesas', () => {
    const buenos = estados.filter(
      (e) => e.afinador === 'plato' && moverBalanza(e, { tipo: 'soplar' }).efecto === 'elevado',
    );
    expect(buenos).toEqual([{ ...BALANZA_RESUELTA, afinador: 'plato' }]);
  });

  it('no se puede quedar atascado', () => {
    for (const estado of estados) expect(planBalanza(estado)).not.toBeNull();
  });

  it('solo se alcanza el plato que está abajo', () => {
    expect(alAlcance(BALANZA_INICIAL, 'derecha')).toBe(true);
    expect(mover(BALANZA_INICIAL, { tipo: 'subir' }).efecto).toBe('alto');
  });

  it('sin pesas, el barril lo lanza por los aires', () => {
    const { efecto, estado } = mover(
      BALANZA_INICIAL,
      { tipo: 'soplar' },
      { tipo: 'subir' },
      { tipo: 'soplar' },
    );
    expect(efecto).toBe('catapulta');
    expect(estado.afinador).toBe('suelo');
  });
});
