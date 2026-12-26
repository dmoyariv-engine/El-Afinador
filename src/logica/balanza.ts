/** Puzle 3: una balanza de dos platos en la que un barril de corcho pesa más que el afinador. */
export interface EstadoBalanza {
  readonly barril: 'izquierda' | 'derecha';
  readonly afinador: 'suelo' | 'plato';
}

export type AccionBalanza = 'soplar' | 'subir' | 'bajar';

/**
 * 'cruza': el barril salta al otro plato. 'alto': el plato queda fuera de alcance.
 * 'elevado': el plato sube con el afinador encima, que es la solución.
 */
export type EfectoBalanza = 'cruza' | 'alto' | 'sube' | 'baja' | 'elevado' | 'nada';

export const BALANZA_INICIAL: EstadoBalanza = { barril: 'derecha', afinador: 'suelo' };

export function moverBalanza(
  estado: EstadoBalanza,
  accion: AccionBalanza,
): { readonly estado: EstadoBalanza; readonly efecto: EfectoBalanza } {
  switch (accion) {
    case 'soplar': {
      const barril = estado.barril === 'derecha' ? 'izquierda' : 'derecha';
      const elevado = estado.afinador === 'plato' && barril === 'derecha';
      return { estado: { ...estado, barril }, efecto: elevado ? 'elevado' : 'cruza' };
    }
    case 'subir':
      if (estado.afinador === 'plato') return { estado, efecto: 'nada' };
      // El plato izquierdo solo está abajo con el barril encima.
      if (estado.barril === 'derecha') return { estado, efecto: 'alto' };
      return { estado: { ...estado, afinador: 'plato' }, efecto: 'sube' };
    case 'bajar':
      if (estado.afinador === 'suelo') return { estado, efecto: 'nada' };
      return { estado: { ...estado, afinador: 'suelo' }, efecto: 'baja' };
  }
}
