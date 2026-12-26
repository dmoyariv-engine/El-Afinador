import {
  DESTINOS,
  ETAPAS,
  PANTALLA_DE,
  PANTALLAS,
  PISTAS,
  type Destino,
  type Dibujo,
  type Etapa,
  type Pantalla,
} from '../datos/aventura';

export interface Partida {
  readonly pantalla: Pantalla;
  /** Lo siguiente que hay que hacer. */
  readonly etapa: Etapa;
  /** Qué fue de Carcoma; null hasta decidirlo. */
  readonly carcoma: Destino | null;
}

const VERSION = 1;

export function nuevaPartida(): Partida {
  return { pantalla: 'llegada', etapa: 'tela', carcoma: null };
}

export function superada(partida: Partida, etapa: Etapa): boolean {
  return ETAPAS.indexOf(partida.etapa) > ETAPAS.indexOf(etapa);
}

/** Da por hecha una etapa. Si no era la que tocaba, no cambia nada. */
export function completar(partida: Partida, etapa: Exclude<Etapa, 'decision'>): Partida {
  return partida.etapa === etapa ? { ...partida, etapa: siguiente(etapa) } : partida;
}

export function decidir(partida: Partida, carcoma: Destino): Partida {
  return partida.etapa === 'decision'
    ? { ...partida, carcoma, etapa: siguiente('decision') }
    : partida;
}

/** El taller solo se alcanza con el portón abierto. */
export function irA(partida: Partida, pantalla: Pantalla): Partida {
  if (pantalla === 'taller' && !superada(partida, 'tubos')) return partida;
  return { ...partida, pantalla };
}

/** Dibujos de la pista. Cada vez que se pide en la misma etapa es más clara. */
export function pista(partida: Partida, vecesPedida: number): readonly Dibujo[] {
  if (PANTALLA_DE[partida.etapa] !== partida.pantalla) return ['salida'];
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
  const carcoma = DESTINOS.find((d) => d === datos.carcoma) ?? null;
  if (!pantalla || !etapa) return null;
  const partida: Partida = { pantalla, etapa, carcoma };
  const coherente =
    superada(partida, 'decision') === (carcoma !== null) &&
    (pantalla === 'llegada' || superada(partida, 'tubos'));
  return coherente ? partida : null;
}

function siguiente(etapa: Etapa): Etapa {
  return ETAPAS[Math.min(ETAPAS.indexOf(etapa) + 1, ETAPAS.length - 1)]!;
}
