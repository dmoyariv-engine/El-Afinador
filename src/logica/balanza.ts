import { camino } from './busqueda';

/**
 * Pasarela. Una balanza de dos platos: solo se alcanza el que está abajo. Para subir hay que dejar el
 * otro lado un punto más pesado, ni menos ni más. El barril de corcho pesa más que el afinador.
 */
export type Lado = 'izquierda' | 'derecha';
export type SitioPesa = 'suelo' | 'mano' | Lado;

export interface EstadoBalanza {
  readonly barril: Lado;
  /** Dónde está cada pesa de PESAS. */
  readonly pesas: readonly SitioPesa[];
  /** El plato en el que se puede subir es siempre el izquierdo. */
  readonly afinador: 'suelo' | 'plato';
}

export type AccionBalanza =
  | { readonly tipo: 'coger'; readonly pesa: number }
  | { readonly tipo: 'dejar'; readonly en: 'suelo' | Lado }
  | { readonly tipo: 'soplar' }
  | { readonly tipo: 'subir' }
  | { readonly tipo: 'bajar' };

/**
 * 'alto': el plato queda fuera de alcance. 'poco': no llega a levantarlo. 'elevado': sube despacio, que
 * es la solución. 'catapulta': sube tan deprisa que el afinador sale volando.
 */
export type EfectoBalanza = 'hecho' | 'alto' | 'poco' | 'elevado' | 'catapulta' | 'nada';

export const PESAS: readonly number[] = [2, 3];
export const PESO_BARRIL = 4;
export const PESO_AFINADOR = 2;
export const BALANZA_INICIAL: EstadoBalanza = {
  barril: 'derecha',
  pesas: ['suelo', 'derecha'],
  afinador: 'suelo',
};
export const BALANZA_RESUELTA: EstadoBalanza = {
  barril: 'izquierda',
  pesas: ['derecha', 'izquierda'],
  afinador: 'suelo',
};

const peso = (estado: EstadoBalanza, lado: Lado): number =>
  (estado.barril === lado ? PESO_BARRIL : 0) +
  (lado === 'izquierda' && estado.afinador === 'plato' ? PESO_AFINADOR : 0) +
  estado.pesas.reduce((suma, sitio, i) => suma + (sitio === lado ? PESAS[i]! : 0), 0);

/** Positivo si cae hacia la derecha. */
export function desnivel(estado: EstadoBalanza): number {
  return peso(estado, 'derecha') - peso(estado, 'izquierda');
}

/** Un plato se alcanza si no está por encima del otro. */
export function alAlcance(estado: EstadoBalanza, lado: Lado): boolean {
  const cae = desnivel(estado);
  return lado === 'derecha' ? cae >= 0 : cae <= 0;
}

interface PasoBalanza {
  readonly estado: EstadoBalanza;
  readonly efecto: EfectoBalanza;
}

export function moverBalanza(estado: EstadoBalanza, accion: AccionBalanza): PasoBalanza {
  const nada: PasoBalanza = { estado, efecto: 'nada' };
  const enPlato = estado.afinador === 'plato';
  const llevada = estado.pesas.indexOf('mano');
  switch (accion.tipo) {
    case 'coger': {
      const sitio = estado.pesas[accion.pesa];
      if (enPlato || llevada >= 0 || !sitio || sitio === 'mano') return nada;
      if (sitio !== 'suelo' && !alAlcance(estado, sitio)) return { estado, efecto: 'alto' };
      return { estado: ponerPesa(estado, accion.pesa, 'mano'), efecto: 'hecho' };
    }
    case 'dejar':
      if (enPlato || llevada < 0) return nada;
      if (accion.en !== 'suelo' && !alAlcance(estado, accion.en)) return { estado, efecto: 'alto' };
      return { estado: ponerPesa(estado, llevada, accion.en), efecto: 'hecho' };
    case 'soplar':
      return soplarBarril(estado, llevada);
    case 'subir':
      if (enPlato || llevada >= 0) return nada;
      if (!alAlcance(estado, 'izquierda')) return { estado, efecto: 'alto' };
      return { estado: { ...estado, afinador: 'plato' }, efecto: 'hecho' };
    case 'bajar':
      return enPlato ? { estado: { ...estado, afinador: 'suelo' }, efecto: 'hecho' } : nada;
  }
}

function soplarBarril(estado: EstadoBalanza, llevada: number): PasoBalanza {
  // Con una pesa en brazos no se puede soplar.
  if (llevada >= 0) return { estado, efecto: 'nada' };
  if (estado.afinador === 'suelo') {
    const barril = estado.barril === 'derecha' ? 'izquierda' : 'derecha';
    return { estado: { ...estado, barril }, efecto: 'hecho' };
  }
  if (estado.barril === 'derecha') return { estado, efecto: 'nada' };
  const soplado: EstadoBalanza = { ...estado, barril: 'derecha' };
  const cae = desnivel(soplado);
  if (cae <= 0) return { estado: soplado, efecto: 'poco' };
  if (cae === 1) return { estado: soplado, efecto: 'elevado' };
  return { estado: { ...soplado, afinador: 'suelo' }, efecto: 'catapulta' };
}

function ponerPesa(estado: EstadoBalanza, pesa: number, sitio: SitioPesa): EstadoBalanza {
  return { ...estado, pesas: estado.pesas.map((en, i) => (i === pesa ? sitio : en)) };
}

const ACCIONES: readonly AccionBalanza[] = [
  ...PESAS.map((_, pesa) => ({ tipo: 'coger', pesa }) as const),
  { tipo: 'dejar', en: 'izquierda' },
  { tipo: 'dejar', en: 'derecha' },
  { tipo: 'dejar', en: 'suelo' },
  { tipo: 'soplar' },
  { tipo: 'subir' },
  { tipo: 'bajar' },
];

export function planBalanza(estado: EstadoBalanza): readonly AccionBalanza[] | null {
  interface Nodo {
    readonly balanza: EstadoBalanza;
    readonly elevado: boolean;
  }
  return camino<Nodo, AccionBalanza>(
    { balanza: estado, elevado: false },
    {
      acciones: () => ACCIONES,
      aplicar: ({ balanza }, accion) => {
        const { estado: nuevo, efecto } = moverBalanza(balanza, accion);
        return { balanza: nuevo, elevado: efecto === 'elevado' };
      },
      resuelto: ({ elevado }) => elevado,
      clave: ({ balanza, elevado }) => JSON.stringify([balanza, elevado]),
    },
  );
}
