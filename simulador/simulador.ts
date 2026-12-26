import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../src/datos/gestos';
import { HERRAMIENTAS, type Herramienta } from '../src/datos/herramientas';
import {
  aplicarAccion,
  gestoVisible,
  iniciarCombate,
  pistas,
  puedeEscuchar,
  puedeUsar,
  type Accion,
  type EstadoCombate,
  type Preparacion,
} from '../src/logica/combate';

export type Azar = () => number;

/** Lo que ve un jugador real. El patrón oculto no llega nunca a la estrategia. */
export interface Vista {
  /** Gesto a la vista en este turno, o recordado por su medallón. */
  readonly gesto: Gesto | null;
  /** Cuenta como escuchado: acertarlo no suma. */
  readonly escuchado: boolean;
  readonly sinVer: number;
  readonly puedeEscuchar: boolean;
  readonly utiles: readonly Herramienta[];
}

export type Estrategia = (vista: Vista, azar: Azar) => Accion;

const RESPUESTAS: readonly Respuesta[] = Object.values(RESPUESTA_CORRECTA);

const responder = (respuesta: Respuesta): Accion => ({ tipo: 'responder', respuesta });
const alAzar: Estrategia = (_, azar) =>
  responder(RESPUESTAS[Math.floor(azar() * RESPUESTAS.length)]!);

const memorizar =
  (siNoSabe: Estrategia): Estrategia =>
  (vista, azar) =>
    vista.gesto ? responder(RESPUESTA_CORRECTA[vista.gesto]) : siNoSabe(vista, azar);

const escucharSiPuede = memorizar((vista, azar) =>
  vista.puedeEscuchar ? { tipo: 'escuchar' } : alAzar(vista, azar),
);

export const ESTRATEGIAS = {
  /** Responde siempre al azar. */
  azar: alAzar,
  /** Toca cualquier botón encendido, incluidos escuchar y las herramientas. */
  azarTotal: (vista, azar) => {
    const acciones: Accion[] = [
      ...RESPUESTAS.map(responder),
      ...vista.utiles.map((herramienta) => ({ tipo: 'usar', herramienta }) as const),
    ];
    if (vista.puedeEscuchar) acciones.push({ tipo: 'escuchar' });
    return acciones[Math.floor(azar() * acciones.length)]!;
  },
  /** Escucha lo que no conoce, lo memoriza y responde. */
  memoria: escucharSiPuede,
  /** Como la anterior, pero usa el diapasón al principio y el fuelle en el turno que no sumaría. */
  herramientas: (vista, azar) => {
    if (vista.utiles.includes('diapason') && vista.sinVer > 1) {
      return { tipo: 'usar', herramienta: 'diapason' };
    }
    if (vista.utiles.includes('fuelle') && vista.escuchado) {
      return { tipo: 'usar', herramienta: 'fuelle' };
    }
    return escucharSiPuede(vista, azar);
  },
  /** Nunca escucha: prueba al azar y memoriza el gesto que revela cada respuesta. */
  tanteo: memorizar(alAzar),
} as const satisfies Record<string, Estrategia>;

export interface Resumen {
  readonly partidas: number;
  /** Proporción de victorias, de 0 a 1. */
  readonly victorias: number;
  readonly turnosMedios: number;
  /** Temple medio que queda en las partidas ganadas. */
  readonly templeAlGanar: number;
}

/** Generador con semilla (mulberry32) para que cada simulación sea repetible. */
export function azarConSemilla(semilla: number): Azar {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function mirar(estado: EstadoCombate): Vista {
  const vistos = pistas(estado);
  return {
    gesto: gestoVisible(estado) ?? vistos[estado.posicion]!,
    escuchado: estado.escuchado,
    sinVer: vistos.filter((gesto) => gesto === null).length,
    puedeEscuchar: puedeEscuchar(estado),
    utiles: HERRAMIENTAS.filter((herramienta) => puedeUsar(estado, herramienta)),
  };
}

export function simular(
  patron: readonly Gesto[],
  estrategia: Estrategia,
  partidas = 1000,
  semilla = 1,
  preparacion: Preparacion = {},
): Resumen {
  const azar = azarConSemilla(semilla);
  let victorias = 0;
  let turnos = 0;
  let temple = 0;

  for (let i = 0; i < partidas; i++) {
    let estado = iniciarCombate(patron, preparacion);
    while (estado.resultado === 'enCurso') {
      const paso = aplicarAccion(estado, estrategia(mirar(estado), azar));
      if (paso.estado === estado) throw new Error('La estrategia ha elegido una acción no permitida');
      estado = paso.estado;
    }
    turnos += estado.turno + 1;
    if (estado.resultado === 'victoria') {
      victorias++;
      temple += estado.temple;
    }
  }

  return {
    partidas,
    victorias: victorias / partidas,
    turnosMedios: turnos / partidas,
    templeAlGanar: victorias ? temple / victorias : 0,
  };
}
