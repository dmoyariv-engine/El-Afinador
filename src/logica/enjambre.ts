import type { DatosPolillas, Punto } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';
import { camino, type Busqueda } from './busqueda';

/**
 * Combate 4: tres nubes de polillas vuelan a la vez, cada una hacia la lámpara encendida que tiene más
 * cerca. Hay que llevarlas al farol grande sin que ninguna pase por el cuero que cuelga por el camino.
 */
export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export interface EstadoEnjambre {
  readonly datos: DatosPolillas;
  readonly turno: number;
  readonly acciones: number;
  /** Columna en la que está el afinador. */
  readonly sitio: number;
  /** Lámparas encendidas, de la más antigua a la última. */
  readonly encendidas: readonly number[];
  /** Dónde está cada nube, o null si ya está dentro del farol. */
  readonly nubes: readonly (Punto | null)[];
  /** El diapasón hace temblar el cuero: en este turno no se atreven con él. */
  readonly tiembla: boolean;
  /** El fuelle las sujeta: en este turno no vuelan. */
  readonly sujetas: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly golpeParado: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionEnjambre =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Enciende o apaga la lámpara de su columna. */
  | { readonly tipo: 'cadena' }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  | { readonly tipo: 'esperar' };

export type EventoEnjambre =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'encendida'; readonly lampara: number }
  | { readonly tipo: 'apagada'; readonly lampara: number }
  | { readonly tipo: 'tiembla' }
  | { readonly tipo: 'sujetas' }
  | { readonly tipo: 'vuelan' }
  /** Una nube llega a una lámpara y la tapa hasta apagarla. */
  | { readonly tipo: 'tapada'; readonly lampara: number }
  | { readonly tipo: 'dentro'; readonly nube: number }
  | { readonly tipo: 'muerden'; readonly nube: number; readonly en: Punto }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'golpeParado' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoEnjambre {
  readonly estado: EstadoEnjambre;
  readonly eventos: readonly EventoEnjambre[];
}

export interface PreparacionEnjambre {
  readonly herramientas?: readonly Herramienta[];
  readonly templeExtra?: number;
  readonly golpeParado?: boolean;
}

export function iniciarEnjambre(
  datos: DatosPolillas,
  { herramientas = [], templeExtra = 0, golpeParado = false }: PreparacionEnjambre = {},
): EstadoEnjambre {
  return {
    datos,
    turno: 0,
    acciones: ACCIONES_POR_TURNO,
    sitio: datos.salida,
    encendidas: [...datos.encendidas],
    nubes: [...datos.nubes],
    tiembla: false,
    sujetas: false,
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    golpeParado,
    resultado: 'enCurso',
  };
}

const igual = (a: Punto, b: Punto): boolean => a[0] === b[0] && a[1] === b[1];
/** Vuelan también en diagonal. */
const lejos = (a: Punto, b: Punto): number =>
  Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

export function lamparaEn({ datos }: EstadoEnjambre, columna: number): number {
  return datos.lamparas.findIndex(([x]) => x === columna);
}

/** Adónde va una nube: a la luz más cercana y, a igual distancia, a la última que se encendió. */
export function rumbo(estado: EstadoEnjambre, nube: number): Punto | null {
  const desde = estado.nubes[nube];
  if (!desde) return null;
  const { lamparas, cueros } = estado.datos;
  const luces = [...estado.encendidas].reverse().map((i) => lamparas[i]!);
  // Sin luz, el hambre: al cuero que tengan más a mano.
  const metas = luces.length ? luces : cueros;
  return metas.reduce((mejor, meta) => (lejos(desde, meta) < lejos(desde, mejor) ? meta : mejor));
}

/** Dónde estará una nube al terminar el turno. */
export function vuelo(estado: EstadoEnjambre, nube: number): Punto | null {
  const desde = estado.nubes[nube];
  const meta = rumbo(estado, nube);
  if (!desde || !meta) return null;
  if (estado.sujetas) return desde;
  const a: Punto = [
    desde[0] + Math.sign(meta[0] - desde[0]),
    desde[1] + Math.sign(meta[1] - desde[1]),
  ];
  // Con el cuero temblando se quedan donde están antes que pasar por él.
  return estado.tiembla && estado.datos.cueros.some((cuero) => igual(cuero, a)) ? desde : a;
}

export function puedeMoverseEntre(estado: EstadoEnjambre, a: number): boolean {
  return (
    estado.resultado === 'enCurso' &&
    a >= 0 &&
    a < estado.datos.columnas &&
    Math.abs(a - estado.sitio) === 1
  );
}

export function puedeCadena(estado: EstadoEnjambre): boolean {
  return estado.resultado === 'enCurso' && lamparaEn(estado, estado.sitio) >= 0;
}

export function puedeUsarEnEnjambre(estado: EstadoEnjambre, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones === ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta)
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function moverEnjambre(estado: EstadoEnjambre, accion: AccionEnjambre): PasoEnjambre {
  const nada: PasoEnjambre = { estado, eventos: [] };
  if (estado.resultado !== 'enCurso') return nada;
  switch (accion.tipo) {
    case 'mover':
      if (!puedeMoverseEntre(estado, accion.a)) return nada;
      return gastar({ ...estado, sitio: accion.a }, [{ tipo: 'movido', a: accion.a }]);
    case 'cadena': {
      if (!puedeCadena(estado)) return nada;
      const lampara = lamparaEn(estado, estado.sitio);
      const estaba = estado.encendidas.includes(lampara);
      const encendidas = estado.encendidas.filter((l) => l !== lampara);
      return gastar({ ...estado, encendidas: estaba ? encendidas : [...encendidas, lampara] }, [
        { tipo: estaba ? 'apagada' : 'encendida', lampara },
      ]);
    }
    case 'usar': {
      const { herramienta } = accion;
      if (!puedeUsarEnEnjambre(estado, herramienta)) return nada;
      const sitio = estado.herramientas.indexOf(herramienta);
      const gastada = {
        ...estado,
        herramientas: estado.herramientas.filter((_, i) => i !== sitio),
      };
      return herramienta === 'diapason'
        ? gastar({ ...gastada, tiembla: true }, [{ tipo: 'tiembla' }])
        : gastar({ ...gastada, sujetas: true }, [{ tipo: 'sujetas' }]);
    }
    case 'esperar':
      return volar(estado, []);
  }
}

function gastar(estado: EstadoEnjambre, eventos: readonly EventoEnjambre[]): PasoEnjambre {
  const nuevo = { ...estado, acciones: estado.acciones - 1 };
  return nuevo.acciones > 0 ? { estado: nuevo, eventos } : volar(nuevo, eventos);
}

/** Termina el turno: todas las nubes vuelan a la vez. */
function volar(estado: EstadoEnjambre, previos: readonly EventoEnjambre[]): PasoEnjambre {
  const { datos } = estado;
  const eventos: EventoEnjambre[] = [...previos, { tipo: 'vuelan' }];
  const nubes = estado.nubes.map((_, i) => vuelo(estado, i));
  let encendidas = estado.encendidas;
  let mordisco = false;
  nubes.forEach((nube, i) => {
    if (!nube) return;
    if (datos.cueros.some((cuero) => igual(cuero, nube))) {
      eventos.push({ tipo: 'muerden', nube: i, en: nube });
      nubes[i] = datos.nubes[i]!;
      mordisco = true;
    }
  });
  datos.lamparas.forEach((lampara, l) => {
    if (!encendidas.includes(l)) return;
    const llegan = nubes.flatMap((nube, i) => (nube && igual(nube, lampara) ? [i] : []));
    if (!llegan.length) return;
    encendidas = encendidas.filter((otra) => otra !== l);
    if (l === datos.farol) {
      for (const nube of llegan) {
        nubes[nube] = null;
        eventos.push({ tipo: 'dentro', nube });
      }
    }
    eventos.push({ tipo: 'tapada', lampara: l });
  });
  let nuevo: EstadoEnjambre = {
    ...estado,
    turno: estado.turno + 1,
    acciones: ACCIONES_POR_TURNO,
    encendidas,
    nubes,
    tiembla: false,
    sujetas: false,
  };
  if (mordisco) {
    if (nuevo.golpeParado) {
      eventos.push({ tipo: 'golpeParado' });
      nuevo = { ...nuevo, golpeParado: false };
    } else {
      nuevo = { ...nuevo, temple: nuevo.temple - 1 };
      eventos.push({ tipo: 'templePerdido' });
      if (nuevo.temple === 0) {
        eventos.push({ tipo: 'derrota' });
        return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
      }
    }
  }
  if (nubes.every((nube) => nube === null)) {
    eventos.push({ tipo: 'victoria' });
    return { estado: { ...nuevo, resultado: 'victoria' }, eventos };
  }
  return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };
}

/** Lo que se puede hacer ahora sin gastar herramientas. */
export function accionesEnjambre(estado: EstadoEnjambre): readonly AccionEnjambre[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    ...(puedeCadena(estado) ? [{ tipo: 'cadena' } as const] : []),
    ...[estado.sitio - 1, estado.sitio + 1]
      .filter((a) => puedeMoverseEntre(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    { tipo: 'esperar' },
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin que muerdan el cuero. */
export function planEnjambre(estado: EstadoEnjambre): readonly AccionEnjambre[] | null {
  const busqueda: Busqueda<EstadoEnjambre, AccionEnjambre> = {
    acciones: accionesEnjambre,
    aplicar: (e, accion) => moverEnjambre(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [e.acciones, e.sitio, e.encendidas, e.nubes.join(';'), e.tiembla, e.sujetas, e.golpeParado].join(
        '|',
      ),
  };
  const sinMordiscos = (antes: EstadoEnjambre, despues: EstadoEnjambre): boolean =>
    despues.temple >= antes.temple && despues.golpeParado === antes.golpeParado;
  return camino(estado, { ...busqueda, vale: sinMordiscos }) ?? camino(estado, busqueda);
}
