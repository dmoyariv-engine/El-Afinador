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
import { OFICIOS, type IdCompanero } from '../datos/companeros';
import type { IdCriatura } from '../datos/criaturas';
import { HABILIDADES, SE_APRENDE_DE, type Habilidad } from '../datos/habilidades';
import type { Herramienta } from '../datos/herramientas';
import { HALLAZGOS, OBJETOS, SE_GASTA_EN, type Hallazgo, type Objeto } from '../datos/objetos';
import type { Preparacion } from './preparacion';

type Decisiones = { readonly [D in Decision]: Opcion<D> | null };

export interface Partida extends Decisiones {
  readonly pantalla: Pantalla;
  readonly hechos: readonly Hecho[];
  /** Pantallas en las que ya se ha estado: son las que enseña el mapa. */
  readonly visitadas: readonly Pantalla[];
  /** Lo que ha aprendido de las criaturas afinadas. */
  readonly habilidades: readonly Habilidad[];
  /** Lo encontrado que no hacía falta, pero sirve para algo. */
  readonly hallazgos: readonly Hallazgo[];
}

const VERSION = 4;
/** Partidas de antes de que hubiera habilidades: les falta esa parte, pero lo demás vale. */
const VERSION_SIN_HABILIDADES = 3;
/** Lo que no hace falta para terminar. */
export const OPCIONALES: readonly Hecho[] = [
  'huevo',
  'consuelo',
  'retal',
  'remiendo',
  'plomada',
  'compas',
  'tulipa',
  'cobijo',
];
/** Lo que no hace falta porque un compañero lo suple. */
const SUPLIDO: { readonly [H in Hecho]?: (partida: Partida) => boolean } = {
  // Carcoma ablanda el óxido con su calor, y Zancuda mueve el eje pedaleando.
  aceitera: (p) => p.carcoma === 'acompana',
  rueda: (p) => p.zancuda === 'acompana',
  // Si Zancuda ya viaja con el afinador, no hay reja que abrir.
  manivela: (p) => p.zancuda === 'acompana',
  // Con el morrión puesto se cuela en la formación sin contestar a nadie.
  corneta: (p) => tiene(p, 'morrion'),
};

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
    metal: null,
    trompeton: null,
    habilidades: [],
    hallazgos: [],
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
  aceitera: (p) => p.carcoma !== null && !hecho(p, 'junta'),
  // Solo hay fuego que llevarse si Carcoma se ha quedado soplando la fragua.
  ascua: (p) => p.carcoma === 'seQueda',
  // Con el diapasón se despierta a la farola que no lo era.
  farola: (p) => p.carcoma !== null,
  galeria: (p) => p.carcoma !== null,
  valvulas: (p) => hecho(p, 'galeria'),
  jaula: (p) => hecho(p, 'valvulas'),
  // Carcoma enciende la caldera soplando; sin ella hay que traer un ascua.
  caldera: (p) => p.carcoma === 'acompana' || hecho(p, 'ascua'),
  junta: (p) => hecho(p, 'aceitera') || p.carcoma === 'acompana',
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
  rueda: (p) => hecho(p, 'llama') && !hecho(p, 'eje'),
  eje: (p) => (hecho(p, 'rueda') || p.zancuda === 'acompana') && hecho(p, 'carros'),
  ritmo: (p) => hecho(p, 'fuelles') && hecho(p, 'eje'),
  galerias: (p) => hecho(p, 'llama'),
  polillas: (p) => hecho(p, 'galerias'),
  fuga: (p) => hecho(p, 'tapon'),
  nivel: (p) => hecho(p, 'fuga'),
  // Para despertar a Bostezo hace falta el barrio entero.
  boca: (p) => hecho(p, 'ritmo') && hecho(p, 'nivel') && p.polillas !== null,
  bostezo: (p) => hecho(p, 'boca'),
  aliento: (p) => p.bostezo !== null,
  rafagas: (p) => hecho(p, 'aliento'),
  // En cuanto entra en el patio, Pío le quita el diapasón.
  robo: (p) => hecho(p, 'rafagas'),
  corneta: (p) => hecho(p, 'rafagas') && !hecho(p, 'desfile'),
  desfile: (p) => hecho(p, 'robo') && (hecho(p, 'corneta') || tiene(p, 'morrion')),
  pio: (p) => hecho(p, 'robo'),
  // Lo enciende con el farol que trae de Los Fuelles.
  horno: (p) => hecho(p, 'desfile'),
  metal: (p) => hecho(p, 'horno'),
  molde: (p) => hecho(p, 'desfile'),
  colada: (p) => p.metal !== null && hecho(p, 'molde'),
  // Una lengüeta recién fundida está desafinada: hace falta el diapasón.
  lengueta: (p) => hecho(p, 'colada') && hecho(p, 'pio'),
  plomada: (p) => hecho(p, 'colada'),
  compas: (p) => hecho(p, 'plomada'),
  senal: (p) => hecho(p, 'desfile'),
  tulipa: (p) => hecho(p, 'senal'),
  cobijo: (p) => hecho(p, 'tulipa'),
  muro: (p) => hecho(p, 'senal'),
  trompeton: (p) => hecho(p, 'muro'),
  metales: (p) => p.trompeton !== null && hecho(p, 'lengueta'),
};

const REQUISITOS_HALLAZGO: Record<Hallazgo, (partida: Partida) => boolean> = {
  // Se oye hueca la pared del taller.
  aceite: (p) => sabe(p, 'oreja'),
  // Si Carcoma se queda, en la fragua del barrio se puede forjar.
  hierro: (p) => p.carcoma === 'seQueda',
  // Al colgar el nido en una campana sobró tela.
  pano: (p) => p.nido === 'campana',
  // Alguien la dejó en un saliente al que solo se llega de una zancada.
  vela: (p) => sabe(p, 'zancada'),
  // Con un morrión puesto y sin pestañear, cualquiera parece de plomo.
  morrion: (p) => sabe(p, 'quieto') && hecho(p, 'robo'),
};

/** Las decisiones sobre una criatura llevan su nombre, igual que el hecho de haberla afinado. */
const DECISION_TRAS: Partial<Record<Hecho, Decision>> = {
  carcoma: 'carcoma',
  zancuda: 'zancuda',
  presion: 'vapor',
  guardiana: 'nido',
  polillas: 'polillas',
  bostezo: 'bostezo',
  horno: 'metal',
  trompeton: 'trompeton',
};

/** Aún no ha ocurrido y ya puede ocurrir. */
export function toca(partida: Partida, cual: Hecho): boolean {
  return !hecho(partida, cual) && REQUISITOS[cual](partida);
}

/** Se puede encontrar, y aún queda algo que hacer con ello. */
export function tocaHallar(partida: Partida, cual: Hallazgo): boolean {
  return (
    !partida.hallazgos.includes(cual) &&
    !hecho(partida, SE_GASTA_EN[cual]) &&
    REQUISITOS_HALLAZGO[cual](partida)
  );
}

export function hallar(partida: Partida, cual: Hallazgo): Partida {
  return tocaHallar(partida, cual)
    ? { ...partida, hallazgos: [...partida.hallazgos, cual] }
    : partida;
}

export function sabe(partida: Partida, habilidad: Habilidad): boolean {
  return partida.habilidades.includes(habilidad);
}

/** Lo que ya puede aprender de una criatura afinada. */
export function porAprender(partida: Partida): readonly Habilidad[] {
  return HABILIDADES.filter(
    (habilidad) => hecho(partida, SE_APRENDE_DE[habilidad]) && !sabe(partida, habilidad),
  );
}

export function aprender(partida: Partida, habilidad: Habilidad): Partida {
  return porAprender(partida).includes(habilidad)
    ? { ...partida, habilidades: [...partida.habilidades, habilidad] }
    : partida;
}

/** Quiénes viajan con el afinador. */
export function viajan(partida: Partida): readonly IdCompanero[] {
  const { carcoma, zancuda, nido, polillas, trompeton } = partida;
  return [
    ...(carcoma === 'acompana' ? (['carcoma'] as const) : []),
    ...(zancuda === 'acompana' ? (['zancuda'] as const) : []),
    // La Guardiana no se separa de su nido hasta que se abre el registro.
    ...(nido === 'viaje' && hecho(partida, 'registro') ? (['guardiana'] as const) : []),
    ...(polillas === 'acompana' ? (['polillas'] as const) : []),
    // Trompetón no se mueve de su sitio hasta que dé el toque.
    ...(trompeton === 'acompana' && hecho(partida, 'metales') ? (['trompeton'] as const) : []),
  ];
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
  // Con el aire de vuelta se abre la compuerta de la muralla.
  'entonadores-muralla': (p) => hecho(p, 'aliento'),
  'muralla-patio': (p) => hecho(p, 'rafagas'),
  'patio-banda': () => true,
  'banda-palomar': () => true,
  'patio-fundicion': (p) => hecho(p, 'desfile'),
  'fundicion-torre': () => true,
  'torre-bastion': (p) => hecho(p, 'senal'),
  // El muro que tira Trompetón es el del patio.
  'bastion-patio': (p) => hecho(p, 'muro'),
  // Las trompetas giran y se convierten en puentes.
  'pasarela-muralla': (p) => hecho(p, 'metales'),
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

interface Ruta {
  readonly pasos: number;
  /** Lo primero que hay que hacer para llegar: hacia dónde ir y a qué pantalla da. */
  readonly primero: { readonly pantalla: Pantalla; readonly rumbo: Rumbo } | null;
}

/** Cómo se llega a cada pantalla abierta. */
function rutas(partida: Partida, desde: Pantalla): ReadonlyMap<Pantalla, Ruta> {
  const vistas = new Map<Pantalla, Ruta>([[desde, { pasos: 0, primero: null }]]);
  const mapa = abiertos(partida);
  // Un Map recorre también lo que se le añade durante el bucle.
  for (const [actual, { pasos, primero }] of vistas) {
    for (const vecina of desdeAqui(mapa, actual)) {
      if (vistas.has(vecina.pantalla)) continue;
      vistas.set(vecina.pantalla, { pasos: pasos + 1, primero: primero ?? vecina });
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
  // Pío se lo lleva, y hay que quitárselo.
  const robado = hecho(partida, 'robo') && !hecho(partida, 'pio');
  if (hecho(partida, 'cajon') && !robado) tiene.push('diapason');
  if (hecho(partida, 'jaula')) tiene.push('fuelle');
  return tiene;
}

/** Objetos encontrados que aún no se han gastado. */
export function objetos(partida: Partida): readonly Objeto[] {
  return [
    ...OBJETOS.filter(
      (objeto) =>
        hecho(partida, objeto) &&
        // Afinada la Guardiana, el huevo vuelve con ella; sin puente, la manivela no abre nada.
        !(objeto === 'huevo' && hecho(partida, 'guardiana')) &&
        !(objeto === 'manivela' && partida.zancuda === 'acompana'),
    ),
    ...partida.hallazgos,
  ].filter((objeto) => !hecho(partida, SE_GASTA_EN[objeto]));
}

export function tiene(partida: Partida, objeto: Objeto): boolean {
  return objetos(partida).includes(objeto);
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
      (cual) => toca(partida, cual) && !OPCIONALES.includes(cual) && !SUPLIDO[cual]?.(partida),
    ),
  ];
}

/** Dónde ocurre una cosa en esta partida. */
export function lugarDe(partida: Partida, cual: Hecho | Decision): Pantalla {
  // Si Carcoma viaja con el afinador, el remiendo se le cose allí mismo.
  if (cual === 'remiendo' && partida.carcoma === 'acompana') return 'curtiduria';
  // Y ella misma le enciende el farol donde estén.
  if (cual === 'llama' && partida.carcoma === 'acompana') return partida.pantalla;
  // A quien viaja con él se le da lo suyo en cualquier sitio.
  if (cual === 'compas' && partida.zancuda === 'acompana') return partida.pantalla;
  if (cual === 'cobijo' && partida.polillas === 'acompana') return partida.pantalla;
  return LUGAR_DE[cual];
}

/** Las otras maneras de hacerlo que abren lo decidido y lo aprendido en esta partida. */
export function otraManera(
  partida: Partida,
  cual: Hecho | Decision,
): readonly (readonly Dibujo[])[] {
  const con = viajan(partida);
  const dibujos: { readonly [C in Hecho | Decision]?: readonly (readonly Dibujo[] | false)[] } = {
    galeria: [sabe(partida, 'oreja') && ['oreja', 'corto']],
    junta: [con.includes('carcoma') && ['carcoma', 'cano']],
    campanas: [partida.vapor === 'organo' && sabe(partida, 'oreja') && ['oreja', 'campana']],
    huevo: [con.includes('zancuda') && ['zancuda', 'nido']],
    balanza: [
      con.includes('carcoma') && ['carcoma', 'plato'],
      tiene(partida, 'hierro') && ['hierro', 'plato'],
      tocaHallar(partida, 'hierro') && ['fuego', 'hierro'],
    ],
    cuerda: [
      con.includes('guardiana') && ['guardiana', 'lampara'],
      tiene(partida, 'aceite') && ['aceite', 'lampara'],
      tocaHallar(partida, 'aceite') && ['oreja', 'mural'],
    ],
    carros: [
      con.includes('carcoma') && ['carcoma', 'carro'],
      tiene(partida, 'hierro') && ['hierro', 'carro'],
      tocaHallar(partida, 'hierro') && ['fuego', 'hierro'],
    ],
    tapon: [sabe(partida, 'quieto') && ['quieto', 'corcho']],
    parche: [tiene(partida, 'pano') && ['pano', 'cuero']],
    llama: [con.includes('carcoma') && ['farol', 'carcoma']],
    eje: [con.includes('zancuda') && ['zancuda', 'rueda']],
    galerias: [
      sabe(partida, 'zancada') && ['zancada', 'vela'],
      con.includes('guardiana') && ['guardiana', 'farol'],
    ],
    nivel: [partida.zancuda === 'seQueda' && ['cubo', 'cano']],
    boca: [
      sabe(partida, 'chispa') && ['chispa', 'bostezo'],
      con.includes('polillas') && ['polillas', 'bostezo'],
    ],
    rafagas: [
      sabe(partida, 'aguante') && ['aguante', 'trompeta'],
      partida.bostezo === 'pulmon' && ['bostezo', 'trompeta'],
      con.includes('carcoma') && ['carcoma', 'trompeta'],
    ],
    desfile: [
      tiene(partida, 'morrion') && ['morrion', 'quieto'],
      sabe(partida, 'quieto') && !tiene(partida, 'morrion') && ['quieto', 'soldado'],
    ],
    pio: [
      sabe(partida, 'chispa') && ['chispa', 'pajaro'],
      con.includes('polillas') && ['polillas', 'pajaro'],
      con.includes('guardiana') && ['guardiana', 'pajaro'],
    ],
    colada: [
      con.includes('zancuda') && ['zancuda', 'cazo'],
      con.includes('carcoma') && ['carcoma', 'horno'],
    ],
    senal: [
      con.includes('zancuda') && ['zancuda', 'espejo'],
      con.includes('guardiana') && ['guardiana', 'torre'],
    ],
    muro: [
      con.includes('carcoma') && ['carcoma', 'platillo'],
      sabe(partida, 'chispa') && ['chispa', 'trompeton'],
    ],
  };
  return (dibujos[cual] ?? []).filter((dibujo) => dibujo !== false);
}

export interface Pista {
  readonly dibujos: readonly Dibujo[];
  /** Si lo que falta está en otro sitio: dónde, y por qué pantalla se empieza a ir. */
  readonly hacia: Pantalla | null;
  readonly por: Pantalla | null;
}

/**
 * Cada vez que se pide es más clara; si hay varios caminos, los va alternando. Si aquí solo queda algo que
 * no es necesario, después de enseñarlo dice también por dónde se sigue.
 */
export function pista(partida: Partida, vecesPedida: number): Pista {
  const { pantalla } = partida;
  const deAqui = (cual: Hecho | Decision): boolean => lugarDe(partida, cual) === pantalla;
  const necesarias = pendientes(partida).filter(deAqui);
  const sobran = OPCIONALES.filter((cual) => toca(partida, cual) && deAqui(cual));
  const suyas = [...necesarias, ...sobran]
    .flatMap((cual) => [...PISTAS[cual], ...otraManera(partida, cual)])
    .map((dibujos): Pista => ({ dibujos, hacia: null, por: null }));
  if (necesarias.length) return suyas[Math.min(vecesPedida, suyas.length - 1)]!;

  const caminos = rutas(partida, pantalla);
  const ruta = (cual: Hecho | Decision): Ruta | undefined => caminos.get(lugarDe(partida, cual));
  const lejos = pendientes(partida)
    .filter(ruta)
    .sort((a, b) => ruta(a)!.pasos - ruta(b)!.pasos)
    .map((cual): Pista => {
      const { pantalla: por, rumbo } = ruta(cual)!.primero!;
      return { dibujos: [rumbo, PISTAS[cual][0]!.at(-1)!], hacia: lugarDe(partida, cual), por };
    });
  const todas = [...suyas, ...lejos];
  return todas[vecesPedida % todas.length] ?? { dibujos: [], hacia: null, por: null };
}

export interface Ayudas extends Required<Preparacion> {
  readonly calma: boolean;
}

/** Quiénes, de los que viajan, sirven de algo en un combate. */
export const candidatos = (partida: Partida, criatura: IdCriatura): readonly IdCompanero[] =>
  viajan(partida).filter((quien) => quien in OFICIOS[criatura]);

/** Lo que las decisiones anteriores cambian en los combates que vienen después, y con quién se entra. */
export function ayudas(partida: Partida, equipo = viajan(partida)): Ayudas {
  return {
    herramientas: [
      ...herramientas(partida),
      // Desde su fragua, Carcoma remendada le forja otro fuelle; con el órgano despierto todo resuena más.
      ...(partida.carcoma === 'seQueda' && hecho(partida, 'remiendo') ? (['fuelle'] as const) : []),
      ...(partida.vapor === 'organo' ? (['diapason'] as const) : []),
      // Zancuda le marca el compás desde el puente, y Trompetón le presta sus pulmones desde la torre.
      ...(partida.zancuda === 'seQueda' && hecho(partida, 'compas') ? (['diapason'] as const) : []),
      ...(partida.trompeton === 'seQueda' && hecho(partida, 'metales')
        ? (['fuelle'] as const)
        : []),
    ],
    // Con algo caliente en el cuerpo, el faro encendido y flores en el patio se aguanta más.
    templeExtra:
      (partida.vapor === 'casas' ? 1 : 0) +
      (partida.polillas === 'seQueda' ? 1 : 0) +
      (partida.metal === 'canones' ? 1 : 0),
    // Sin campana de alarma, nadie avisa de que llega.
    impulso: partida.metal === 'campana',
    // Quien tiene su historia resuelta acude dos veces.
    companeros: equipo.flatMap((quien) =>
      (quien === 'carcoma' && hecho(partida, 'remiendo')) ||
      (quien === 'zancuda' && hecho(partida, 'compas')) ||
      (quien === 'guardiana' && hecho(partida, 'consuelo')) ||
      (quien === 'polillas' && hecho(partida, 'cobijo'))
        ? [quien, quien]
        : [quien],
    ),
    habilidades: partida.habilidades,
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
  if (!datos || !Array.isArray(hechos)) return null;
  if (datos['version'] !== VERSION && datos['version'] !== VERSION_SIN_HABILIDADES) return null;
  const partida = reconstruir(datos, hechos);
  if (!partida || datos['version'] === VERSION) return partida;
  // Lo que ya había vivido lo da por aprendido; lo último se lo enseñan al volver.
  return porAprender(partida).slice(0, -1).reduce(aprender, partida);
}

/**
 * Cuando un guardado no se puede leer tal cual, salva lo que se pueda: repite lo que reconoce, en el orden
 * en que tenga sentido, y se salta el resto.
 */
export function rescatar(texto: string | null): Partida | null {
  let datos: Record<string, unknown> | null = null;
  try {
    datos = JSON.parse(texto ?? '') as typeof datos;
  } catch {
    return null;
  }
  const hechos = lista(datos?.['hechos'], HECHOS);
  if (!datos || !hechos.length) return null;
  const buenos: Hecho[] = [];
  for (let antes = -1; antes < buenos.length;) {
    antes = buenos.length;
    for (const cual of hechos) {
      if (!buenos.includes(cual) && reconstruir(datos, [...buenos, cual], true)) buenos.push(cual);
    }
  }
  return buenos.length ? reconstruir(datos, buenos, true) : null;
}

/** De un dato guardado, solo lo que se reconoce. */
function lista<T>(dato: unknown, posibles: readonly T[]): readonly T[] {
  return Array.isArray(dato) ? posibles.filter((posible) => dato.includes(posible)) : [];
}

/** Repite la partida paso a paso: así nunca se acepta un estado al que no se puede llegar. */
function reconstruir(
  datos: Record<string, unknown>,
  hechos: readonly unknown[],
  /** Si no se puede estar donde dice, se le deja en el último sitio al que se llega. */
  tolerante = false,
): Partida | null {
  const habilidades = lista(datos['habilidades'], HABILIDADES);
  const hallazgos = lista(datos['hallazgos'], HALLAZGOS);
  // Hay hechos que dependen de lo aprendido o de lo encontrado: se da por bueno y se comprueba al final.
  let partida: Partida = { ...nuevaPartida(), habilidades, hallazgos };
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
  partida = habilidades.reduce(aprender, { ...partida, habilidades: [] });
  // Lo gastado ya no se puede volver a encontrar, pero estar en la lista no estorba.
  partida = {
    ...partida,
    hallazgos: hallazgos.filter((cual) => REQUISITOS_HALLAZGO[cual](partida)),
  };
  const visitadas: readonly unknown[] = Array.isArray(datos['visitadas']) ? datos['visitadas'] : [];
  for (const pantalla of PANTALLAS) {
    if (visitadas.includes(pantalla)) partida = irA(partida, pantalla);
  }
  const pantalla = PANTALLAS.find((p) => p === datos['pantalla']);
  if (pantalla && puedeEntrar(partida, pantalla)) return irA(partida, pantalla);
  return tolerante ? irA(partida, partida.visitadas.at(-1)!) : null;
}
