import type { Punto } from '../datos/criaturas';
import { avanzar, girada, mismo, rebotar, type Direccion, type Giro } from './rayo';

/**
 * Torre de señales. Por el tejado entra un rayo de luz, y hay que hacer que llegue a la vez a las tres
 * ventanas. En los soportes caben los espejos y el prisma, que deja pasar la luz y además la dobla. Cada
 * pieza está siempre en diagonal y gira con un toque.
 */
export type PiezaTorre = 'espejo' | 'prisma';

export interface DatosTorre {
  readonly columnas: number;
  readonly filas: number;
  /** Justo fuera del tablero, por donde entra el rayo. */
  readonly entra: { readonly en: Punto; readonly hacia: Direccion };
  readonly soportes: readonly Punto[];
  /** Muros: la luz no pasa. */
  readonly muros: readonly Punto[];
  /** Espejos que ya estaban y no se mueven. */
  readonly fijos: readonly { readonly en: Punto; readonly giro: Giro }[];
  readonly ventanas: readonly Punto[];
  readonly piezas: readonly PiezaTorre[];
}

export interface Colocada {
  readonly soporte: number;
  readonly giro: Giro;
}

/** Dónde está cada pieza, o null si está en la caja. */
export type EstadoTorre = readonly (Colocada | null)[];

export const TORRE: DatosTorre = {
  columnas: 7,
  filas: 5,
  entra: { en: [3, -1], hacia: 'abajo' },
  soportes: [
    [6, 1],
    [3, 1],
    [3, 4],
    [3, 2],
    [1, 1],
    [1, 0],
    [6, 2],
    [2, 4],
  ],
  muros: [
    [0, 3],
    [5, 1],
    [5, 3],
    [0, 4],
    [2, 3],
  ],
  fijos: [
    { en: [3, 0], giro: 'sube' },
    { en: [1, 4], giro: 'baja' },
  ],
  ventanas: [
    [-1, 1],
    [7, 0],
    [-1, 0],
  ],
  piezas: ['espejo', 'prisma', 'prisma'],
};

export const torreVacia = (datos = TORRE): EstadoTorre => datos.piezas.map(() => null);

export interface Tramo {
  readonly de: Punto;
  readonly a: Punto;
}

export interface Luz {
  readonly tramos: readonly Tramo[];
  /** Ventanas a las que llega. */
  readonly ventanas: readonly number[];
}

export function alumbrar(estado: EstadoTorre, datos = TORRE): Luz {
  const tramos: Tramo[] = [];
  const ventanas = new Set<number>();
  const vistos = new Set<string>();
  const cola: { en: Punto; hacia: Direccion }[] = [datos.entra];
  for (const { en, hacia } of cola) {
    const marca = `${en}${hacia}`;
    if (vistos.has(marca)) continue;
    vistos.add(marca);
    for (let aqui = avanzar(en, hacia); ; aqui = avanzar(aqui, hacia)) {
      const [x, y] = aqui;
      const ventana = datos.ventanas.findIndex((v) => mismo(v, aqui));
      if (ventana >= 0) ventanas.add(ventana);
      const fuera = x < 0 || y < 0 || x >= datos.columnas || y >= datos.filas;
      const muro = fuera || datos.muros.some((m) => mismo(m, aqui)) || ventana >= 0;
      const fijo = datos.fijos.find((f) => mismo(f.en, aqui));
      const puesta = estado.findIndex((p) => p && mismo(datos.soportes[p.soporte]!, aqui));
      if (muro || fijo || puesta >= 0) {
        tramos.push({ de: en, a: aqui });
        if (muro) break;
        const giro = fijo ? fijo.giro : estado[puesta]!.giro;
        const dobla = rebotar(hacia, giro);
        cola.push({ en: aqui, hacia: dobla });
        if (!fijo && datos.piezas[puesta] === 'prisma') cola.push({ en: aqui, hacia });
        break;
      }
    }
  }
  return { tramos, ventanas: [...ventanas].sort() };
}

export const senal = (estado: EstadoTorre, datos = TORRE): boolean =>
  alumbrar(estado, datos).ventanas.length === datos.ventanas.length;

/** Pone una pieza en un soporte libre, o la devuelve a la caja. */
export function colocar(estado: EstadoTorre, pieza: number, soporte: number | null): EstadoTorre {
  if (soporte !== null && estado.some((p, i) => i !== pieza && p?.soporte === soporte))
    return estado;
  return estado.map((p, i) =>
    i !== pieza ? p : soporte === null ? null : { soporte, giro: p?.giro ?? 'sube' },
  );
}

export const girarPieza = (estado: EstadoTorre, pieza: number): EstadoTorre =>
  estado.map((p, i) => (i === pieza && p ? { ...p, giro: girada(p.giro) } : p));

/** Todas las maneras de llevar la luz a las tres ventanas. */
export function soluciones(datos = TORRE): readonly EstadoTorre[] {
  const buenas: EstadoTorre[] = [];
  const probar = (estado: EstadoTorre, pieza: number): void => {
    if (pieza === datos.piezas.length) {
      if (senal(estado, datos)) buenas.push(estado);
      return;
    }
    datos.soportes.forEach((_, soporte) => {
      if (estado.some((p) => p?.soporte === soporte)) return;
      // Dos espejos son iguales: basta con probarlos en un orden.
      const gemela = pieza > 0 && datos.piezas[pieza] === datos.piezas[pieza - 1];
      if (gemela && estado[pieza - 1]!.soporte > soporte) return;
      for (const giro of ['sube', 'baja'] as const) {
        probar(
          estado.map((p, i) => (i === pieza ? { soporte, giro } : p)),
          pieza + 1,
        );
      }
    });
  };
  probar(torreVacia(datos), 0);
  return buenas;
}
