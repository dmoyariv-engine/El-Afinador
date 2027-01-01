import type { Decision, Hecho, Opcion } from './aventura';
import type { IdCompanero } from './companeros';
import type { IdCriatura } from './criaturas';
import type { Habilidad } from './habilidades';
import type { Util } from './objetos';

/**
 * Todo lo que el juego cuenta con palabras. Frases de una línea, de tú y sin nombres que no se hayan
 * explicado antes. Los personajes no hablan y los puzles no se explican: aquí se dice quién es quién, qué
 * ha pasado, qué se decide y a qué se va. El largo lo vigila tests/textos.test.ts.
 */

/** Al pie de las cinemáticas, una por plano o poco más. */
export const RELATO = {
  origen: {
    nave: 'Dentro de este viejo órgano de tubos vive una ciudad entera.',
    oficios: 'Cada vecino tiene un oficio, y con él hace sonar una parte.',
    maestra: 'La Maestra los afina a todos, uno a uno.',
    nino: 'Y este eres tú: te ha criado ella.',
    aullido: 'Una noche, algo aulló desde lo más hondo.',
    capa: 'La Maestra cortó su capa roja para abrigarte…',
    adios: '…y te mandó lejos, donde no corrieras peligro.',
    baja: 'Ella bajó a buscar lo que aullaba. Nadie la ha vuelto a ver.',
    locos: 'Sin nadie que los afine, los vecinos perdieron la cabeza.',
    mesa: 'Han pasado muchos años. Ahora el afinador eres tú.',
    hilo: 'Hoy ha llegado volando un hilo rojo. ¡Es de su capa!',
    vuelta: 'Así que vuelves a la ciudad, para encontrar a la Maestra…',
    afinar: '…y para afinar a quien haya perdido la cabeza.',
  },
  despertar: {
    calle: 'Con Carcoma afinada, el barrio se despierta.',
    capa: 'En un tejado hay alguien con una capa roja. ¿Será la Maestra?',
    queja: 'Algo se ha quejado allá abajo, y ella echa a correr.',
  },
  marcha: {
    farolas: 'Estas farolas no eran farolas…',
    patas: '…eran las patas de Zancuda, que dormía encima de las casas.',
    puente: 'Zancuda era el puente del barrio. Ahora corre sin saber adónde.',
    chimenea: 'Al pasar ha tirado una chimenea: por ahí se llega al desván.',
  },
  ojo: {
    fiesta: 'El Barrio de la Madera vuelve a sonar.',
    bajada: 'Pero la música baja, y baja, hasta donde no vive nadie.',
    maestra: 'Es la Maestra. Está viva, y salta hacia lo oscuro.',
    ojo: 'Ahí abajo hay algo enorme, y lo has despertado.',
  },
  descenso: {
    cesta: 'Bajas detrás de la Maestra. Te ve… y se esconde de ti.',
    barrio: 'Esto es Los Fuelles, el barrio que le da aire al órgano.',
    sueno: 'Le falta el aire, y todos se mueren de sueño.',
    regidor: 'El Regidor pide silencio: teme que el suelo se despierte.',
  },
  siesta: {
    nana: 'Bostezo se acuerda de ti: de pequeño dormías en su barriga.',
    cesta: 'Cuando te dormías, la Maestra bajaba a escondidas con leche.',
    cachorro: 'Abajo había encerrado un cachorro de lobo, y ella lo cuidaba.',
    crece: 'Pero el cachorro no paraba de crecer.',
    noche: 'Hasta que una noche lo oyó toda la ciudad.',
  },
  suelo: {
    ojos: 'Arriba, la plaza descubre que su suelo tiene ojos: es Bostezo.',
    pulmon: 'Se queda, con las casas a cuestas: él es el pulmón del órgano.',
    libre: 'Se marcha a ver la luz. En la plaza queda su hueco.',
    aire: 'El aire vuelve a subir por toda la ciudad.',
    duele: 'Pero cada nota que suena arriba le duele al cachorro.',
    culpa: 'Y las has despertado tú. Por eso la Maestra huye de ti.',
  },
  fuera: {
    fachada: 'Sales por fuera del órgano. Así de grande es tu ciudad.',
    tapones: 'La Maestra está tapando las trompetas con trozos de su capa.',
    porque: 'No quiere que suenen: le hacen daño al cachorro.',
    grito: 'Trompetón no lo sabe. Le falta su voz, y solo le salen gritos.',
    saltan: 'De un grito ha destapado todas las trompetas.',
  },
  heraldo: {
    manana: 'Antes, Trompetón despertaba a la ciudad cada mañana.',
    debajo: 'Su toque llegaba hasta abajo, y al cachorro le dolía.',
    noche: 'Por eso, una noche, la Maestra le quitó la lengüeta: su voz.',
    despertar: 'Desde entonces solo le salen gritos.',
  },
  puentes: {
    voz: 'Con su lengüeta nueva, Trompetón recupera la voz.',
    giran: 'A su toque, las trompetas de fuera se dan la vuelta…',
    cruzan: '…y son puentes: ya se puede cruzar de un barrio a otro.',
    sombra: 'Enfrente, alguien repite todo lo que haces.',
    abajo: 'Y abajo, el cachorro se revuelve: también lo ha oído.',
  },
} as const satisfies Record<string, Record<string, string>>;

interface TextoOpcion {
  readonly titulo: string;
  /** Lo que se consigue, y lo que se pierde o se queda sin arreglar. */
  readonly gana: string;
  readonly pierde: string;
  /** Lo que se ve después, en su cinemática. */
  readonly pasa: readonly [string, string];
  /** Cómo lo recuerda la libreta. */
  readonly queda: string;
}

interface TextoDecision {
  readonly pregunta: string;
  readonly opciones: Readonly<Record<string, TextoOpcion>>;
}

export const DILEMAS = {
  carcoma: {
    pregunta: '¿Qué haces con Carcoma?',
    opciones: {
      seQueda: {
        titulo: 'Vuelve a su fragua',
        gana: 'Habrá fuego en el barrio, y podrás usar la fragua.',
        pierde: 'Sigues el camino sin ella.',
        pasa: [
          'Carcoma sopla su fragua: el barrio vuelve a tener fuego.',
          'Cuando necesites calor, ya sabes dónde encontrarla.',
        ],
        queda: 'Carcoma volvió a su fragua.',
      },
      acompana: {
        titulo: 'Viene contigo',
        gana: 'Te ayudará con su calor y su peso, y en los combates.',
        pierde: 'La fragua del barrio se queda apagada.',
        pasa: [
          'Carcoma se encoge, cierra la fragua y se va contigo.',
          'Tócala cuando quieras pedirle ayuda.',
        ],
        queda: 'Carcoma viaja contigo.',
      },
    },
  },
  vapor: {
    pregunta: '¿A dónde mandas el vapor?',
    opciones: {
      casas: {
        titulo: 'A las casas',
        gana: 'Los vecinos te lo agradecen: aguantas un golpe más.',
        pierde: 'El montacargas del órgano no se moverá.',
        pasa: [
          'El vapor sube a las casas. Esta noche nadie pasará frío.',
          'Para darte las gracias, te descuelgan una escala al desván.',
        ],
        queda: 'Diste el vapor a las casas.',
      },
      organo: {
        titulo: 'Al órgano',
        gana: 'Anda el montacargas, y usas el diapasón dos veces.',
        pierde: 'Los vecinos seguirán pasando frío.',
        pasa: [
          'El vapor mueve el órgano: el montacargas ya sube al desván.',
          'Sin calor en casa, los vecinos se juntan para no helarse.',
        ],
        queda: 'Diste el vapor al órgano.',
      },
    },
  },
  zancuda: {
    pregunta: '¿Qué haces con Zancuda?',
    opciones: {
      seQueda: {
        titulo: 'Hace de puente',
        gana: 'Todo el barrio puede volver a cruzar.',
        pierde: 'No va contigo, y enfrente hay una reja cerrada.',
        pasa: [
          'Zancuda vuelve a ser el puente, y los vecinos cruzan.',
          'Enfrente hay una reja: su manivela está en el desván.',
        ],
        queda: 'Zancuda volvió a ser el puente.',
      },
      acompana: {
        titulo: 'Viene contigo',
        gana: 'Te subirá a sitios altos y te moverá en los combates.',
        pierde: 'El barrio se queda sin puente.',
        pasa: [
          'Zancuda se va contigo. El barrio se queda sin puente.',
          'Llévala al desván: desde allí te subirá a la cámara.',
        ],
        queda: 'Zancuda viaja contigo.',
      },
    },
  },
  nido: {
    pregunta: '¿Dónde dejas el nido de la Guardiana?',
    opciones: {
      campana: {
        titulo: 'En una campana',
        gana: 'Siguen en su barrio, y te sobra tela para un parche.',
        pierde: 'La Guardiana se queda a cuidarlos.',
        pasa: [
          'El nido cuelga de una campana. Los polluelos estrenan casa.',
          'La Guardiana se queda con ellos. Falta quitar el trapo rojo.',
        ],
        queda: 'El nido de la Guardiana cuelga de una campana.',
      },
      viaje: {
        titulo: 'Contigo',
        gana: 'La Guardiana va contigo y alumbra con su farol.',
        pierde: 'Los polluelos se van de su barrio.',
        pasa: [
          'Te llevas el nido… y la Guardiana no piensa perderlo de vista.',
          'Os alumbrará el camino. Falta quitar el trapo rojo.',
        ],
        queda: 'La Guardiana y su nido viajan contigo.',
      },
      tubo: {
        titulo: 'Donde está',
        gana: 'Nadie los molesta, y su aire te ayuda a bajar.',
        pierde: 'Ese tubo del órgano no volverá a sonar.',
        pasa: [
          'El nido se queda en su tubo. Ese tubo ya no sonará más.',
          'El aire que le sobra baja por el pozo. Quita el trapo rojo.',
        ],
        queda: 'El nido se quedó en su tubo, que ya no suena.',
      },
    },
  },
  polillas: {
    pregunta: '¿Qué haces con las Polillas?',
    opciones: {
      seQueda: {
        titulo: 'Se quedan en el faro',
        gana: 'Dan luz a la mina y a la plaza, y aguantas un golpe más.',
        pierde: 'No van contigo.',
        pasa: [
          'Las Polillas encienden el faro: en la mina vuelve a haber luz.',
          'Y la plaza entera se ilumina desde abajo.',
        ],
        queda: 'Las Polillas encienden el faro de la mina.',
      },
      acompana: {
        titulo: 'Vienen contigo',
        gana: 'Te alumbran y llegan a donde tú no llegas.',
        pierde: 'El faro de la mina se queda apagado.',
        pasa: [
          'Las Polillas se van contigo y te alumbran por donde pasas.',
          'Detrás de ti, el faro se queda a oscuras.',
        ],
        queda: 'Las Polillas viajan contigo.',
      },
    },
  },
  bostezo: {
    pregunta: '¿Qué va a hacer Bostezo, ahora que está despierto?',
    opciones: {
      pulmon: {
        titulo: 'Ser el pulmón',
        gana: 'Dará aire al órgano, con las casas a cuestas.',
        pierde: 'No se moverá nunca de debajo de la plaza.',
        pasa: [
          'Bostezo dice que sí: será el pulmón del órgano.',
          'Solo falta el aire. Ve a la palanca de la plaza.',
        ],
        queda: 'Bostezo es el pulmón del órgano.',
      },
      libre: {
        titulo: 'Marcharse',
        gana: 'Podrá caminar, por fin, hacia la luz.',
        pierde: 'Dejará un agujero en medio de la plaza.',
        pasa: [
          'Bostezo sueña con ver la luz, y lo vas a dejar marchar.',
          'Solo falta el aire. Ve a la palanca de la plaza.',
        ],
        queda: 'Bostezo se marchó a ver la luz.',
      },
    },
  },
  metal: {
    pregunta: '¿Qué fundes para hacer la lengüeta?',
    opciones: {
      canones: {
        titulo: 'Los cañones',
        gana: 'En el patio crecerán flores, y aguantas un golpe más.',
        pierde: 'La alarma avisará a Trompetón de que llegas.',
        pasa: [
          'Los cañones del patio van al horno.',
          'En su sitio crecen flores. La alarma sigue ahí, por si acaso.',
        ],
        queda: 'Fundiste los cañones del patio.',
      },
      campana: {
        titulo: 'La campana de alarma',
        gana: 'Nadie avisará a Trompetón: empiezas con ventaja.',
        pierde: 'Los cañones se quedan en el patio.',
        pasa: [
          'La campana de alarma va al horno.',
          'Ya nadie puede dar la alarma. Los cañones siguen ahí.',
        ],
        queda: 'Fundiste la campana de alarma.',
      },
    },
  },
  trompeton: {
    pregunta: '¿Qué haces con Trompetón cuando recupere su voz?',
    opciones: {
      seQueda: {
        titulo: 'Se queda en su torre',
        gana: 'Despertará a la ciudad, y usas el fuelle una vez más.',
        pierde: 'No va contigo, y su toque le dolerá al cachorro.',
        pasa: [
          'Trompetón vuelve a despertar a la ciudad cada mañana.',
          'Todos se levantan a su hora. Abajo, a alguien le duele.',
        ],
        queda: 'Trompetón despierta a la ciudad cada mañana.',
      },
      acompana: {
        titulo: 'Viene contigo',
        gana: 'Su voz va contigo, y no despertará al cachorro.',
        pierde: 'La ciudad se queda sin su toque de la mañana.',
        pasa: [
          'Trompetón baja de la torre y se va contigo.',
          'La ciudad tendrá que despertarse sola.',
        ],
        queda: 'Trompetón viaja contigo.',
      },
    },
  },
} as const satisfies Record<Decision, TextoDecision>;

/** Lo que dice el juego de una opción de una decisión. */
export const textoDe = <D extends Decision>(decision: D, opcion: Opcion<D>): TextoOpcion =>
  (DILEMAS[decision].opciones as Readonly<Record<string, TextoOpcion>>)[opcion]!;

/** Al empezar cada combate: quién es, por qué está así y qué hay que hacer. */
export const PRESENTACION: Record<
  IdCriatura,
  { readonly nombre: string; readonly quien: string; readonly meta: string }
> = {
  carcoma: {
    nombre: 'Carcoma',
    quien: 'Soplaba la fragua del barrio. Ahora embiste a quien se acerca.',
    meta: 'Aprende el orden de sus gestos y contesta bien a cada uno.',
  },
  zancuda: {
    nombre: 'Zancuda',
    quien: 'Era el puente del barrio. Ahora pisa sin mirar dónde.',
    meta: 'Que no te pise, y tensa sus cuatro patas.',
  },
  guardiana: {
    nombre: 'La Guardiana',
    quien: 'Tiene su nido en el órgano, y no deja que nadie se acerque.',
    meta: 'Abriga el nido con las dos telas, sin que ella te vea.',
  },
  polillas: {
    nombre: 'Las Polillas',
    quien: 'Encendían el faro de la mina. A oscuras, se lo comen todo.',
    meta: 'Con las lámparas, llévalas al farol grande.',
  },
  bostezo: {
    nombre: 'Bostezo',
    quien: 'Es el pulmón del órgano. Lleva años sin respirar hondo.',
    meta: 'Con las válvulas, llena de aire sus tres pulmones.',
  },
  trompeton: {
    nombre: 'Trompetón',
    quien: 'Despertaba a la ciudad. Le quitaron la voz, y solo grita.',
    meta: 'Gira las planchas para que su grito le vuelva a él.',
  },
};

/** El nombre de cada barrio y lo que es. */
export const BARRIO: readonly { readonly nombre: string; readonly que: string }[] = [
  { nombre: 'Barrio de la Madera', que: 'donde vivías con la Maestra' },
  { nombre: 'Los Fuelles', que: 'el barrio que da aire al órgano' },
  { nombre: 'La Trompetería', que: 'donde suenan los metales' },
];

/** A qué se va, por encima de todo lo demás. Cambia según lo que se descubre: vale la última. */
export const MISIONES: readonly { readonly tras: Hecho | null; readonly texto: string }[] = [
  { tras: null, texto: 'Encuentra a la Maestra, que desapareció hace años.' },
  { tras: 'registro', texto: 'Alcanza a la Maestra: está viva, y huye de ti.' },
  { tras: 'aliento', texto: 'Alcanza a la Maestra: ella sabe qué le pasa al cachorro.' },
  { tras: 'rafagas', texto: 'Alcanza a la Maestra y buscad cómo no dañar al cachorro.' },
];

/**
 * A qué se va en cada momento, por orden. Dice qué y para qué, nunca cómo. Una meta está abierta mientras
 * se pueda hacer algo de lo que reúne.
 */
export const METAS: readonly {
  readonly texto: string;
  readonly cosas: readonly (Hecho | Decision)[];
}[] = [
  { texto: 'Abre el portón para entrar en la ciudad.', cosas: ['tela', 'fieltro', 'tubos'] },
  { texto: 'Llega al taller de la Maestra, al final de la calle.', cosas: ['corchos', 'cesta'] },
  { texto: 'Busca herramientas en el taller: aquí te criaste.', cosas: ['cajon'] },
  { texto: 'Afina a Carcoma, que ha perdido la cabeza.', cosas: ['carcoma'] },
  {
    texto: 'Haz sonar los tubos de la galería para seguir adelante.',
    cosas: ['galeria', 'valvulas', 'jaula'],
  },
  { texto: 'Mira de cerca las farolas de los tejados: son muy raras.', cosas: ['farola'] },
  {
    texto: 'Pon en marcha la caldera del sótano.',
    cosas: ['aceitera', 'ascua', 'caldera', 'junta', 'presion', 'vapor'],
  },
  { texto: 'Cruza la pasarela para llegar al puente.', cosas: ['balanza'] },
  { texto: 'Afina a Zancuda, que era el puente del barrio.', cosas: ['zancuda'] },
  { texto: 'Haz sonar las campanas del desván.', cosas: ['campanas', 'manivela'] },
  { texto: 'Abre la reja que hay al otro lado del puente.', cosas: ['puerta'] },
  {
    texto: 'Gánate a la Guardiana: su nido tapa un tubo del órgano.',
    cosas: ['guardiana', 'nido'],
  },
  { texto: 'Quita el último trapo rojo y haz sonar el barrio.', cosas: ['registro'] },
  { texto: 'Baja por el pozo detrás de la Maestra.', cosas: ['cuerda'] },
  { texto: 'Despeja las vías de la plaza.', cosas: ['carros', 'tapon'] },
  {
    texto: 'Consigue una luz: la mina está a oscuras.',
    cosas: ['cortina', 'farol', 'llama'],
  },
  { texto: 'Cose un parche de cuero para los fuelles rotos.', cosas: ['patron', 'parche'] },
  {
    texto: 'Pon de acuerdo a los tres hermanos que mueven los fuelles.',
    cosas: ['fuelles', 'rueda', 'eje', 'ritmo'],
  },
  { texto: 'Llega al faro de la mina y afina a las Polillas.', cosas: ['galerias', 'polillas'] },
  { texto: 'Iguala el agua de las columnas para abrir el paso.', cosas: ['fuga', 'nivel'] },
  { texto: 'Despierta a Bostezo: sin él, no hay aire para nadie.', cosas: ['boca', 'bostezo'] },
  { texto: 'Devuelve el aire al órgano con la palanca de la plaza.', cosas: ['aliento'] },
  { texto: 'Cruza la muralla: las trompetas soplan muy fuerte.', cosas: ['rafagas'] },
  { texto: 'Entra en el patio de la Trompetería.', cosas: ['robo'] },
  { texto: 'Recupera tu diapasón: se lo ha llevado un pájaro.', cosas: ['pio'] },
  { texto: 'Cuélate en el desfile de los soldados.', cosas: ['corneta', 'desfile'] },
  {
    texto: 'Lleva la luz a las tres ventanas de la torre para pasar.',
    cosas: ['senal'],
  },
  { texto: 'Encuentra a Trompetón y afínalo.', cosas: ['muro', 'trompeton'] },
  {
    texto: 'Enciende el horno: a Trompetón le falta una lengüeta.',
    cosas: ['horno', 'metal'],
  },
  { texto: 'Busca un molde de lengüeta en el taller de la Maestra.', cosas: ['molde'] },
  { texto: 'Funde la lengüeta nueva y afínala.', cosas: ['colada', 'lengueta'] },
  { texto: 'Devuélvele la voz a Trompetón.', cosas: ['metales'] },
];

/** Cuando ya no queda nada: los barrios que faltan aún no están hechos. */
export const SIN_METAS = 'Has afinado tres barrios. La historia seguirá más abajo.';

/** Lo que no hace falta, pero alguien lo agradecerá. */
export const FAVORES: readonly { readonly texto: string; readonly cosas: readonly Hecho[] }[] = [
  { texto: 'A la Guardiana se le ha perdido un huevo.', cosas: ['huevo', 'consuelo'] },
  { texto: 'Carcoma tiene un roto: se le puede coser.', cosas: ['retal', 'remiendo'] },
  { texto: 'Zancuda ha perdido el compás.', cosas: ['plomada', 'compas'] },
  { texto: 'Las Polillas no tienen dónde cobijarse.', cosas: ['tulipa', 'cobijo'] },
];

/**
 * Lo que se va sabiendo, según avanza la historia. La libreta lo cuenta seguido. `hasta` es cuando se
 * entiende del todo y lo cuenta mejor otra frase.
 */
export const SABIDO: readonly {
  readonly tras: Hecho | null;
  readonly hasta?: Hecho;
  readonly texto: string;
}[] = [
  { tras: null, texto: 'La Maestra te crió, te salvó y desapareció.' },
  { tras: 'tela', hasta: 'rafagas', texto: 'Alguien ha tapado los tubos con tela roja.' },
  {
    tras: 'carcoma',
    hasta: 'registro',
    texto: 'Alguien con una capa roja te vigila y huye de ti.',
  },
  { tras: 'registro', texto: 'La de la capa roja es la Maestra. Baja hacia algo enorme.' },
  { tras: 'bostezo', texto: 'Abajo hay un cachorro de lobo. Ella lo cuida en secreto.' },
  { tras: 'aliento', texto: 'Cada nota que suena arriba le duele al cachorro.' },
  { tras: 'rafagas', texto: 'Por eso ella tapa los tubos, y huye de ti, que los destapas.' },
  { tras: 'trompeton', texto: 'También fue ella quien le quitó la voz a Trompetón.' },
];

/** Cómo se llama lo que se lleva en la caja. */
export const NOMBRE: Record<Util, string> = {
  diapason: 'Diapasón',
  fuelle: 'Fuelle',
  aceitera: 'Aceitera',
  ascua: 'Ascua encendida',
  manivela: 'Manivela',
  huevo: 'Huevo de la Guardiana',
  tapon: 'Tapón de corcho',
  farol: 'Farol',
  patron: 'Patrón de costura',
  parche: 'Parche de cuero',
  retal: 'Retal de cuero',
  rueda: 'Rueda dentada',
  corneta: 'Corneta',
  molde: 'Molde de lengüeta',
  lengueta: 'Lengüeta nueva',
  plomada: 'Plomada',
  tulipa: 'Tulipa de cristal',
  aceite: 'Aceite de lámpara',
  hierro: 'Cuña de hierro',
  pano: 'Paño rojo',
  vela: 'Vela',
  morrion: 'Gorro de soldado',
};

/** Lo que enseña cada criatura: el nombre y para qué vale. */
export const SABER: Record<Habilidad, string> = {
  oreja: 'Oreja: oyes lo que está escondido.',
  zancada: 'Zancada: llegas el doble de lejos de un salto.',
  quieto: 'Quieto: te quedas como una estatua y nadie te nota.',
  chispa: 'Chispa: una luz que despierta o deslumbra.',
  aguante: 'Aguante: aunque te empujen, no te mueves.',
  voz: 'Voz: das un toque que se oye desde lejos.',
};

/** A quién se le va a pedir ayuda. */
export const AYUDA_DE: Record<IdCompanero, string> = {
  carcoma: 'Carcoma: calienta, sopla y pesa mucho.',
  zancuda: 'Zancuda: llega a lo más alto.',
  guardiana: 'La Guardiana: alumbra con su farol.',
  polillas: 'Las Polillas: vuelan hasta lo que brilla.',
  trompeton: 'Trompetón: su voz lo mueve todo.',
};

/** Lo que se comenta al vuelo en una pantalla, sin parar el juego. */
export const APUNTE = {
  tela: '¿Quién habrá tapado este tubo con tela roja?',
  cajon: 'El diapasón de la Maestra. Ahora es tuyo.',
  robo: '¡Un pájaro te ha robado el diapasón!',
  boca: 'Está hueco: sin su lengüeta no tiene voz.',
} as const;

/** Rótulos y botones. */
export const ROTULO = {
  gana: 'Ganas',
  pierde: 'Pierdes',
  toca: 'Toca una opción',
  decide: 'Decidir',
  aviso: 'No se puede deshacer',
  otra: 'Ahora no',
  tienes: 'Ya tienes',
  hacer: 'Qué hay que hacer',
  empezar: 'Toca para empezar',
  buscas: 'Lo que buscas',
  ahora: 'Ahora',
  aqui: 'Aquí',
  tambien: 'También puedes',
  favores: 'Si quieres',
  sabes: 'Lo que sabes',
  decidido: 'Lo que has decidido',
  nada: 'Todavía nada.',
} as const;
