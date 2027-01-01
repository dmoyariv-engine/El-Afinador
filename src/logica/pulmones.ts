import type { IdCompanero } from '../datos/companeros';
import type { AlientoBostezo, DatosBostezo } from '../datos/criaturas';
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
  /** El diapasón o las cosquillas de una chispa le hacen contener el aliento este turno. */
  readonly contenido: boolean;
  readonly temple: number;
  readonly herramientas: readonly Herramienta[];
  readonly habilidades: readonly Habilidad[];
  readonly companeros: readonly IdCompanero[];
  /** Compuerta que atasca Carcoma: por ahí no pasa el aire, esté como esté. */
  readonly plantada: Plantada | null;
  /** Este turno nada lo mueve ni le hace perder temple. */
  readonly aSalvo: boolean;
  /** Se quedó quieto el turno pasado: dos seguidos no aguanta. */
  readonly posado: boolean;
  /** Aún puede saltar la chispa de este combate. */
  readonly chispa: boolean;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

export type AccionPulmones =
  | { readonly tipo: 'mover'; readonly a: number }
  /** Abre o cierra la compuerta que tiene al lado. */
  | { readonly tipo: 'compuerta' }
  | { readonly tipo: 'usar'; readonly herramienta: Herramienta }
  | { readonly tipo: 'chispa' }
  /** Carcoma atasca la compuerta del afinador. */
  | { readonly tipo: 'plantar' }
  /** Zancuda lo lleva a otra compuerta. */
  | { readonly tipo: 'llevar'; readonly a: number }
  /** La Guardiana aletea: una bocanada más en el pulmón que se elija. */
  | { readonly tipo: 'aletear'; readonly pulmon: number }
  /** Las polillas mueven una compuerta que está lejos. */
  | { readonly tipo: 'enviar'; readonly cual: number }
  | { readonly tipo: 'esperar' };

export type EventoPulmones =
  | { readonly tipo: 'movido'; readonly a: number }
  | { readonly tipo: 'compuerta'; readonly cual: number; readonly abierta: boolean }
  | { readonly tipo: 'soplado'; readonly pulmon: number }
  | { readonly tipo: 'contiene' }
  | { readonly tipo: 'plantada'; readonly en: number }
  | { readonly tipo: 'seLevanta' }
  | { readonly tipo: 'llevado'; readonly a: number }
  /** Hace de estatua: ni el aire puede con él. */
  | { readonly tipo: 'quieto' }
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
  | { readonly tipo: 'turnoTerminado' }
  | { readonly tipo: 'victoria' }
  | { readonly tipo: 'derrota' };

export interface PasoPulmones {
  readonly estado: EstadoPulmones;
  readonly eventos: readonly EventoPulmones[];
}

export function iniciarPulmones(
  datos: DatosBostezo,
  { herramientas = [], companeros = [], habilidades = [], templeExtra = 0 }: Preparacion = {},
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
    habilidades,
    // Trompetón llega después: para entonces, Bostezo ya duerme.
    companeros: companeros.filter((quien) => quien !== 'trompeton'),
    plantada: null,
    aSalvo: false,
    posado: false,
    chispa: habilidades.includes('chispa'),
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
    a !== estado.sitio &&
    Math.abs(a - estado.sitio) <= alcance(estado.habilidades)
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

export function puedeChispa(estado: EstadoPulmones): boolean {
  return estado.resultado === 'enCurso' && estado.chispa && !estado.contenido;
}

export function puedeLlamarEnPulmones(estado: EstadoPulmones, quien: IdCompanero): boolean {
  return (
    estado.resultado === 'enCurso' &&
    estado.companeros.includes(quien) &&
    !(quien === 'carcoma' && estado.plantada)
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
      const abiertas = alternar(estado, cual);
      return gastar({ ...estado, abiertas }, [
        { tipo: 'compuerta', cual, abierta: abiertas[cual]! },
      ]);
    }
    case 'usar': {
      const { herramienta } = accion;
      if (!puedeUsarEnPulmones(estado, herramienta)) return nada;
      const gastada = {
        ...estado,
        herramientas: gastarUno(estado.herramientas, herramienta),
      };
      if (herramienta === 'diapason') {
        return gastar({ ...gastada, contenido: true }, [{ tipo: 'contiene' }]);
      }
      return gastar({ ...gastada, pulmones: hinchar(estado, estado.sitio) }, [
        { tipo: 'soplado', pulmon: estado.sitio },
      ]);
    }
    case 'chispa':
      if (!puedeChispa(estado)) return nada;
      return gastar({ ...estado, chispa: false, contenido: true }, [{ tipo: 'contiene' }]);
    case 'plantar':
      if (!puedeLlamarEnPulmones(estado, 'carcoma')) return nada;
      return gastar({ ...despedir(estado, 'carcoma'), plantada: plantar(estado.sitio) }, [
        { tipo: 'plantada', en: estado.sitio },
      ]);
    case 'llevar':
      if (!puedeLlamarEnPulmones(estado, 'zancuda') || accion.a === estado.sitio) return nada;
      return gastar({ ...despedir(estado, 'zancuda'), sitio: accion.a, aSalvo: true }, [
        { tipo: 'llevado', a: accion.a },
      ]);
    case 'aletear': {
      const { pulmon } = accion;
      if (!puedeLlamarEnPulmones(estado, 'guardiana')) return nada;
      if (estado.pulmones[pulmon]! >= estado.datos.lleno) return nada;
      return gastar({ ...despedir(estado, 'guardiana'), pulmones: hinchar(estado, pulmon) }, [
        { tipo: 'soplado', pulmon },
      ]);
    }
    case 'enviar': {
      const { cual } = accion;
      if (!puedeLlamarEnPulmones(estado, 'polillas') || cual === estado.sitio) return nada;
      const abiertas = alternar(estado, cual);
      return gastar({ ...despedir(estado, 'polillas'), abiertas }, [
        { tipo: 'compuerta', cual, abierta: abiertas[cual]! },
      ]);
    }
    case 'esperar': {
      const quieto = puedeQuieto(estado);
      return quieto
        ? respirar({ ...estado, aSalvo: true }, [{ tipo: 'quieto' }])
        : respirar(estado, []);
    }
  }
}

const alternar = ({ abiertas }: EstadoPulmones, cual: number): readonly boolean[] =>
  abiertas.map((abierta, i) => (i === cual ? !abierta : abierta));

const hinchar = ({ pulmones }: EstadoPulmones, cual: number): readonly number[] =>
  pulmones.map((aire, i) => (i === cual ? aire + 1 : aire));

const despedir = (estado: EstadoPulmones, quien: IdCompanero): EstadoPulmones => ({
  ...estado,
  companeros: gastarUno(estado.companeros, quien),
});

function gastar(estado: EstadoPulmones, eventos: readonly EventoPulmones[]): PasoPulmones {
  const nuevo = { ...estado, acciones: estado.acciones - 1 };
  if (lleno(nuevo)) {
    return {
      estado: { ...nuevo, resultado: 'victoria' },
      eventos: [...eventos, { tipo: 'victoria' }],
    };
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
    aSalvo: false,
    posado: previos.some(({ tipo }) => tipo === 'quieto'),
    plantada: cansar(estado.plantada),
  };
  const fin: EventoPulmones[] = [{ tipo: 'turnoTerminado' }];
  if (estado.plantada && !nuevo.plantada) fin.unshift({ tipo: 'seLevanta' });
  if (estado.contenido) return { estado: nuevo, eventos: [...eventos, ...fin] };

  const aliento = alientos(estado, 1)[0]!;
  const dentro = aliento === 'inspira';
  // Por la compuerta 0 entra y sale el aire de la calle, que no se acaba.
  const pasan = abiertas.flatMap((abierta, i) => {
    const origen = dentro ? i - 1 : i;
    return abierta && estado.plantada?.sitio !== i && (origen < 0 || estado.pulmones[origen]! > 0)
      ? [i]
      : [];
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
  if (pasan.includes(sitio) && !estado.aSalvo) {
    golpe = true;
    const a = sitio + (dentro ? 1 : -1);
    // En los extremos no hay adónde ir: se da contra la pared y se queda.
    if (a >= 0 && a < abiertas.length) sitio = a;
    eventos.push({ tipo: 'arrastrado', a: sitio });
  }
  nuevo = { ...nuevo, sitio, pulmones, compas: (estado.compas + 1) % datos.respiracion.length };
  if (golpe && !estado.aSalvo) {
    nuevo = { ...nuevo, temple: nuevo.temple - 1 };
    eventos.push({ tipo: 'templePerdido' });
    if (nuevo.temple === 0) {
      eventos.push({ tipo: 'derrota' });
      return { estado: { ...nuevo, resultado: 'derrota' }, eventos };
    }
  }
  if (lleno(nuevo)) {
    eventos.push({ tipo: 'victoria' });
    return { estado: { ...nuevo, resultado: 'victoria' }, eventos };
  }
  return { estado: nuevo, eventos: [...eventos, ...fin] };
}

/** Lo que se puede hacer ahora sin gastar nada de lo que solo se usa una vez. */
export function accionesPulmones(estado: EstadoPulmones): readonly AccionPulmones[] {
  if (estado.resultado !== 'enCurso') return [];
  return [
    { tipo: 'compuerta' },
    ...[-1, 1, -2, 2]
      .map((salto) => estado.sitio + salto)
      .filter((a) => puedeIrACompuerta(estado, a))
      .map((a) => ({ tipo: 'mover', a }) as const),
    { tipo: 'esperar' },
  ];
}

/** Lo que se puede hacer una sola vez: herramientas, chispa y compañeros. */
export function recursosPulmones(estado: EstadoPulmones): readonly AccionPulmones[] {
  const puede = (quien: IdCompanero): boolean => puedeLlamarEnPulmones(estado, quien);
  const lejos = estado.abiertas.flatMap((_, i) => (i === estado.sitio ? [] : [i]));
  return [
    ...HERRAMIENTAS.filter((herramienta) => puedeUsarEnPulmones(estado, herramienta)).map(
      (herramienta) => ({ tipo: 'usar', herramienta }) as const,
    ),
    ...(puedeChispa(estado) ? [{ tipo: 'chispa' } as const] : []),
    ...(puede('carcoma') ? [{ tipo: 'plantar' } as const] : []),
    ...(puede('zancuda') ? lejos.map((a) => ({ tipo: 'llevar', a }) as const) : []),
    ...(puede('polillas') ? lejos.map((cual) => ({ tipo: 'enviar', cual }) as const) : []),
    ...(puede('guardiana')
      ? estado.pulmones.flatMap((aire, pulmon) =>
          aire < estado.datos.lleno ? [{ tipo: 'aletear', pulmon } as const] : [],
        )
      : []),
  ];
}

/** Camino más corto hasta ganar. Si se puede, sin perder temple. */
export function planPulmones(
  estado: EstadoPulmones,
  acciones = accionesPulmones,
): readonly AccionPulmones[] | null {
  const busqueda: Busqueda<EstadoPulmones, AccionPulmones> = {
    acciones,
    aplicar: (e, accion) => moverPulmones(e, accion).estado,
    resuelto: ({ resultado }) => resultado === 'victoria',
    clave: (e) =>
      [
        e.acciones,
        e.sitio,
        e.abiertas,
        e.pulmones,
        e.compas,
        e.contenido,
        e.aSalvo,
        e.posado,
        e.chispa,
        e.plantada?.sitio,
        e.plantada?.turnos,
        e.companeros,
        e.herramientas,
      ].join('|'),
  };
  const sinGolpes = (antes: EstadoPulmones, despues: EstadoPulmones): boolean =>
    despues.temple >= antes.temple;
  return camino(estado, { ...busqueda, vale: sinGolpes }) ?? camino(estado, busqueda);
}
