import { escribir, leerClave } from './guardado';

const CLAVE = 'el-afinador.ajustes';
export const VOLUMEN_MAXIMO = 5;

export interface Ajustes {
  /** De 0 a VOLUMEN_MAXIMO. */
  readonly musica: number;
  readonly efectos: number;
  readonly vibracion: boolean;
  /** Sin sacudidas ni balanceos de cámara. */
  readonly menosMovimiento: boolean;
}

function leerAjustes(): Ajustes {
  let datos: Partial<Record<keyof Ajustes, unknown>> = {};
  try {
    datos = (JSON.parse(leerClave(CLAVE) ?? '{}') as typeof datos | null) ?? {};
  } catch {
    // Un ajuste estropeado no debe impedir jugar.
  }
  const volumen = (valor: unknown): number =>
    typeof valor === 'number' && Number.isInteger(valor) && valor >= 0 && valor <= VOLUMEN_MAXIMO
      ? valor
      : VOLUMEN_MAXIMO;
  return {
    musica: volumen(datos.musica),
    efectos: volumen(datos.efectos),
    vibracion: datos.vibracion !== false,
    menosMovimiento:
      typeof datos.menosMovimiento === 'boolean'
        ? datos.menosMovimiento
        : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}

let actuales: Ajustes | null = null;

export function ajustes(): Ajustes {
  return (actuales ??= leerAjustes());
}

export function cambiarAjustes(cambio: Partial<Ajustes>): Ajustes {
  actuales = { ...ajustes(), ...cambio };
  escribir(CLAVE, JSON.stringify(actuales));
  return actuales;
}

/** Vibración corta, si el móvil la admite y no se ha desactivado. */
export function vibrar(ms: number): void {
  if (ajustes().vibracion) navigator.vibrate?.(ms);
}
