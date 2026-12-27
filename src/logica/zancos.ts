import type { Herramienta } from '../datos/herramientas';
import type { DatosZancuda } from '../datos/criaturas';
import { camino, type Busqueda } from './busqueda';

/**
 * Combate 2: el afinador está debajo de Zancuda. Se ve dónde va a pisar cada pata; hay que tensarlas
 * todas sin dejarse pillar. Una pata tensada se queda clavada en su tabla y corta el paso.
 */
export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;
/** Turnos que dura lo que enseña el diapasón. */
export const TURNOS_DIAPASON = 3;

export interface Pata {
  /** Tabla en la que apoya, o null si está en el aire porque su sitio está ocupado. */
  readonly tabla: number | null;
  readonly tensada: boolean;
}

export interface EstadoZancos {
  readonly datos: DatosZancuda;
  readonly turno: number;
  /** Paso de la danza en que está Zancuda. El fuelle la deja un turno más en el mismo. */
  readonly paso: number;
  readonly acciones: number;
  /** Tabla en la que está el afinador. */
  readonly sitio: number;
  readonly patas: readonly Pata[];
  /** Patas tensadas, de la primera a la última. */
  readonly orden: readonly number[];
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  /** Turnos que quedan viendo dos pasos por delante. */
  readonly previstos: number;
  /** El fuelle la sujeta: en este turno no dará el paso. */
  readonly sujeta: boolean;
  /** Un compañero aún puede parar una pisada. */
  readonly golpeParado: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionZancos =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Tensa una pata suelta, o afloja una que ya estaba tensada. */
  | { readonly tipo: 'tocarPata'; readonly pata: number }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  | { readonly tipo: 'esperar' };

export type EventoZancos =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'tensada'; readonly pata: number }
  | { readonly tipo: 'aflojada'; readonly pata: number }
  | { readonly tipo: 'previsto' }
  | { readonly tipo: 'sujeta' }
  | { readonly tipo: 'paso' }
  | { readonly tipo: 'pisado'; readonly pata: number; readonly a: number }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'golpeParado' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoZancos {
  readonly estado: EstadoZancos;
  readonly eventos: readonly EventoZancos[];
}

export interface PreparacionZancos {
  readonly herramientas?: readonly Herramienta[];
  readonly templeExtra?: number;
  readonly golpeParado?: boolean;
}

export function iniciarZancos(
  datos: DatosZancuda,
  { herramientas = [], templeExtra = 0, golpeParado = false }: PreparacionZancos = {},
): EstadoZancos {
  return {
    datos,
    turno: 0,
    paso: 0,
    acciones: ACCIONES_POR_TURNO,
    sitio: datos.salida,
    patas: datos.danza.map((tablas) => ({ tabla: tablas[0]!, tensada: false })),
    orden: [],
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    previstos: 0,
    sujeta: false,
    golpeParado,
    resultado: 'enCurso',
  };
}

/** Pata que apoya en una tabla, o -1. */
export function pataEn(patas: readonly Pata[], tabla: number): number {
  return patas.findIndex((pata) => pata.tabla === tabla);
}

/** Dónde apoyará cada pata dentro de unos pasos. Las tensadas no se mueven; las que chocan, en el aire. */
export function pisadas(estado: EstadoZancos, dentroDe = 1): readonly (number | null)[] {
  const { danza } = estado.datos;
  const ocupadas = estado.patas.filter((p) => p.tensada).map((p) => p.tabla);
  const avance = estado.sujeta ? dentroDe - 1 : dentroDe;
  return estado.patas.map((pata, i) => {
    if (pata.tensada) return pata.tabla;
    const ciclo = danza[i]!;
    const tabla = ciclo[(estado.paso + avance) % ciclo.length]!;
    return ocupadas.includes(tabla) ? null : tabla;
  });
}

export function puedeMover(estado: EstadoZancos, a: number): boolean {
  return (
    estado.resultado === 'enCurso' &&
    a >= 0 &&
    a < estado.datos.tablas &&
    Math.abs(a - estado.sitio) === 1 &&
    !estado.patas.some((pata) => pata.tensada && pata.tabla === a)
  );
}

export function puedeTocarPata(estado: EstadoZancos, pata: number): boolean {
  const { tabla } = estado.patas[pata]!;
  return (
    estado.resultado === 'enCurso' && tabla !== null && Math.abs(tabla - estado.sitio) === 1
  );
}

export function puedeUsarEnZancos(estado: EstadoZancos, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones === ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta)
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function moverZancos(estado: EstadoZancos, accion: AccionZancos): PasoZancos {
  if (estado.resultado !== 'enCurso') return { estado, eventos: [] };
  switch (accion.tipo) {
    case 'mover':
      if (!puedeMover(estado, accion.a)) return { estado, eventos: [] };
      return gastar({ ...estado, sitio: accion.a }, [{ tipo: 'movido', a: accion.a }]);
    case 'tocarPata':
      return tocarPata(estado, accion.pata);
    case 'usar':
      return usar(estado, accion.herramienta);
    case 'esperar':
      return pisar(estado, []);
  }
}

function gastar(estado: EstadoZancos, eventos: readonly EventoZancos[]): PasoZancos {
  const acciones = estado.acciones - 1;
  const nuevo = { ...estado, acciones };
  return acciones > 0 ? { estado: nuevo, eventos } : pisar(nuevo, eventos);
}

function tocarPata(estado: EstadoZancos, cual: number): PasoZancos {
  if (!puedeTocarPata(estado, cual)) return { estado, eventos: [] };
  if (estado.patas[cual]!.tensada) {
    return gastar(soltar(estado, cual), [{ tipo: 'aflojada', pata: cual }]);
  }
  const patas = estado.patas.map((pata, i) => (i === cual ? { ...pata, tensada: true } : pata));
  const tensada: EstadoZancos = { ...estado, patas, orden: [...estado.orden, cual] };
  const eventos: EventoZancos[] = [{ tipo: 'tensada', pata: cual }];
  if (tensada.orden.length === patas.length) {
    return { estado: { ...tensada, resultado: 'victoria' }, eventos: [...eventos, { tipo: 'victoria' }] };
  }
  return gastar(tensada, eventos);
}

function soltar(estado: EstadoZancos, cual: number): EstadoZancos {
  return {
    ...estado,
    patas: estado.patas.map((pata, i) => (i === cual ? { ...pata, tensada: false } : pata)),
    orden: estado.orden.filter((i) => i !== cual),
  };
}

function usar(anterior: EstadoZancos, herramienta: Herramienta): PasoZancos {
  if (!puedeUsarEnZancos(anterior, herramienta)) return { estado: anterior, eventos: [] };
  const sitio = anterior.herramientas.indexOf(herramienta);
  const estado = { ...anterior, herramientas: anterior.herramientas.filter((_, i) => i !== sitio) };
  if (herramienta === 'diapason') {
    return gastar({ ...estado, previstos: TURNOS_DIAPASON }, [{ tipo: 'previsto' }]);
  }
  return gastar({ ...estado, sujeta: true }, [{ tipo: 'sujeta' }]);
}

/** Termina el turno: Zancuda da el paso. Si una pata cae encima, duele y se suelta la última tensada. */
function pisar(estado: EstadoZancos, previos: readonly EventoZancos[]): PasoZancos {
  const eventos: EventoZancos[] = [...previos];
  const caen = pisadas(estado);
  if (!estado.sujeta) eventos.push({ tipo: 'paso' });
  let nuevo: EstadoZancos = {
    ...estado,
    turno: estado.turno + 1,
    paso: estado.sujeta ? estado.paso : estado.paso + 1,
    acciones: ACCIONES_POR_TURNO,
    sujeta: false,
    previstos: Math.max(0, estado.previstos - 1),
    patas: estado.patas.map((pata, i) => ({ ...pata, tabla: caen[i]! })),
  };
  const encima = nuevo.patas.findIndex((pata) => !pata.tensada && pata.tabla === nuevo.sitio);
  if (encima >= 0) {
    const a = huecoCercano(nuevo);
    eventos.push({ tipo: 'pisado', pata: encima, a });
    nuevo = { ...nuevo, sitio: a };
    if (nuevo.golpeParado) {
      eventos.push({ tipo: 'golpeParado' });
      nuevo = { ...nuevo, golpeParado: false };
    } else {
      const ultima = nuevo.orden.at(-1);
      nuevo = { ...nuevo, temple: nuevo.temple - 1 };
      eventos.push({ tipo: 'templePerdido' });
      if (nuevo.temple === 0) {
        eventos.push({ tipo: 'derrota' });
        return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
      }
      if (ultima !== undefined) {
        nuevo = soltar(nuevo, ultima);
        eventos.push({ tipo: 'aflojada', pata: ultima });
      }
    }
  }
  return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };
}

/** Tabla libre más cercana al afinador; a igual distancia, la de la izquierda. */
function huecoCercano({ datos, patas, sitio }: EstadoZancos): number {
  for (let lejos = 1; lejos < datos.tablas; lejos++) {
    for (const tabla of [sitio - lejos, sitio + lejos]) {
      if (tabla >= 0 && tabla < datos.tablas && pataEn(patas, tabla) < 0) return tabla;
    }
  }
  return sitio;
}

/** Lo que se puede hacer ahora sin gastar herramientas. */
export function accionesZancos(estado: EstadoZancos): readonly AccionZancos[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    ...[estado.sitio - 1, estado.sitio + 1]
      .filter((a) => puedeMover(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    ...estado.patas.flatMap((_, pata) =>
      puedeTocarPata(estado, pata) ? [{ tipo: 'tocarPata', pata } as const] : [],
    ),
    { tipo: 'esperar' },
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin recibir ningún golpe. */
export function planZancos(estado: EstadoZancos): readonly AccionZancos[] | null {
  const busqueda: Busqueda<EstadoZancos, AccionZancos> = {
    acciones: accionesZancos,
    aplicar: (e, accion) => moverZancos(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [
        e.paso % e.datos.danza[0]!.length,
        e.acciones,
        e.sitio,
        e.sujeta,
        e.golpeParado,
        e.orden,
        e.patas.map(({ tabla }) => tabla),
      ].join('|'),
  };
  return (
    camino(estado, { ...busqueda, vale: (antes, despues) => despues.temple >= antes.temple }) ??
    camino(estado, busqueda)
  );
}
