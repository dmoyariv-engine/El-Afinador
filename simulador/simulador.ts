import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../src/datos/gestos';
import {
  aplicarAccion,
  gestoVisible,
  iniciarCombate,
  puedeEscuchar,
  type Accion,
} from '../src/logica/combate';

export type Azar = () => number;

/** Lo que ve un jugador real. El patrón oculto no llega nunca a la estrategia. */
export interface Vista {
  /** Posición dentro del bucle, de 0 a longitud - 1. */
  readonly posicion: number;
  readonly gesto: Gesto | null;
  readonly puedeEscuchar: boolean;
  /** Gestos vistos hasta ahora en cada posición del bucle. */
  readonly memoria: ReadonlyMap<number, Gesto>;
}

export type Estrategia = (vista: Vista, azar: Azar) => Accion;

const RESPUESTAS: readonly Respuesta[] = Object.values(RESPUESTA_CORRECTA);

const responder = (respuesta: Respuesta): Accion => ({ tipo: 'responder', respuesta });
const alAzar: Estrategia = (_, azar) =>
  responder(RESPUESTAS[Math.floor(azar() * RESPUESTAS.length)]!);

const memorizar =
  (siNoSabe: Estrategia): Estrategia =>
  (vista, azar) => {
    const gesto = vista.gesto ?? vista.memoria.get(vista.posicion);
    return gesto ? responder(RESPUESTA_CORRECTA[gesto]) : siNoSabe(vista, azar);
  };

export const ESTRATEGIAS = {
  /** Responde siempre al azar. */
  azar: alAzar,
  /** Escucha lo que no conoce, lo memoriza y responde. */
  memoria: memorizar((vista, azar) =>
    vista.puedeEscuchar ? { tipo: 'escuchar' } : alAzar(vista, azar),
  ),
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

export function simular(
  patron: readonly Gesto[],
  estrategia: Estrategia,
  partidas = 1000,
  semilla = 1,
): Resumen {
  const azar = azarConSemilla(semilla);
  let victorias = 0;
  let turnos = 0;
  let temple = 0;

  for (let i = 0; i < partidas; i++) {
    let estado = iniciarCombate(patron);
    const memoria = new Map<number, Gesto>();
    while (estado.resultado === 'enCurso') {
      const posicion = estado.turno % patron.length;
      const vista: Vista = {
        posicion,
        gesto: gestoVisible(estado),
        puedeEscuchar: puedeEscuchar(estado),
        memoria,
      };
      const paso = aplicarAccion(estado, estrategia(vista, azar));
      if (paso.estado === estado) throw new Error('La estrategia ha elegido una acción no permitida');
      for (const evento of paso.eventos) {
        if (evento.tipo === 'gestoRevelado') memoria.set(posicion, evento.gesto);
      }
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
