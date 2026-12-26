import {
  DESTINOS,
  ETAPAS,
  LLAVE_DE,
  PANTALLA_DE,
  PANTALLAS,
  PISTAS,
  type Destino,
  type Dibujo,
  type Etapa,
  type Pantalla,
} from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';

export interface Partida {
  readonly pantalla: Pantalla;
  /** Lo siguiente que hay que hacer. */
  readonly etapa: Etapa;
  /** Qué fue de cada criatura; null hasta decidirlo. */
  readonly carcoma: Destino | null;
  readonly zancuda: Destino | null;
}

const VERSION = 1;

/** Etapa en la que se decide el destino de cada criatura. */
const DECISION_DE = { carcoma: 'decision', zancuda: 'decisionZancuda' } as const satisfies Record<
  IdCriatura,
  Etapa
>;
type Decision = (typeof DECISION_DE)[IdCriatura];

export function nuevaPartida(): Partida {
  return { pantalla: 'llegada', etapa: 'tela', carcoma: null, zancuda: null };
}

export function superada(partida: Partida, etapa: Etapa): boolean {
  return ETAPAS.indexOf(partida.etapa) > ETAPAS.indexOf(etapa);
}

/** Da por hecha una etapa. Si no era la que tocaba, no cambia nada. */
export function completar(partida: Partida, etapa: Exclude<Etapa, Decision>): Partida {
  return partida.etapa === etapa ? { ...partida, etapa: siguiente(etapa) } : partida;
}

export function decidir(partida: Partida, criatura: IdCriatura, destino: Destino): Partida {
  const etapa = DECISION_DE[criatura];
  return partida.etapa === etapa
    ? { ...partida, [criatura]: destino, etapa: siguiente(etapa) }
    : partida;
}

export function puedeEntrar(partida: Partida, pantalla: Pantalla): boolean {
  const llave = LLAVE_DE[pantalla];
  return llave === null || superada(partida, llave);
}

/** Si la pantalla aún está cerrada, no cambia nada. */
export function irA(partida: Partida, pantalla: Pantalla): Partida {
  return puedeEntrar(partida, pantalla) ? { ...partida, pantalla } : partida;
}

/** Herramientas que ya están en la caja. */
export function herramientas(partida: Partida): readonly Herramienta[] {
  const tiene: Herramienta[] = [];
  if (superada(partida, 'cajon')) tiene.push('diapason');
  if (superada(partida, 'jaula')) tiene.push('fuelle');
  return tiene;
}

/** Dibujos de la pista. Cada vez que se pide en la misma etapa es más clara. */
export function pista(partida: Partida, vecesPedida: number): readonly Dibujo[] {
  const camino =
    PANTALLAS.indexOf(PANTALLA_DE[partida.etapa]) - PANTALLAS.indexOf(partida.pantalla);
  if (camino !== 0) return [camino > 0 ? 'salida' : 'vuelta'];
  const pistas = PISTAS[partida.etapa];
  return pistas[Math.min(vecesPedida, pistas.length - 1)]!;
}

export function guardar(partida: Partida): string {
  return JSON.stringify({ version: VERSION, ...partida });
}

/** Devuelve null si el texto no es una partida válida de esta versión. */
export function leer(texto: string | null): Partida | null {
  if (!texto) return null;
  let datos: Partial<Record<'version' | keyof Partida, unknown>> | null;
  try {
    datos = JSON.parse(texto) as typeof datos;
  } catch {
    return null;
  }
  if (datos?.version !== VERSION) return null;
  const pantalla = PANTALLAS.find((p) => p === datos.pantalla);
  const etapa = ETAPAS.find((e) => e === datos.etapa);
  // Las partidas de la fase 2 no guardaban a Zancuda: se leen como aún sin decidir.
  const carcoma = DESTINOS.find((d) => d === datos.carcoma) ?? null;
  const zancuda = DESTINOS.find((d) => d === datos.zancuda) ?? null;
  if (!pantalla || !etapa) return null;
  const partida: Partida = { pantalla, etapa, carcoma, zancuda };
  const coherente =
    superada(partida, 'decision') === (carcoma !== null) &&
    superada(partida, 'decisionZancuda') === (zancuda !== null) &&
    puedeEntrar(partida, pantalla);
  return coherente ? partida : null;
}

function siguiente(etapa: Etapa): Etapa {
  return ETAPAS[Math.min(ETAPAS.indexOf(etapa) + 1, ETAPAS.length - 1)]!;
}
