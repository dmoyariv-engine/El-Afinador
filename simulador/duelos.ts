import type {
  DatosBostezo,
  DatosGuardiana,
  DatosPolillas,
  DatosTrompeton,
  DatosZancuda,
} from '../src/datos/criaturas';
import {
  accionesAcecho,
  iniciarAcecho,
  moverAcecho,
  planAcecho,
  type EstadoAcecho,
  recursosAcecho,
  type PreparacionAcecho,
} from '../src/logica/acecho';
import {
  accionesEnjambre,
  iniciarEnjambre,
  moverEnjambre,
  planEnjambre,
  type EstadoEnjambre,
  recursosEnjambre,
} from '../src/logica/enjambre';
import type { Preparacion } from '../src/logica/preparacion';
import {
  accionesPulmones,
  iniciarPulmones,
  moverPulmones,
  planPulmones,
  type EstadoPulmones,
  recursosPulmones,
} from '../src/logica/pulmones';
import {
  accionesRebote,
  gritoDesde,
  iniciarRebote,
  moverRebote,
  planRebote,
  recursosRebote,
  type EstadoRebote,
} from '../src/logica/rebote';
import {
  accionesZancos,
  iniciarZancos,
  moverZancos,
  planZancos,
  type EstadoZancos,
  recursosZancos,
} from '../src/logica/zancos';
import { azarConSemilla, resumir, unoDe, type Azar, type Resumen } from './azar';

/** Turnos tras los que se da la partida por no ganada. */
const LIMITE = 60;

interface Estado {
  readonly turno: number;
  readonly temple: number;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

/** Lo que necesita un combate sin nada oculto para que lo jueguen las estrategias. */
interface Duelo<E extends Estado, A> {
  readonly inicio: E;
  readonly acciones: (estado: E) => readonly A[];
  readonly aplicar: (estado: E, accion: A) => E;
  readonly plan: (estado: E) => readonly A[] | null;
  /** Cuánto se ha avanzado hacia la victoria. */
  readonly avance: (estado: E) => number;
}

/** Lo mejor que se puede tener al terminar cierto número de turnos. */
function valorar<E extends Estado, A>(duelo: Duelo<E, A>, estado: E, hasta: number): number {
  if (estado.resultado === 'victoria') return 1000;
  if (estado.resultado === 'derrota') return -1000;
  if (estado.turno >= hasta) return duelo.avance(estado) + estado.temple * 6;
  return Math.max(
    ...duelo.acciones(estado).map((accion) => valorar(duelo, duelo.aplicar(estado, accion), hasta)),
  );
}

/** Mira unos turnos por delante y elige lo que más promete; si duda, al azar. */
const prever =
  (turnos: number) =>
  <E extends Estado, A>(duelo: Duelo<E, A>, estado: E, azar: Azar): A => {
    let mejor: { accion: A; valor: number } | null = null;
    for (const accion of duelo.acciones(estado)) {
      const valor =
        valorar(duelo, duelo.aplicar(estado, accion), estado.turno + turnos) + azar() * 0.5;
      if (!mejor || valor > mejor.valor) mejor = { accion, valor };
    }
    return mejor!.accion;
  };

export const ESTRATEGIAS_DUELO = {
  /** Toca lo primero que se puede tocar. */
  azar: <E extends Estado, A>(duelo: Duelo<E, A>, estado: E, azar: Azar): A =>
    unoDe(duelo.acciones(estado), azar),
  /** Piensa este turno y el siguiente. */
  prudente: prever(2),
  /** Sigue las pistas del juego. */
  pistas: <E extends Estado, A>(duelo: Duelo<E, A>, estado: E): A => duelo.plan(estado)![0]!,
} as const;
export type EstrategiaDuelo = keyof typeof ESTRATEGIAS_DUELO;

function simularDuelo<E extends Estado, A>(
  duelo: Duelo<E, A>,
  estrategia: EstrategiaDuelo,
  partidas: number,
): Resumen {
  const azar = azarConSemilla(1);
  return resumir(partidas, () => {
    let estado = duelo.inicio;
    while (estado.resultado === 'enCurso' && estado.turno < LIMITE) {
      estado = duelo.aplicar(estado, ESTRATEGIAS_DUELO[estrategia](duelo, estado, azar));
    }
    return estado;
  });
}

export function simularZancos(
  datos: DatosZancuda,
  estrategia: EstrategiaDuelo,
  partidas: number,
  preparacion: Preparacion = {},
): Resumen {
  return simularDuelo<EstadoZancos, ReturnType<typeof accionesZancos>[number]>(
    {
      inicio: iniciarZancos(datos, preparacion),
      acciones: (estado) => [...accionesZancos(estado), ...recursosZancos(estado)],
      aplicar: (estado, accion) => moverZancos(estado, accion).estado,
      plan: (estado) => planZancos(estado),
      avance: ({ orden }) => orden.length * 4,
    },
    estrategia,
    partidas,
  );
}

export function simularAcecho(
  datos: DatosGuardiana,
  estrategia: EstrategiaDuelo,
  partidas: number,
  preparacion: PreparacionAcecho = {},
): Resumen {
  return simularDuelo<EstadoAcecho, ReturnType<typeof accionesAcecho>[number]>(
    {
      inicio: iniciarAcecho(datos, preparacion),
      acciones: (estado) => [...accionesAcecho(estado), ...recursosAcecho(estado)],
      aplicar: (estado, accion) => moverAcecho(estado, accion).estado,
      plan: (estado) => planAcecho(estado),
      avance: (estado) => {
        const enNido = estado.telas.filter((sitio) => sitio === 'nido').length;
        const { nido, telas } = estado.datos;
        // Con una tela en la mano, acercarse al nido; sin ella, a la tela que quede más cerca.
        const metas = estado.telas.includes('mano')
          ? [nido]
          : telas.filter((_, i) => estado.telas[i] === 'suelo');
        const lejos = Math.min(...metas.map((en) => Math.abs(en - estado.puesto)));
        return enNido * 12 + (estado.telas.includes('mano') ? 6 : 0) - lejos;
      },
    },
    estrategia,
    partidas,
  );
}

export function simularEnjambre(
  datos: DatosPolillas,
  estrategia: EstrategiaDuelo,
  partidas: number,
  preparacion: Preparacion = {},
): Resumen {
  return simularDuelo<EstadoEnjambre, ReturnType<typeof accionesEnjambre>[number]>(
    {
      inicio: iniciarEnjambre(datos, preparacion),
      acciones: (estado) => [...accionesEnjambre(estado), ...recursosEnjambre(estado)],
      aplicar: (estado, accion) => moverEnjambre(estado, accion).estado,
      plan: (estado) => planEnjambre(estado),
      avance: ({ nubes }) => {
        const [x, y] = datos.lamparas[datos.farol]!;
        return nubes.reduce(
          (suma, nube) =>
            suma + (nube ? -Math.max(Math.abs(nube[0] - x), Math.abs(nube[1] - y)) : 14),
          0,
        );
      },
    },
    estrategia,
    partidas,
  );
}

export function simularPulmones(
  datos: DatosBostezo,
  estrategia: EstrategiaDuelo,
  partidas: number,
  preparacion: Preparacion = {},
): Resumen {
  return simularDuelo<EstadoPulmones, ReturnType<typeof accionesPulmones>[number]>(
    {
      inicio: iniciarPulmones(datos, preparacion),
      acciones: (estado) => [...accionesPulmones(estado), ...recursosPulmones(estado)],
      aplicar: (estado, accion) => moverPulmones(estado, accion).estado,
      plan: (estado) => planPulmones(estado),
      // Vale más el aire que ha llegado más adentro.
      avance: ({ pulmones }) => pulmones.reduce((suma, aire, i) => suma + aire * (i + 1) * 2, 0),
    },
    estrategia,
    partidas,
  );
}

export function simularRebote(
  datos: DatosTrompeton,
  estrategia: EstrategiaDuelo,
  partidas: number,
  preparacion: Preparacion = {},
): Resumen {
  return simularDuelo<EstadoRebote, ReturnType<typeof accionesRebote>[number]>(
    {
      inicio: iniciarRebote(datos, preparacion),
      acciones: (estado) => [...accionesRebote(estado), ...recursosRebote(estado)],
      aplicar: (estado, accion) => moverRebote(estado, accion).estado,
      plan: (estado) => planRebote(estado),
      // Va mejor cuantas más vueltas dé el próximo grito.
      avance: (estado) => {
        const { alcanza, planchas } = gritoDesde(estado);
        return (
          estado.oidos * 14 +
          (alcanza === 'trompeton' ? 8 : alcanza === 'afinador' ? -3 : planchas.length * 2)
        );
      },
    },
    estrategia,
    partidas,
  );
}
