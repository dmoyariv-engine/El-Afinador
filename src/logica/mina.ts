import { camino } from './busqueda';

/**
 * La mina de polvo. Las polillas se van pegando al farol: a cada paso alumbra menos, y a oscuras no se
 * puede seguir. Una vela puesta en un gancho las entretiene, y desde allí el farol vuelve a alumbrar
 * entero. Solo hay dos velas, y para recuperarlas hay que volver a una de las bocas. Quien sabe dar una
 * zancada salta la galería hundida; con la Guardiana el farol dura más, y si hay vapor en las casas, los
 * vecinos han dejado una vela puesta.
 */
export const LUZ = 3;
export const LUZ_CON_GUARDIANA = 5;
export const VELAS = 2;
/** Gancho en el que los vecinos dejan su vela. */
const VELA_VECINA = 11;

export interface AyudasMina {
  readonly guardiana: boolean;
  /** Lleva una vela más. */
  readonly vela: boolean;
  readonly vecinos: boolean;
  readonly zancada: boolean;
}
export const SIN_AYUDAS: AyudasMina = {
  guardiana: false,
  vela: false,
  vecinos: false,
  zancada: false,
};

export interface Sala {
  readonly x: number;
  readonly y: number;
  readonly que?: 'plaza' | 'sotano' | 'gancho' | 'rueda' | 'faro';
}

/** Salas de la mina, en su sitio de la pantalla. */
export const SALAS: readonly Sala[] = [
  { x: 110, y: 600, que: 'sotano' },
  { x: 290, y: 610 },
  { x: 270, y: 440 },
  { x: 110, y: 370, que: 'gancho' },
  { x: 170, y: 190 },
  { x: 370, y: 240, que: 'rueda' },
  { x: 470, y: 540, que: 'gancho' },
  { x: 460, y: 390 },
  { x: 610, y: 250, que: 'plaza' },
  { x: 650, y: 610 },
  { x: 640, y: 440 },
  { x: 800, y: 330, que: 'gancho' },
  { x: 840, y: 520 },
  { x: 850, y: 170 },
  { x: 1010, y: 610, que: 'gancho' },
  { x: 1000, y: 400 },
  { x: 1170, y: 500 },
  { x: 1150, y: 300 },
  { x: 1070, y: 160, que: 'faro' },
];

/** Galerías entre salas. */
export const GALERIAS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [1, 6],
  [2, 7],
  [6, 7],
  [6, 9],
  [7, 10],
  [8, 10],
  [9, 12],
  [10, 11],
  [11, 13],
  [12, 14],
  [12, 15],
  [14, 16],
  [15, 11],
  [16, 17],
  [17, 18],
];
/** Se hundió, y queda el hueco. */
export const HUNDIDA: readonly [number, number] = [13, 17];

export interface EstadoMina {
  /** Boca por la que se ha entrado: allí se vuelve si se apaga el farol. */
  readonly boca: number;
  readonly sala: number;
  readonly luz: number;
  /** Salas con una vela puesta. */
  readonly velas: readonly number[];
  readonly rueda: boolean;
  readonly ayudas: AyudasMina;
}

export type AccionMina = { readonly tipo: 'andar'; readonly a: number } | { readonly tipo: 'vela' };

/** 'apagado': las polillas tapan el farol y lo sacan de allí en volandas. */
export type EfectoMina = 'anda' | 'vela' | 'rueda' | 'faro' | 'apagado' | 'nada';

export const luzEntera = ({ guardiana }: AyudasMina): number =>
  guardiana ? LUZ_CON_GUARDIANA : LUZ;
const puestas = ({ vecinos }: AyudasMina): readonly number[] => (vecinos ? [VELA_VECINA] : []);

export function entrarEnMina(
  por: 'plaza' | 'sotano',
  rueda = false,
  ayudas = SIN_AYUDAS,
): EstadoMina {
  const boca = SALAS.findIndex(({ que }) => que === por);
  return { boca, sala: boca, luz: luzEntera(ayudas), velas: puestas(ayudas), rueda, ayudas };
}

/** Velas que lleva encima. */
export function velasLibres({ velas, ayudas }: EstadoMina): number {
  return VELAS + (ayudas.vela ? 1 : 0) + puestas(ayudas).length - velas.length;
}

export const esSalto = (a: number, b: number): boolean =>
  HUNDIDA.includes(a) && HUNDIDA.includes(b);

export function cercanas(sala: number, zancada = false): readonly number[] {
  const galerias = zancada ? [...GALERIAS, HUNDIDA] : GALERIAS;
  return galerias.flatMap(([a, b]) => (a === sala ? [b] : b === sala ? [a] : []));
}

const esBoca = (sala: number): boolean => ['plaza', 'sotano'].includes(SALAS[sala]!.que ?? '');

export function puedeVela(estado: EstadoMina): boolean {
  const { sala, velas } = estado;
  return SALAS[sala]!.que === 'gancho' && !velas.includes(sala) && velasLibres(estado) > 0;
}

export function moverMina(
  estado: EstadoMina,
  accion: AccionMina,
): { readonly estado: EstadoMina; readonly efecto: EfectoMina } {
  const entera = luzEntera(estado.ayudas);
  const vacias = puestas(estado.ayudas);
  if (accion.tipo === 'vela') {
    if (!puedeVela(estado)) return { estado, efecto: 'nada' };
    const velas = [...estado.velas, estado.sala];
    return { estado: { ...estado, velas, luz: entera }, efecto: 'vela' };
  }
  const { a } = accion;
  if (!cercanas(estado.sala, estado.ayudas.zancada).includes(a)) return { estado, efecto: 'nada' };
  const { que } = SALAS[a]!;
  if (esBoca(a)) {
    return { estado: { ...estado, boca: a, sala: a, luz: entera, velas: vacias }, efecto: 'anda' };
  }
  const luz = estado.velas.includes(a) ? entera : estado.luz - 1;
  const nuevo = { ...estado, sala: a, luz };
  if (que === 'faro') return { estado: nuevo, efecto: 'faro' };
  if (que === 'rueda' && !estado.rueda) {
    // Donde estaba la rueda queda un respiradero: el aire aparta a las polillas.
    return { estado: { ...nuevo, rueda: true, luz: entera }, efecto: 'rueda' };
  }
  // Con la última luz aún se puede colgar una vela, pero no dar otro paso.
  if (luz < 0 || (luz === 0 && !puedeVela(nuevo))) {
    return {
      estado: { ...estado, sala: estado.boca, luz: entera, velas: vacias },
      efecto: 'apagado',
    };
  }
  return { estado: nuevo, efecto: 'anda' };
}

/** Pasos hasta la rueda o hasta el faro sin quedarse a oscuras. */
export function planMina(estado: EstadoMina, meta: 'rueda' | 'faro'): readonly AccionMina[] | null {
  interface Nodo {
    readonly mina: EstadoMina;
    readonly efecto: EfectoMina;
  }
  return camino<Nodo, AccionMina>(
    { mina: estado, efecto: 'nada' },
    {
      acciones: ({ mina }) => [
        { tipo: 'vela' },
        ...cercanas(mina.sala, mina.ayudas.zancada).map((a) => ({ tipo: 'andar', a }) as const),
      ],
      aplicar: ({ mina }, accion) => {
        const paso = moverMina(mina, accion);
        return { mina: paso.estado, efecto: paso.efecto };
      },
      resuelto: ({ efecto }) => efecto === meta,
      vale: (_, { efecto }) => efecto !== 'apagado' && efecto !== 'nada',
      clave: ({ mina, efecto }) => JSON.stringify([mina, efecto === meta]),
    },
  );
}
