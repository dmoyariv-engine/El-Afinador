import { RESPUESTA_CORRECTA, type Gesto, type Respuesta } from '../src/datos/gestos';
import {
  aplicarAccion,
  gestoVisible,
  iniciarCombate,
  pistas,
  posicion,
  puedeEscuchar,
  type Accion,
  type EstadoCombate,
} from '../src/logica/combate';
import { azarConSemilla, resumir, unoDe, type Azar, type Resumen } from './azar';

/** Lo que ve un jugador real. El patrón oculto no llega nunca a la estrategia. */
export interface Vista {
  /** Gesto a la vista en este turno, o recordado por su medallón. */
  readonly gesto: Gesto | null;
  readonly puedeEscuchar: boolean;
}

export type Estrategia = (vista: Vista, azar: Azar) => Accion;

const RESPUESTAS: readonly Respuesta[] = Object.values(RESPUESTA_CORRECTA);

const responder = (respuesta: Respuesta): Accion => ({ tipo: 'responder', respuesta });
const alAzar: Estrategia = (_, azar) => responder(unoDe(RESPUESTAS, azar));

const memorizar =
  (siNoSabe: Estrategia): Estrategia =>
  (vista, azar) =>
    vista.gesto ? responder(RESPUESTA_CORRECTA[vista.gesto]) : siNoSabe(vista, azar);

export const ESTRATEGIAS = {
  /** Responde siempre al azar. */
  azar: alAzar,
  /** Toca cualquier botón encendido, también el de escuchar. */
  azarTotal: (vista, azar) => {
    const acciones: Accion[] = RESPUESTAS.map(responder);
    if (vista.puedeEscuchar) acciones.push({ tipo: 'escuchar' });
    return unoDe(acciones, azar);
  },
  /** Escucha lo que no conoce, lo memoriza y responde. */
  memoria: memorizar((vista, azar) =>
    vista.puedeEscuchar ? { tipo: 'escuchar' } : alAzar(vista, azar),
  ),
  /** Nunca escucha: prueba al azar y memoriza el gesto que revela cada respuesta. */
  tanteo: memorizar(alAzar),
} as const satisfies Record<string, Estrategia>;

function mirar(estado: EstadoCombate): Vista {
  return {
    gesto: gestoVisible(estado) ?? pistas(estado)[posicion(estado)]!,
    puedeEscuchar: puedeEscuchar(estado),
  };
}

export function simular(
  patron: readonly Gesto[],
  estrategia: Estrategia,
  partidas = 1000,
  semilla = 1,
): Resumen {
  const azar = azarConSemilla(semilla);
  return resumir(partidas, () => {
    let estado = iniciarCombate(patron);
    while (estado.resultado === 'enCurso') {
      const paso = aplicarAccion(estado, estrategia(mirar(estado), azar));
      if (paso.estado === estado) throw new Error('La estrategia ha elegido una acción no permitida');
      estado = paso.estado;
    }
    return estado;
  });
}
