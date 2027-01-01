import type { IdCompanero } from '../datos/companeros';
import type { DatosPolillas, Punto } from '../datos/criaturas';
import type { Habilidad } from '../datos/habilidades';
import { HERRAMIENTAS, type Herramienta } from '../datos/herramientas';
import { camino, type Busqueda } from './busqueda';
import {
  alcance,
  cansar,
  gastarUno,
  type Plantada,
  plantar,
  type Preparacion,
  puedeQuieto,
} from './preparacion';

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
  /** El diapasón hace temblar los cueros, o el afinador no mueve un músculo: este turno no los tocan. */
  readonly tiembla: boolean;
  /** Se quedó quieto el turno pasado: dos seguidos no aguanta. */
  readonly posado: boolean;
  /** El fuelle las sujeta: en este turno no vuelan. */
  readonly sujetas: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly habilidades: readonly Habilidad[];
  readonly companeros: readonly IdCompanero[];
  /** Columna cuyo cuero tapa Carcoma. */
  readonly plantada: Plantada | null;
  /** Dónde abre su farol la Guardiana este turno: es una luz más, y no hay polilla que la tape. */
  readonly guardiana: Punto | null;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionEnjambre =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Enciende o apaga la lámpara de su columna. */
  | { readonly tipo: 'cadena' }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  /** Carcoma tapa el cuero de la columna del afinador. */
  | { readonly tipo: 'plantar' }
  /** Zancuda lo lleva a otra columna. */
  | { readonly tipo: 'llevar'; readonly a: number }
  /** La Guardiana abre su farol sobre la columna del afinador. */
  | { readonly tipo: 'alumbrar' }
  | { readonly tipo: 'esperar' };

export type EventoEnjambre =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'encendida'; readonly lampara: number }
  | { readonly tipo: 'apagada'; readonly lampara: number }
  | { readonly tipo: 'tiembla' }
  | { readonly tipo: 'sujetas' }
  | { readonly tipo: 'plantada'; readonly en: number }
  | { readonly tipo: 'seLevanta' }
  | { readonly tipo: 'llevado'; readonly a: number }
  | { readonly tipo: 'alumbra'; readonly en: Punto }
  | { readonly tipo: 'cierraFarol' }
  /** El afinador hace de estatua y no se asustan. */
  | { readonly tipo: 'quieto' }
  | { readonly tipo: 'vuelan' }
  /** Una nube llega a una lámpara y la tapa hasta apagarla. */
  | { readonly tipo: 'tapada'; readonly lampara: number }
  | { readonly tipo: 'dentro'; readonly nube: number }
  | { readonly tipo: 'muerden'; readonly nube: number; readonly en: Punto }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoEnjambre {
  readonly estado: EstadoEnjambre;
  readonly eventos: readonly EventoEnjambre[];
}

export function iniciarEnjambre(
  datos: DatosPolillas,
  { herramientas = [], companeros = [], habilidades = [], templeExtra = 0 }: Preparacion = {},
): EstadoEnjambre {
  return {
    datos,
    turno: 0,
    acciones: ACCIONES_POR_TURNO,
    sitio: datos.salida,
    encendidas: [...datos.encendidas],
    nubes: [...datos.nubes],
    tiembla: false,
    posado: false,
    sujetas: false,
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    habilidades,
    companeros: companeros.filter((quien) => quien !== 'polillas'),
    plantada: null,
    guardiana: null,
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
  if (estado.guardiana) luces.unshift(estado.guardiana);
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
  // Con el cuero temblando, o tapado, se quedan donde están antes que pasar por él.
  const aCubierto = estado.tiembla || estado.plantada?.sitio === a[0];
  return aCubierto && estado.datos.cueros.some((cuero) => igual(cuero, a)) ? desde : a;
}

export function puedeMoverseEntre(estado: EstadoEnjambre, a: number): boolean {
  return (
    estado.resultado === 'enCurso' &&
    a >= 0 &&
    a < estado.datos.columnas &&
    a !== estado.sitio &&
    Math.abs(a - estado.sitio) <= alcance(estado.habilidades)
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

export function puedeTaparCuero(estado: EstadoEnjambre): boolean {
  return (
    estado.resultado === 'enCurso' &&
    !estado.plantada &&
    estado.companeros.includes('carcoma') &&
    estado.datos.cueros.some(([columna]) => columna === estado.sitio)
  );
}

export function puedeLlevarA(estado: EstadoEnjambre, a: number): boolean {
  return (
    estado.resultado === 'enCurso' && a !== estado.sitio && estado.companeros.includes('zancuda')
  );
}

/** Vuela bajo, o un poco más arriba si ahí ya hay algo colgado. */
export function posada({ datos, sitio }: EstadoEnjambre): Punto {
  const libre = [2, 1, 0].find(
    (fila) => ![...datos.lamparas, ...datos.cueros].some((algo) => igual(algo, [sitio, fila])),
  );
  return [sitio, libre ?? 2];
}

export function puedeAlumbrar(estado: EstadoEnjambre): boolean {
  return (
    estado.resultado === 'enCurso' && !estado.guardiana && estado.companeros.includes('guardiana')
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
      const gastada = {
        ...estado,
        herramientas: gastarUno(estado.herramientas, herramienta),
      };
      return herramienta === 'diapason'
        ? gastar({ ...gastada, tiembla: true }, [{ tipo: 'tiembla' }])
        : gastar({ ...gastada, sujetas: true }, [{ tipo: 'sujetas' }]);
    }
    case 'plantar': {
      if (!puedeTaparCuero(estado)) return nada;
      const companeros = gastarUno(estado.companeros, 'carcoma');
      return gastar({ ...estado, companeros, plantada: plantar(estado.sitio) }, [
        { tipo: 'plantada', en: estado.sitio },
      ]);
    }
    case 'llevar': {
      if (!puedeLlevarA(estado, accion.a)) return nada;
      const companeros = gastarUno(estado.companeros, 'zancuda');
      return gastar({ ...estado, companeros, sitio: accion.a }, [{ tipo: 'llevado', a: accion.a }]);
    }
    case 'alumbrar': {
      if (!puedeAlumbrar(estado)) return nada;
      const companeros = gastarUno(estado.companeros, 'guardiana');
      const en = posada(estado);
      return gastar({ ...estado, companeros, guardiana: en }, [{ tipo: 'alumbra', en }]);
    }
    case 'esperar': {
      const quieto = puedeQuieto(estado);
      return quieto ? volar({ ...estado, tiembla: true }, [{ tipo: 'quieto' }]) : volar(estado, []);
    }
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
    posado: previos.some(({ tipo }) => tipo === 'quieto'),
    sujetas: false,
    plantada: cansar(estado.plantada),
    guardiana: null,
  };
  if (mordisco) {
    nuevo = { ...nuevo, temple: nuevo.temple - 1 };
    eventos.push({ tipo: 'templePerdido' });
    if (nuevo.temple === 0) {
      eventos.push({ tipo: 'derrota' });
      return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
    }
  }
  if (nubes.every((nube) => nube === null)) {
    eventos.push({ tipo: 'victoria' });
    return { estado: { ...nuevo, resultado: 'victoria' }, eventos };
  }
  if (estado.plantada && !nuevo.plantada) eventos.push({ tipo: 'seLevanta' });
  if (estado.guardiana) eventos.push({ tipo: 'cierraFarol' });
  return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };
}

/** Lo que se puede hacer ahora sin gastar nada de lo que solo se usa una vez. */
export function accionesEnjambre(estado: EstadoEnjambre): readonly AccionEnjambre[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    ...(puedeCadena(estado) ? [{ tipo: 'cadena' } as const] : []),
    ...[-1, 1, -2, 2]
      .map((salto) => estado.sitio + salto)
      .filter((a) => puedeMoverseEntre(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    { tipo: 'esperar' },
  ];
}

/** Lo que se puede hacer una sola vez: herramientas y compañeros. */
export function recursosEnjambre(estado: EstadoEnjambre): readonly AccionEnjambre[] {
  return [
    ...HERRAMIENTAS.filter((herramienta) => puedeUsarEnEnjambre(estado, herramienta)).map(
      (herramienta) => ({ tipo: 'usar', herramienta }) as const,
    ),
    ...(puedeTaparCuero(estado) ? [{ tipo: 'plantar' } as const] : []),
    ...(puedeAlumbrar(estado) ? [{ tipo: 'alumbrar' } as const] : []),
    ...Array.from({ length: estado.datos.columnas }, (_, a) => a)
      .filter((a) => puedeLlevarA(estado, a))
      .map((a) => ({ tipo: 'llevar', a }) as const),
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin que muerdan el cuero. */
export function planEnjambre(
  estado: EstadoEnjambre,
  acciones = accionesEnjambre,
): readonly AccionEnjambre[] | null {
  const busqueda: Busqueda<EstadoEnjambre, AccionEnjambre> = {
    acciones,
    aplicar: (e, accion) => moverEnjambre(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [
        e.acciones,
        e.sitio,
        e.encendidas,
        e.nubes.join(';'),
        e.tiembla,
        e.posado,
        e.sujetas,
        e.plantada?.sitio,
        e.plantada?.turnos,
        e.guardiana,
        e.companeros,
        e.herramientas,
      ].join('|'),
  };
  const sinMordiscos = (antes: EstadoEnjambre, despues: EstadoEnjambre): boolean =>
    despues.temple >= antes.temple;
  return camino(estado, { ...busqueda, vale: sinMordiscos }) ?? camino(estado, busqueda);
}
