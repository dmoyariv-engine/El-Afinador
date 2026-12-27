import type { AlientoBostezo, DatosBostezo } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';
import { camino, type Busqueda } from './busqueda';

/**
 * Combate 5: dentro de Bostezo. Tres pulmones en fila, cada uno con su compuerta. Al terminar el turno
 * respira, y por cada compuerta abierta pasa una bocanada: hacia dentro al inspirar y hacia fuera al
 * espirar. Hay que llenarle los tres a la vez sin que el aire arrastre al afinador.
 */
export const TEMPLE_INICIAL = 5;
export const ACCIONES_POR_TURNO = 2;

export interface EstadoPulmones {
  readonly datos: DatosBostezo;
  readonly turno: number;
  readonly acciones: number;
  /** Compuerta junto a la que está el afinador. */
  readonly sitio: number;
  /** Compuertas, de la boca hacia dentro: la 0 da a la calle. */
  readonly abiertas: readonly boolean[];
  /** Bocanadas que hay en cada pulmón. */
  readonly pulmones: readonly number[];
  /** Por dónde va su respiración. */
  readonly compas: number;
  /** El diapasón le hace contener el aliento este turno. */
  readonly contenido: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly golpeParado: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionPulmones =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Abre o cierra la compuerta que tiene al lado. */
  | { readonly tipo: 'compuerta' }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  | { readonly tipo: 'esperar' };

export type EventoPulmones =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'compuerta'; readonly cual: number; readonly abierta: boolean }
  | { readonly tipo: 'soplado'; readonly pulmon: number }
  | { readonly tipo: 'contiene' }
  /** `pasan`: compuertas por las que ha corrido el aire. */
  | {
      readonly tipo: 'respira';
      readonly aliento: AlientoBostezo;
      readonly pasan: readonly number[];
    }
  /** Un pulmón lleno no admite más: tose y se vacía entero. */
  | { readonly tipo: 'tose'; readonly pulmon: number }
  | { readonly tipo: 'arrastrado'; readonly a: number }
  | { readonly tipo: 'templePerdido' }
  | { readonly tipo: 'golpeParado' }
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoPulmones {
  readonly estado: EstadoPulmones;
  readonly eventos: readonly EventoPulmones[];
}

export interface PreparacionPulmones {
  readonly herramientas?: readonly Herramienta[];
  readonly templeExtra?: number;
  readonly golpeParado?: boolean;
}

export function iniciarPulmones(
  datos: DatosBostezo,
  { herramientas = [], templeExtra = 0, golpeParado = false }: PreparacionPulmones = {},
): EstadoPulmones {
  return {
    datos,
    turno: 0,
    acciones: ACCIONES_POR_TURNO,
    sitio: datos.salida,
    abiertas: [...datos.abiertas],
    pulmones: [...datos.pulmones],
    compas: 0,
    contenido: false,
    temple: TEMPLE_INICIAL + templeExtra,
    herramientas: [...herramientas],
    golpeParado,
    resultado: 'enCurso',
  };
}

/** Lo que va a hacer al terminar este turno y los siguientes. */
export function alientos({ datos, compas }: EstadoPulmones, cuantos: number): AlientoBostezo[] {
  return Array.from(
    { length: cuantos },
    (_, i) => datos.respiracion[(compas + i) % datos.respiracion.length]!,
  );
}

export function puedeIrACompuerta(estado: EstadoPulmones, a: number): boolean {
  return (
    estado.resultado === 'enCurso' &&
    a >= 0 &&
    a < estado.abiertas.length &&
    Math.abs(a - estado.sitio) === 1
  );
}

export function puedeUsarEnPulmones(estado: EstadoPulmones, herramienta: Herramienta): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.acciones === ACCIONES_POR_TURNO &&
    estado.herramientas.includes(herramienta) &&
    // El fuelle llena el pulmón que hay tras la compuerta: si está lleno, no cabe más.
    (herramienta !== 'fuelle' || estado.pulmones[estado.sitio]! < estado.datos.lleno)
  );
}

/** Aplica una acción sin modificar el estado recibido. Una acción no permitida no cambia nada. */
export function moverPulmones(estado: EstadoPulmones, accion: AccionPulmones): PasoPulmones {
  const nada: PasoPulmones = { estado, eventos: [] };
  if (estado.resultado !== 'enCurso') return nada;
  switch (accion.tipo) {
    case 'mover':
      if (!puedeIrACompuerta(estado, accion.a)) return nada;
      return gastar({ ...estado, sitio: accion.a }, [{ tipo: 'movido', a: accion.a }]);
    case 'compuerta': {
      const { sitio: cual } = estado;
      const abiertas = estado.abiertas.map((abierta, i) => (i === cual ? !abierta : abierta));
      return gastar({ ...estado, abiertas }, [
        { tipo: 'compuerta', cual, abierta: abiertas[cual]! },
      ]);
    }
    case 'usar': {
      const { herramienta } = accion;
      if (!puedeUsarEnPulmones(estado, herramienta)) return nada;
      const usada = estado.herramientas.indexOf(herramienta);
      const gastada = {
        ...estado,
        herramientas: estado.herramientas.filter((_, i) => i !== usada),
      };
      if (herramienta === 'diapason') {
        return gastar({ ...gastada, contenido: true }, [{ tipo: 'contiene' }]);
      }
      const pulmones = estado.pulmones.map((aire, i) => (i === estado.sitio ? aire + 1 : aire));
      return gastar({ ...gastada, pulmones }, [{ tipo: 'soplado', pulmon: estado.sitio }]);
    }
    case 'esperar':
      return respirar(estado, []);
  }
}

function gastar(estado: EstadoPulmones, eventos: readonly EventoPulmones[]): PasoPulmones {
  const nuevo = { ...estado, acciones: estado.acciones - 1 };
  if (lleno(nuevo)) {
    return { estado: { ...nuevo, resultado: 'victoria' }, eventos: [...eventos, { tipo: 'victoria' }] };
  }
  return nuevo.acciones > 0 ? { estado: nuevo, eventos } : respirar(nuevo, eventos);
}

const lleno = ({ datos, pulmones }: EstadoPulmones): boolean =>
  pulmones.every((aire) => aire === datos.lleno);

/** Termina el turno: respira, y el aire corre a la vez por todas las compuertas abiertas. */
function respirar(estado: EstadoPulmones, previos: readonly EventoPulmones[]): PasoPulmones {
  const { datos, abiertas } = estado;
  const eventos: EventoPulmones[] = [...previos];
  let nuevo: EstadoPulmones = {
    ...estado,
    turno: estado.turno + 1,
    acciones: ACCIONES_POR_TURNO,
    contenido: false,
  };
  if (estado.contenido) return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };

  const aliento = alientos(estado, 1)[0]!;
  const dentro = aliento === 'inspira';
  // Por la compuerta 0 entra y sale el aire de la calle, que no se acaba.
  const pasan = abiertas.flatMap((abierta, i) => {
    const origen = dentro ? i - 1 : i;
    return abierta && (origen < 0 || estado.pulmones[origen]! > 0) ? [i] : [];
  });
  const pulmones = [...estado.pulmones];
  for (const i of pasan) {
    const [de, a] = dentro ? [i - 1, i] : [i, i - 1];
    if (de >= 0) pulmones[de]!--;
    if (a >= 0) pulmones[a]!++;
  }
  eventos.push({ tipo: 'respira', aliento, pasan });
  let golpe = false;
  pulmones.forEach((aire, pulmon) => {
    if (aire <= datos.lleno) return;
    pulmones[pulmon] = 0;
    golpe = true;
    eventos.push({ tipo: 'tose', pulmon });
  });
  let { sitio } = estado;
  if (pasan.includes(sitio)) {
    golpe = true;
    const a = sitio + (dentro ? 1 : -1);
    // En los extremos no hay adónde ir: se da contra la pared y se queda.
    if (a >= 0 && a < abiertas.length) sitio = a;
    eventos.push({ tipo: 'arrastrado', a: sitio });
  }
  nuevo = { ...nuevo, sitio, pulmones, compas: (estado.compas + 1) % datos.respiracion.length };
  if (golpe) {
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
  if (lleno(nuevo)) {
    eventos.push({ tipo: 'victoria' });
    return { estado: { ...nuevo, resultado: 'victoria' }, eventos };
  }
  return { estado: nuevo, eventos: [...eventos, { tipo: 'turnoTerminado' }] };
}

/** Lo que se puede hacer ahora sin gastar herramientas. */
export function accionesPulmones(estado: EstadoPulmones): readonly AccionPulmones[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    { tipo: 'compuerta' },
    ...[estado.sitio - 1, estado.sitio + 1]
      .filter((a) => puedeIrACompuerta(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    { tipo: 'esperar' },
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin perder temple. */
export function planPulmones(estado: EstadoPulmones): readonly AccionPulmones[] | null {
  const busqueda: Busqueda<EstadoPulmones, AccionPulmones> = {
    acciones: accionesPulmones,
    aplicar: (e, accion) => moverPulmones(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [e.acciones, e.sitio, e.abiertas, e.pulmones, e.compas, e.contenido, e.golpeParado].join('|'),
  };
  const sinGolpes = (antes: EstadoPulmones, despues: EstadoPulmones): boolean =>
    despues.temple >= antes.temple && despues.golpeParado === antes.golpeParado;
  return camino(estado, { ...busqueda, vale: sinGolpes }) ?? camino(estado, busqueda);
}
