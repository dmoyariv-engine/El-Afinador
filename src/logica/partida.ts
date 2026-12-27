import {
  DECISIONES,
  HECHOS,
  LUGAR_DE,
  PANTALLAS,
  PASOS,
  PISTAS,
  type Decision,
  type Dibujo,
  type Hecho,
  type Opcion,
  type Pantalla,
  type Rumbo,
} from '../datos/aventura';
import type { Herramienta } from '../datos/herramientas';
import { OBJETOS, SE_GASTA_EN, type Objeto } from '../datos/objetos';

type Decisiones = { readonly [D in Decision]: Opcion<D> | null };

export interface Partida extends Decisiones {
  readonly pantalla: Pantalla;
  readonly hechos: readonly Hecho[];
  /** Pantallas en las que ya se ha estado: son las que enseña el mapa. */
  readonly visitadas: readonly Pantalla[];
}

const VERSION = 2;
/** Lo que no hace falta para terminar. */
const OPCIONALES: readonly Hecho[] = ['huevo', 'consuelo'];

export function nuevaPartida(): Partida {
  return {
    pantalla: 'llegada',
    hechos: [],
    visitadas: ['llegada'],
    carcoma: null,
    zancuda: null,
    vapor: null,
    nido: null,
  };
}

export function hecho(partida: Partida, cual: Hecho): boolean {
  return partida.hechos.includes(cual);
}

/** Qué hace falta para que cada cosa pueda ocurrir. */
const REQUISITOS: Record<Hecho | Decision, (partida: Partida) => boolean> = {
  tela: () => true,
  tubos: (p) => hecho(p, 'tela'),
  cajon: (p) => hecho(p, 'tubos'),
  carcoma: (p) => hecho(p, 'cajon'),
  aceitera: (p) => p.carcoma !== null,
  // Solo hay fuego que llevarse si Carcoma se ha quedado soplando la fragua.
  ascua: (p) => p.carcoma === 'seQueda',
  galeria: (p) => p.carcoma !== null,
  valvulas: (p) => hecho(p, 'galeria'),
  jaula: (p) => hecho(p, 'valvulas'),
  // Carcoma enciende la caldera soplando; sin ella hay que traer un ascua.
  caldera: (p) => p.carcoma === 'acompana' || hecho(p, 'ascua'),
  palanca: (p) => hecho(p, 'aceitera'),
  presion: (p) => hecho(p, 'caldera') && hecho(p, 'palanca'),
  vapor: (p) => hecho(p, 'presion'),
  campanas: (p) => p.vapor !== null,
  manivela: (p) => hecho(p, 'campanas'),
  huevo: (p) => p.vapor !== null && hecho(p, 'jaula'),
  balanza: (p) => hecho(p, 'jaula'),
  zancuda: (p) => hecho(p, 'balanza'),
  // Si Zancuda se marcha no hay puente, y la reja queda al otro lado.
  puerta: (p) => p.zancuda === 'seQueda' && hecho(p, 'manivela'),
  consuelo: (p) => hecho(p, 'huevo') && !hecho(p, 'guardiana') && puedeEntrar(p, 'camara'),
  guardiana: (p) => puedeEntrar(p, 'camara'),
  nido: (p) => hecho(p, 'guardiana'),
  final: (p) => p.nido !== null,
};

/** Las decisiones sobre una criatura llevan su nombre, igual que el hecho de haberla afinado. */
const DECISION_TRAS: Partial<Record<Hecho, Decision>> = {
  carcoma: 'carcoma',
  zancuda: 'zancuda',
  presion: 'vapor',
  guardiana: 'nido',
};

/** Aún no ha ocurrido y ya puede ocurrir. */
export function toca(partida: Partida, cual: Hecho): boolean {
  return !hecho(partida, cual) && REQUISITOS[cual](partida);
}

export function tocaDecidir(partida: Partida, decision: Decision): boolean {
  const tras = HECHOS.find((cual) => DECISION_TRAS[cual] === decision)!;
  return partida[decision] === null && hecho(partida, tras);
}

/** Da por hecha una cosa. Si aún no tocaba, no cambia nada. */
export function completar(partida: Partida, cual: Hecho): Partida {
  return toca(partida, cual) ? { ...partida, hechos: [...partida.hechos, cual] } : partida;
}

/** Una decisión no se puede cambiar. */
export function decidir<D extends Decision>(
  partida: Partida,
  decision: D,
  opcion: Opcion<D>,
): Partida {
  return tocaDecidir(partida, decision) ? { ...partida, [decision]: opcion } : partida;
}

type Clave<P> = P extends readonly [infer A extends string, unknown, infer B extends string]
  ? `${A}-${B}`
  : never;
type ClavePaso = Clave<(typeof PASOS)[number]>;

const ABIERTO: Record<ClavePaso, (partida: Partida) => boolean> = {
  'llegada-taller': (p) => hecho(p, 'tubos'),
  'taller-galeria': (p) => p.carcoma !== null,
  'galeria-sotano': (p) => p.carcoma !== null,
  // El vapor de las casas lo agradecen los vecinos con una escala; el del órgano mueve el montacargas.
  'galeria-desvan': (p) => p.vapor === 'casas',
  'sotano-desvan': (p) => p.vapor === 'organo',
  'galeria-pasarela': (p) => hecho(p, 'jaula'),
  'pasarela-puente': (p) => hecho(p, 'balanza'),
  'puente-camara': (p) => p.zancuda === 'seQueda' && hecho(p, 'puerta'),
  // Zancuda sube al afinador por la claraboya que abren las campanas.
  'desvan-camara': (p) => p.zancuda === 'acompana' && hecho(p, 'campanas'),
};
const CONTRARIO: Record<Rumbo, Rumbo> = {
  izquierda: 'derecha',
  derecha: 'izquierda',
  arriba: 'abajo',
  abajo: 'arriba',
};

export interface Vecindad {
  readonly pantalla: Pantalla;
  readonly rumbo: Rumbo;
}

/** Pantallas a las que se puede pasar directamente desde otra. */
export function vecinas(partida: Partida, desde: Pantalla): readonly Vecindad[] {
  return PASOS.flatMap(([a, rumbo, b]): Vecindad[] => {
    if (!ABIERTO[`${a}-${b}` as ClavePaso](partida)) return [];
    if (a === desde) return [{ pantalla: b, rumbo }];
    if (b === desde) return [{ pantalla: a, rumbo: CONTRARIO[rumbo] }];
    return [];
  });
}

export function hayPaso(partida: Partida, a: Pantalla, b: Pantalla): boolean {
  return vecinas(partida, a).some(({ pantalla }) => pantalla === b);
}

/** Distancia a cada pantalla abierta y primer rumbo que hay que tomar. */
function rutas(
  partida: Partida,
  desde: Pantalla,
): ReadonlyMap<Pantalla, { readonly pasos: number; readonly rumbo: Rumbo | null }> {
  const vistas = new Map([[desde, { pasos: 0, rumbo: null as Rumbo | null }]]);
  // Un Map recorre también lo que se le añade durante el bucle.
  for (const [actual, { pasos, rumbo }] of vistas) {
    for (const vecina of vecinas(partida, actual)) {
      if (vistas.has(vecina.pantalla)) continue;
      vistas.set(vecina.pantalla, { pasos: pasos + 1, rumbo: rumbo ?? vecina.rumbo });
    }
  }
  return vistas;
}

export function puedeEntrar(partida: Partida, pantalla: Pantalla): boolean {
  return rutas(partida, 'llegada').has(pantalla);
}

/** Si no hay camino hasta la pantalla, no cambia nada. */
export function irA(partida: Partida, pantalla: Pantalla): Partida {
  if (!puedeEntrar(partida, pantalla)) return partida;
  const visitadas = partida.visitadas.includes(pantalla)
    ? partida.visitadas
    : [...partida.visitadas, pantalla];
  return { ...partida, pantalla, visitadas };
}

/** Herramientas que ya están en la caja. */
export function herramientas(partida: Partida): readonly Herramienta[] {
  const tiene: Herramienta[] = [];
  if (hecho(partida, 'cajon')) tiene.push('diapason');
  if (hecho(partida, 'jaula')) tiene.push('fuelle');
  return tiene;
}

/** Objetos encontrados que aún no se han gastado. */
export function objetos(partida: Partida): readonly Objeto[] {
  return OBJETOS.filter(
    (objeto) =>
      hecho(partida, objeto) &&
      !hecho(partida, SE_GASTA_EN[objeto]) &&
      // Afinada la Guardiana, el huevo vuelve con ella; sin puente, la manivela no abre nada.
      !(objeto === 'huevo' && hecho(partida, 'guardiana')) &&
      !(objeto === 'manivela' && partida.zancuda === 'acompana'),
  );
}

/** Lo que se puede hacer ahora mismo y lleva al final. */
export function pendientes(partida: Partida): readonly (Hecho | Decision)[] {
  return [
    ...(Object.keys(DECISIONES) as Decision[]).filter((d) => tocaDecidir(partida, d)),
    ...HECHOS.filter(
      (cual) =>
        toca(partida, cual) &&
        !OPCIONALES.includes(cual) &&
        // Si Zancuda ya viaja con el afinador, no hay reja que abrir.
        !(cual === 'manivela' && partida.zancuda === 'acompana'),
    ),
  ];
}

/** Dibujos de la pista. Cada vez que se pide es más clara; si hay varios caminos, los va alternando. */
export function pista(partida: Partida, vecesPedida: number): readonly Dibujo[] {
  const { pantalla } = partida;
  const aqui = [
    ...pendientes(partida),
    ...OPCIONALES.filter((cual) => toca(partida, cual)),
  ].filter((cual) => LUGAR_DE[cual] === pantalla);
  const suyas = aqui.flatMap((cual) => PISTAS[cual]);
  if (suyas.length) return suyas[Math.min(vecesPedida, suyas.length - 1)]!;

  const caminos = rutas(partida, pantalla);
  const lejos = pendientes(partida)
    .filter((cual) => caminos.has(LUGAR_DE[cual]))
    .sort((a, b) => caminos.get(LUGAR_DE[a])!.pasos - caminos.get(LUGAR_DE[b])!.pasos);
  const cual = lejos[vecesPedida % Math.max(lejos.length, 1)];
  if (!cual) return [];
  return [caminos.get(LUGAR_DE[cual])!.rumbo!, PISTAS[cual][0]!.at(-1)!];
}

export interface Ayudas {
  readonly herramientas: readonly Herramienta[];
  readonly templeExtra: number;
  readonly golpeParado: boolean;
  readonly calma: boolean;
}

/** Lo que las decisiones anteriores cambian en los combates 2 y 3. */
export function ayudas(partida: Partida): Ayudas {
  return {
    herramientas: [
      ...herramientas(partida),
      // Carcoma sopla una vez más, y con el órgano despierto todo resuena mejor.
      ...(partida.carcoma === 'acompana' ? (['fuelle'] as const) : []),
      ...(partida.vapor === 'organo' ? (['diapason'] as const) : []),
    ],
    // Los vecinos con vapor en casa mandan al afinador con algo caliente en el cuerpo.
    templeExtra: partida.vapor === 'casas' ? 1 : 0,
    // Zancuda se cruza una vez delante del golpe.
    golpeParado: partida.zancuda === 'acompana',
    // Con su huevo de vuelta, la Guardiana no pierde los nervios a mitad del combate.
    calma: hecho(partida, 'consuelo'),
  };
}

/** De 0 a 1: cuánto se ha afinado el barrio. La música empieza rota y se va arreglando. */
export function afinacion(partida: Partida): number {
  return partida.hechos.length / HECHOS.length;
}

export const FINALES = ['concierto', 'banda', 'silencio'] as const;
export type Final = (typeof FINALES)[number];

/** Cuántas criaturas se van con el afinador decide quién toca; el nido, si suena el órgano. */
export function desenlace({ carcoma, zancuda, nido }: Partida): Final {
  if (nido === 'tubo') return 'silencio';
  const viajeros = [carcoma === 'acompana', zancuda === 'acompana', nido === 'viaje'];
  return viajeros.filter(Boolean).length >= 2 ? 'banda' : 'concierto';
}

export function guardar(partida: Partida): string {
  return JSON.stringify({ version: VERSION, ...partida });
}

/** Devuelve null si el texto no es una partida válida. */
export function leer(texto: string | null): Partida | null {
  if (!texto) return null;
  let datos: Record<string, unknown> | null;
  try {
    datos = JSON.parse(texto) as typeof datos;
  } catch {
    return null;
  }
  const hechos = datos?.['version'] === 1 ? hechosAntiguos(datos['etapa']) : datos?.['hechos'];
  if (!datos || !Array.isArray(hechos) || (datos['version'] !== 1 && datos['version'] !== VERSION)) {
    return null;
  }
  return reconstruir(datos, hechos);
}

/** Repite la partida paso a paso: así nunca se acepta un estado al que no se puede llegar. */
function reconstruir(datos: Record<string, unknown>, hechos: readonly unknown[]): Partida | null {
  let partida = nuevaPartida();
  for (const guardado of hechos) {
    const cual = HECHOS.find((h) => h === guardado);
    if (!cual || !toca(partida, cual)) return null;
    partida = completar(partida, cual);
    const decision = DECISION_TRAS[cual];
    if (!decision) continue;
    const opcion = DECISIONES[decision].find((o) => o === datos[decision]);
    if (opcion) partida = decidir(partida, decision, opcion);
  }
  const visitadas = Array.isArray(datos['visitadas'])
    ? datos['visitadas']
    : PANTALLAS.filter((p) => p !== 'sotano');
  for (const pantalla of PANTALLAS) {
    if (visitadas.includes(pantalla)) partida = irA(partida, pantalla);
  }
  const pantalla = PANTALLAS.find((p) => p === datos['pantalla']);
  return pantalla && puedeEntrar(partida, pantalla) ? irA(partida, pantalla) : null;
}

/** Las partidas de las fases 2 y 3 eran lineales: guardaban solo la etapa pendiente. */
const ETAPAS_ANTIGUAS: readonly (Hecho | 'decision')[] = [
  'tela',
  'tubos',
  'cajon',
  'carcoma',
  'decision',
  'galeria',
  'valvulas',
  'jaula',
  'balanza',
  'zancuda',
  'decision',
];

function hechosAntiguos(etapa: unknown): readonly Hecho[] | null {
  const nombre = etapa === 'decisionZancuda' ? 10 : etapa === 'camara' ? 11 : null;
  const hasta = nombre ?? ETAPAS_ANTIGUAS.findIndex((e) => e === etapa);
  if (hasta < 0) return null;
  return ETAPAS_ANTIGUAS.slice(0, hasta).filter((e) => e !== 'decision');
}
