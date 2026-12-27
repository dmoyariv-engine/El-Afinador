import {
  BARRIOS,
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

const VERSION = 3;
/** Lo que no hace falta para terminar. */
const OPCIONALES: readonly Hecho[] = ['huevo', 'consuelo', 'retal', 'remiendo'];

export function nuevaPartida(): Partida {
  return {
    pantalla: 'llegada',
    hechos: [],
    visitadas: ['llegada'],
    carcoma: null,
    zancuda: null,
    vapor: null,
    nido: null,
    polillas: null,
    bostezo: null,
  };
}

export function hecho(partida: Partida, cual: Hecho): boolean {
  return partida.hechos.includes(cual);
}

/** Qué hace falta para que cada cosa pueda ocurrir. */
const REQUISITOS: Record<Hecho | Decision, (partida: Partida) => boolean> = {
  tela: () => true,
  fieltro: (p) => hecho(p, 'tela'),
  tubos: (p) => hecho(p, 'fieltro'),
  corchos: (p) => hecho(p, 'tubos'),
  cesta: (p) => hecho(p, 'corchos'),
  cajon: (p) => hecho(p, 'cesta'),
  carcoma: (p) => hecho(p, 'cajon'),
  aceitera: (p) => p.carcoma !== null,
  // Solo hay fuego que llevarse si Carcoma se ha quedado soplando la fragua.
  ascua: (p) => p.carcoma === 'seQueda',
  // Con el diapasón se despierta a la farola que no lo era.
  farola: (p) => p.carcoma !== null,
  galeria: (p) => p.carcoma !== null,
  valvulas: (p) => hecho(p, 'galeria'),
  jaula: (p) => hecho(p, 'valvulas'),
  // Carcoma enciende la caldera soplando; sin ella hay que traer un ascua.
  caldera: (p) => p.carcoma === 'acompana' || hecho(p, 'ascua'),
  junta: (p) => hecho(p, 'aceitera'),
  presion: (p) => hecho(p, 'caldera') && hecho(p, 'junta'),
  vapor: (p) => hecho(p, 'presion'),
  // Sin vapor las campanas están mudas, aunque se llegue antes al desván por los tejados.
  campanas: (p) => p.vapor !== null,
  manivela: (p) => hecho(p, 'campanas'),
  huevo: (p) => puedeEntrar(p, 'desvan') && hecho(p, 'jaula'),
  balanza: (p) => hecho(p, 'jaula'),
  // Hasta que despierta en los tejados, en el puente no hay nadie.
  zancuda: (p) => hecho(p, 'balanza') && hecho(p, 'farola'),
  // Si Zancuda se marcha no hay puente, y la reja queda al otro lado.
  puerta: (p) => p.zancuda === 'seQueda' && hecho(p, 'manivela'),
  consuelo: (p) => hecho(p, 'huevo') && !hecho(p, 'guardiana') && puedeEntrar(p, 'camara'),
  guardiana: (p) => puedeEntrar(p, 'camara'),
  nido: (p) => hecho(p, 'guardiana'),
  registro: (p) => p.nido !== null,
  cuerda: (p) => hecho(p, 'registro'),
  carros: (p) => hecho(p, 'cuerda'),
  // Corcho viajaba escondido en uno de los carros.
  tapon: (p) => hecho(p, 'carros'),
  cortina: (p) => hecho(p, 'cuerda'),
  farol: (p) => hecho(p, 'cortina'),
  llama: (p) => hecho(p, 'farol'),
  patron: (p) => hecho(p, 'carros'),
  parche: (p) => hecho(p, 'cortina') && hecho(p, 'patron'),
  retal: (p) => hecho(p, 'parche'),
  remiendo: (p) => hecho(p, 'retal'),
  fuelles: (p) => hecho(p, 'parche'),
  // Sin el farol encendido, en la mina no se ve nada.
  rueda: (p) => hecho(p, 'llama'),
  eje: (p) => hecho(p, 'rueda') && hecho(p, 'carros'),
  ritmo: (p) => hecho(p, 'fuelles') && hecho(p, 'eje'),
  galerias: (p) => hecho(p, 'llama'),
  polillas: (p) => hecho(p, 'galerias'),
  fuga: (p) => hecho(p, 'tapon'),
  nivel: (p) => hecho(p, 'fuga'),
  // Para despertar a Bostezo hace falta el barrio entero.
  boca: (p) => hecho(p, 'ritmo') && hecho(p, 'nivel') && p.polillas !== null,
  bostezo: (p) => hecho(p, 'boca'),
  aliento: (p) => p.bostezo !== null,
};

/** Las decisiones sobre una criatura llevan su nombre, igual que el hecho de haberla afinado. */
const DECISION_TRAS: Partial<Record<Hecho, Decision>> = {
  carcoma: 'carcoma',
  zancuda: 'zancuda',
  presion: 'vapor',
  guardiana: 'nido',
  polillas: 'polillas',
  bostezo: 'bostezo',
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
  'llegada-calle': (p) => hecho(p, 'tubos'),
  'calle-taller': (p) => hecho(p, 'cesta'),
  // Con la calle despierta, el farolero descuelga su escala.
  'calle-tejados': (p) => p.carcoma !== null,
  // Al levantarse, Zancuda tumba una chimenea que llega hasta el desván.
  'tejados-desvan': (p) => hecho(p, 'farola'),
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
  // Al tirar del registro se abre el suelo de la cámara.
  'camara-pozo': (p) => hecho(p, 'registro'),
  'pozo-plaza': (p) => hecho(p, 'cuerda'),
  'plaza-curtiduria': () => true,
  'plaza-entonadores': (p) => hecho(p, 'carros'),
  'plaza-mina': () => true,
  // Con luz se ve la rampa del carbón que baja de la caldera.
  'sotano-mina': (p) => hecho(p, 'llama'),
  'entonadores-columnas': () => true,
  'columnas-garganta': (p) => hecho(p, 'nivel'),
  'mina-garganta': (p) => p.bostezo !== null,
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

type Paso = (typeof PASOS)[number];

const abiertos = (partida: Partida): readonly Paso[] =>
  PASOS.filter(([a, , b]) => ABIERTO[`${a}-${b}` as ClavePaso](partida));

const desdeAqui = (pasos: readonly Paso[], desde: Pantalla): readonly Vecindad[] =>
  pasos.flatMap(([a, rumbo, b]): Vecindad[] => {
    if (a === desde) return [{ pantalla: b, rumbo }];
    if (b === desde) return [{ pantalla: a, rumbo: CONTRARIO[rumbo] }];
    return [];
  });

/** Pantallas a las que se puede pasar directamente desde otra. */
export function vecinas(partida: Partida, desde: Pantalla): readonly Vecindad[] {
  return desdeAqui(abiertos(partida), desde);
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
  const mapa = abiertos(partida);
  // Un Map recorre también lo que se le añade durante el bucle.
  for (const [actual, { pasos, rumbo }] of vistas) {
    for (const vecina of desdeAqui(mapa, actual)) {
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

/** Cuando solo falta despertar a Bostezo, los vecinos dejan sus puestos y esperan en la garganta. */
export function reunidos(partida: Partida): boolean {
  return toca(partida, 'boca') || (hecho(partida, 'boca') && !hecho(partida, 'aliento'));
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

/** Dónde ocurre una cosa en esta partida. */
export function lugarDe(partida: Partida, cual: Hecho | Decision): Pantalla {
  // Si Carcoma viaja con el afinador, el remiendo se le cose allí mismo.
  if (cual === 'remiendo' && partida.carcoma === 'acompana') return 'curtiduria';
  return LUGAR_DE[cual];
}

/** Dibujos de la pista. Cada vez que se pide es más clara; si hay varios caminos, los va alternando. */
export function pista(partida: Partida, vecesPedida: number): readonly Dibujo[] {
  const { pantalla } = partida;
  const aqui = [
    ...pendientes(partida),
    ...OPCIONALES.filter((cual) => toca(partida, cual)),
  ].filter((cual) => lugarDe(partida, cual) === pantalla);
  const suyas = aqui.flatMap((cual) => PISTAS[cual]);
  if (suyas.length) return suyas[Math.min(vecesPedida, suyas.length - 1)]!;

  const caminos = rutas(partida, pantalla);
  const lejos = pendientes(partida)
    .filter((cual) => caminos.has(lugarDe(partida, cual)))
    .sort((a, b) => caminos.get(lugarDe(partida, a))!.pasos - caminos.get(lugarDe(partida, b))!.pasos);
  const cual = lejos[vecesPedida % Math.max(lejos.length, 1)];
  if (!cual) return [];
  return [caminos.get(lugarDe(partida, cual))!.rumbo!, PISTAS[cual][0]!.at(-1)!];
}

export interface Ayudas {
  readonly herramientas: readonly Herramienta[];
  readonly templeExtra: number;
  readonly golpeParado: boolean;
  readonly calma: boolean;
}

/** Lo que las decisiones anteriores cambian en los combates que vienen después. */
export function ayudas(partida: Partida): Ayudas {
  return {
    herramientas: [
      ...herramientas(partida),
      // Carcoma sopla una vez más, y con el órgano despierto todo resuena mejor.
      ...(partida.carcoma === 'acompana' || hecho(partida, 'remiendo')
        ? (['fuelle'] as const)
        : []),
      ...(partida.vapor === 'organo' ? (['diapason'] as const) : []),
    ],
    // Con algo caliente en el cuerpo y el faro encendido se aguanta más.
    templeExtra: (partida.vapor === 'casas' ? 1 : 0) + (partida.polillas === 'seQueda' ? 1 : 0),
    // Una vez por combate, alguien se cruza delante: Zancuda, el enjambre o Carcoma remendada.
    golpeParado:
      partida.zancuda === 'acompana' ||
      partida.polillas === 'acompana' ||
      (partida.carcoma === 'acompana' && hecho(partida, 'remiendo')),
    // Con su huevo de vuelta, la Guardiana no pierde los nervios a mitad del combate.
    calma: hecho(partida, 'consuelo'),
  };
}

/** Barrio en el que está el afinador, contando desde 0. */
export function barrio(partida: Partida): number {
  return BARRIOS.findIndex(({ pantallas }) => pantallas.includes(partida.pantalla));
}

/** De 0 a 1: cuánto se ha afinado este barrio. La música empieza rota y se va arreglando. */
export function afinacion(partida: Partida): number {
  const cual = barrio(partida);
  const desde = cual === 0 ? 0 : HECHOS.indexOf(BARRIOS[cual - 1]!.cierre) + 1;
  const suyos = HECHOS.slice(desde, HECHOS.indexOf(BARRIOS[cual]!.cierre) + 1);
  return suyos.filter((cual) => hecho(partida, cual)).length / suyos.length;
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
  const hechos = datos?.['hechos'];
  // Las partidas de la demo no sirven: el barrio ha cambiado por completo.
  if (!datos || datos['version'] !== VERSION || !Array.isArray(hechos)) return null;
  return reconstruir(datos, hechos);
}

/** Repite la partida paso a paso: así nunca se acepta un estado al que no se puede llegar. */
function reconstruir(datos: Record<string, unknown>, hechos: readonly unknown[]): Partida | null {
  let partida = nuevaPartida();
  for (const guardado of hechos) {
    // Cuando solo había un barrio, el registro de la cámara era el final.
    const cual = guardado === 'final' ? 'registro' : HECHOS.find((h) => h === guardado);
    if (!cual || !toca(partida, cual)) return null;
    partida = completar(partida, cual);
    const decision = DECISION_TRAS[cual];
    if (!decision) continue;
    const opcion = DECISIONES[decision].find((o) => o === datos[decision]);
    if (opcion) partida = decidir(partida, decision, opcion);
  }
  const visitadas: readonly unknown[] = Array.isArray(datos['visitadas']) ? datos['visitadas'] : [];
  for (const pantalla of PANTALLAS) {
    if (visitadas.includes(pantalla)) partida = irA(partida, pantalla);
  }
  const pantalla = PANTALLAS.find((p) => p === datos['pantalla']);
  return pantalla && puedeEntrar(partida, pantalla) ? irA(partida, pantalla) : null;
}
