import type { Punto } from '../datos/criaturas';
import { camino } from './busqueda';
import { avanzar, mismo, type Direccion } from './rayo';

/**
 * Patio del bastión, visto desde la muralla. Trompetón corre hacia el platillo que suena y no para hasta
 * que choca. Si choca con un cajón, lo empuja una casilla. Hay que hacer que embista el muro agrietado,
 * que solo cae si llega con carrera. Carcoma puede sentarse en una casilla: contra ella también se para.
 */
export interface DatosPatio {
  readonly columnas: number;
  readonly filas: number;
  readonly sale: Punto;
  readonly cajones: readonly Punto[];
  /** Estatuas y pozos: no se mueven. */
  readonly fijos: readonly Punto[];
  /** Casilla pegada a la grieta, y hacia dónde queda el muro. */
  readonly grieta: { readonly en: Punto; readonly hacia: Direccion };
  /** Casillas de carrera que hacen falta para tirarlo. */
  readonly carrera: number;
}

export const PATIO: DatosPatio = {
  columnas: 8,
  filas: 5,
  sale: [0, 0],
  cajones: [
    [0, 3],
    [3, 2],
  ],
  fijos: [
    [3, 1],
    [4, 1],
    [1, 1],
  ],
  grieta: { en: [7, 2], hacia: 'derecha' },
  carrera: 3,
};

export interface EstadoPatio {
  readonly trompeton: Punto;
  readonly cajones: readonly Punto[];
  readonly carcoma: Punto | null;
  readonly caido: boolean;
}

export type AccionPatio =
  | { readonly tipo: 'platillo'; readonly hacia: Direccion }
  | { readonly tipo: 'carcoma'; readonly en: Punto | null };

export interface PasoPatio {
  readonly estado: EstadoPatio;
  /** Casillas que ha corrido. */
  readonly corre: number;
  readonly choca: 'cajon' | 'carcoma' | 'pared' | 'grieta' | null;
  readonly empujado: number | null;
}

export const iniciarPatio = (datos = PATIO): EstadoPatio => ({
  trompeton: datos.sale,
  cajones: datos.cajones,
  carcoma: null,
  caido: false,
});

const enPatio = ({ columnas, filas }: DatosPatio, [x, y]: Punto): boolean =>
  x >= 0 && y >= 0 && x < columnas && y < filas;

export const PLATILLOS: readonly Direccion[] = ['arriba', 'derecha', 'abajo', 'izquierda'];

export function moverPatio(estado: EstadoPatio, accion: AccionPatio, datos = PATIO): PasoPatio {
  const nada: PasoPatio = { estado, corre: 0, choca: null, empujado: null };
  if (estado.caido) return nada;
  const firme = (en: Punto): boolean =>
    !enPatio(datos, en) || datos.fijos.some((fijo) => mismo(fijo, en));
  if (accion.tipo === 'carcoma') {
    const { en } = accion;
    const ocupada =
      en && (firme(en) || mismo(en, estado.trompeton) || estado.cajones.some((c) => mismo(c, en)));
    return ocupada ? nada : { ...nada, estado: { ...estado, carcoma: en } };
  }
  const { hacia } = accion;
  let aqui = estado.trompeton;
  for (let corre = 0; ; corre++) {
    const delante = avanzar(aqui, hacia);
    const cajon = estado.cajones.findIndex((c) => mismo(c, delante));
    const conCarcoma = estado.carcoma !== null && mismo(estado.carcoma, delante);
    if (cajon < 0 && !conCarcoma && !firme(delante)) {
      aqui = delante;
      continue;
    }
    const nuevo = { ...estado, trompeton: aqui };
    if (cajon >= 0) {
      const detras = avanzar(delante, hacia);
      const cede =
        corre > 0 &&
        !firme(detras) &&
        !(estado.carcoma && mismo(estado.carcoma, detras)) &&
        !estado.cajones.some((c) => mismo(c, detras));
      return {
        estado: cede
          ? { ...nuevo, cajones: estado.cajones.map((c, i) => (i === cajon ? detras : c)) }
          : nuevo,
        corre,
        choca: 'cajon',
        empujado: cede ? cajon : null,
      };
    }
    if (conCarcoma) return { estado: nuevo, corre, choca: 'carcoma', empujado: null };
    const { grieta, carrera } = datos;
    const cae = mismo(aqui, grieta.en) && hacia === grieta.hacia && corre >= carrera;
    return {
      estado: { ...nuevo, caido: cae },
      corre,
      choca: cae ? 'grieta' : 'pared',
      empujado: null,
    };
  }
}

export function planPatio(
  estado: EstadoPatio,
  conCarcoma = false,
  datos = PATIO,
): readonly AccionPatio[] | null {
  const correr = PLATILLOS.map((hacia) => ({ tipo: 'platillo', hacia }) as const);
  const casillas = Array.from({ length: datos.columnas * datos.filas }, (_, i): Punto => [
    i % datos.columnas,
    Math.floor(i / datos.columnas),
  ]);
  const sentar = casillas.map((en) => ({ tipo: 'carcoma', en }) as const);
  return camino<EstadoPatio, AccionPatio>(estado, {
    acciones: (e) => (conCarcoma && !e.carcoma ? [...correr, ...sentar] : correr),
    aplicar: (e, accion) => moverPatio(e, accion, datos).estado,
    resuelto: ({ caido }) => caido,
    clave: ({ trompeton, cajones, carcoma }) => [trompeton, ...cajones, 'c', carcoma].join('|'),
  });
}
