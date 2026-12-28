import type { Gesto } from '../datos/gestos';
import type { Tono } from './motor';

/** Varias veces lo mismo, a esos segundos del principio. */
const veces = (retrasos: readonly number[], tono: Tono): readonly Tono[] =>
  retrasos.map((retraso) => ({ ...tono, retraso }));

/** Varias notas de la misma voz, una detrás de otra. */
const notas = (
  frecuencias: readonly number[],
  paso: number,
  tono: Omit<Tono, 'desde'>,
): readonly Tono[] =>
  frecuencias.map((desde, i) => ({ ...tono, desde, retraso: (tono.retraso ?? 0) + i * paso }));

/** El golpe de algo de madera: un chasquido y el hueco que retumba. */
const madera = (desde: number, volumen: number, retraso = 0): readonly Tono[] => [
  { onda: 'aire', desde: desde * 9, retraso, duracion: 0.03, volumen: volumen * 0.7, golpe: true },
  { desde, hasta: desde * 0.6, retraso, duracion: 0.1, volumen, golpe: true },
];

/** El golpe de algo de metal: parciales que no casan entre sí, como en una campana. */
const metal = (desde: number, volumen: number, duracion: number, retraso = 0): readonly Tono[] =>
  [1, 2.76, 5.4, 8.93].map((parcial, i) => ({
    desde: desde * parcial,
    retraso,
    duracion: duracion / (1 + i * 0.8),
    volumen: volumen / (1 + i * 1.6),
    golpe: true,
  }));

export const GESTOS: Record<Gesto, readonly Tono[]> = {
  // Sube, como un fuelle que se llena.
  inflarse: [
    { onda: 'lengueta', desde: 110, hasta: 330, duracion: 0.6, volumen: 0.09 },
    { onda: 'aire', desde: 400, hasta: 1500, duracion: 0.6, volumen: 0.12 },
  ],
  // Cae y se apaga.
  aflojarse: [
    { onda: 'cuerda', desde: 420, hasta: 80, duracion: 0.8, volumen: 0.2 },
    { onda: 'aire', desde: 900, hasta: 200, duracion: 0.7, volumen: 0.08 },
  ],
  // Dos notas agudas que chocan.
  chirriar: [
    { onda: 'sawtooth', desde: 1480, duracion: 0.45, volumen: 0.035 },
    { onda: 'sawtooth', desde: 1570, hasta: 1620, duracion: 0.45, volumen: 0.035 },
    { onda: 'aire', desde: 3100, hasta: 3500, duracion: 0.45, volumen: 0.08, rendija: 9 },
  ],
  // Tres pisadas graves cada vez más juntas.
  embestir: [0, 0.22, 0.38].flatMap((retraso) => [
    {
      onda: 'bajo' as const,
      desde: 95,
      hasta: 50,
      retraso,
      duracion: 0.16,
      volumen: 0.2,
      golpe: true,
    },
    { onda: 'aire' as const, desde: 500, retraso, duracion: 0.06, volumen: 0.14, golpe: true },
  ]),
};

export const EFECTOS = {
  boton: madera(520, 0.13),
  escuchar: notas([880, 1320], 0.07, { onda: 'cristal', duracion: 0.45, volumen: 0.12 }),
  acierto: [
    ...notas([523.25, 659.25], 0.08, { onda: 'tubo', duracion: 0.45, volumen: 0.1 }),
    ...notas([1046.5, 1318.5], 0.08, { onda: 'caja', duracion: 0.6, volumen: 0.06 }),
  ],
  aciertoEscuchado: [{ onda: 'tubo', desde: 392, duracion: 0.35, volumen: 0.11 }],
  // Una lengüeta que se atraganta.
  fallo: [
    { onda: 'lengueta', desde: 160, hasta: 118, duracion: 0.28, volumen: 0.08 },
    { onda: 'lengueta', desde: 171, hasta: 126, duracion: 0.28, volumen: 0.08 },
  ],
  // Los tubos del portón: cuanto más largo, más grave.
  corto: [{ onda: 'tubo', desde: 784, duracion: 0.6, volumen: 0.17 }],
  mediano: [{ onda: 'tubo', desde: 523.25, duracion: 0.7, volumen: 0.19 }],
  largo: [{ onda: 'tubo', desde: 329.63, duracion: 0.8, volumen: 0.22 }],
  tela: [{ onda: 'aire', desde: 2600, hasta: 700, duracion: 0.24, volumen: 0.12 }],
  porton: [0, 0.18, 0.36, 0.54].flatMap((retraso) => [
    { onda: 'bajo' as const, desde: 72, hasta: 96, retraso, duracion: 0.16, volumen: 0.11 },
    { onda: 'aire' as const, desde: 320, hasta: 460, retraso, duracion: 0.12, volumen: 0.36 },
  ]),
  golpeSeco: madera(190, 0.24),
  diapason: [
    { desde: 880, duracion: 2.2, volumen: 0.14, golpe: true },
    { onda: 'cristal', desde: 880, duracion: 1.8, volumen: 0.07 },
    { desde: 1764, duracion: 1.1, volumen: 0.04, golpe: true },
  ],
  ronquido: [
    { onda: 'lengueta', desde: 62, hasta: 96, duracion: 0.9, volumen: 0.045 },
    { onda: 'aire', desde: 260, hasta: 620, duracion: 0.9, volumen: 0.07 },
  ],
  despertar: [
    { onda: 'lengueta', desde: 90, hasta: 640, duracion: 0.7, volumen: 0.06 },
    { onda: 'bajo', desde: 60, hasta: 130, retraso: 0.1, duracion: 0.6, volumen: 0.12 },
    { onda: 'aire', desde: 500, hasta: 3000, duracion: 0.6, volumen: 0.1 },
  ],
  fragua: [
    { onda: 'aire', desde: 220, hasta: 700, duracion: 0.7, volumen: 0.24 },
    { onda: 'bajo', desde: 90, hasta: 160, duracion: 0.6, volumen: 0.07 },
    ...veces([0.18, 0.31, 0.5], {
      onda: 'aire',
      desde: 4200,
      duracion: 0.03,
      volumen: 0.08,
      golpe: true,
    }),
  ],
  soplido: [
    { onda: 'aire', desde: 1500, hasta: 350, duracion: 0.5, volumen: 0.26, rendija: 0.8 },
    { onda: 'tubo', desde: 300, hasta: 120, duracion: 0.4, volumen: 0.05 },
  ],
  vapor: [{ onda: 'aire', desde: 5200, hasta: 2600, duracion: 0.55, volumen: 0.12, rendija: 0.7 }],
  valvula: [0, 0.09, 0.18].flatMap((retraso) => metal(620, 0.035, 0.09, retraso)),
  // Las campanas del desván, de la más grande a la más pequeña.
  sol: metal(293.66, 0.17, 2.2),
  gota: metal(349.23, 0.17, 2.1),
  estrella: metal(440, 0.16, 2),
  luna: metal(587.33, 0.15, 1.8),
  aceite: veces([0, 0.14, 0.28], { desde: 300, hasta: 520, duracion: 0.1, volumen: 0.12 }),
  polluelo: notas([1500, 1720], 0.13, { onda: 'triangle', duracion: 0.09, volumen: 0.07 }).map(
    (tono) => ({ ...tono, hasta: tono.desde * 1.38 }),
  ),
  vuelta: notas([660, 530, 400, 270], 0.16, { onda: 'tubo', duracion: 0.22, volumen: 0.14 }),
  mural: notas([392, 523.25, 659.25, 523.25, 784], 0.16, {
    onda: 'caja',
    duracion: 0.8,
    volumen: 0.14,
  }),
  // El registro que se abre: los cuatro tubos entran uno a uno y se quedan.
  victoria: [
    ...[261.63, 329.63, 392, 523.25].map((desde, i) => ({
      onda: 'tubo' as const,
      desde,
      retraso: i * 0.14,
      duracion: 1.7 - i * 0.14,
      volumen: 0.085,
    })),
    { onda: 'bajo', desde: 130.81, duracion: 1.7, volumen: 0.05 },
    ...notas([1046.5, 1318.5, 1568], 0.09, {
      onda: 'caja',
      retraso: 0.5,
      duracion: 0.9,
      volumen: 0.05,
    }),
  ],
  // La quinta del lobo: dos notas casi iguales que baten entre sí, muy abajo.
  aullido: [98, 101].flatMap((desde) => [
    { onda: 'lengueta' as const, desde, hasta: desde * 1.78, duracion: 1.4, volumen: 0.07 },
    {
      onda: 'lengueta' as const,
      desde: desde * 1.78,
      hasta: desde * 0.84,
      retraso: 1.4,
      duracion: 1.8,
      volumen: 0.07,
    },
  ]),
  // El mismo aullido, cuando cabía en brazos.
  aullidito: [392, 399].flatMap((desde) => [
    { onda: 'tubo' as const, desde, hasta: desde * 1.78, duracion: 0.5, volumen: 0.07 },
    {
      onda: 'tubo' as const,
      desde: desde * 1.78,
      hasta: desde * 0.89,
      retraso: 0.5,
      duracion: 0.6,
      volumen: 0.07,
    },
  ]),
  latido: veces([0, 0.26], {
    onda: 'bajo',
    desde: 62,
    hasta: 44,
    duracion: 0.22,
    volumen: 0.3,
    golpe: true,
  }),
  apagon: [
    { onda: 'tubo', desde: 520, hasta: 90, duracion: 0.35, volumen: 0.09 },
    { onda: 'aire', desde: 1800, hasta: 300, duracion: 0.3, volumen: 0.1 },
  ],
  corcho: [
    { desde: 240, hasta: 760, duracion: 0.09, volumen: 0.22 },
    { onda: 'aire', desde: 1600, duracion: 0.03, volumen: 0.16, golpe: true },
  ],
  tijera: [0, 0.16, 0.32].flatMap((retraso) => [
    ...metal(2300, 0.02, 0.07, retraso),
    { onda: 'aire' as const, desde: 6000, retraso, duracion: 0.05, volumen: 0.07, golpe: true },
  ]),
  capsula: [
    { onda: 'aire', desde: 300, hasta: 3200, duracion: 0.9, volumen: 0.26 },
    { onda: 'tubo', desde: 180, hasta: 1300, duracion: 0.9, volumen: 0.05 },
  ],
  pasoGigante: [
    { onda: 'bajo', desde: 78, hasta: 36, duracion: 0.45, volumen: 0.32, golpe: true },
    {
      onda: 'aire',
      desde: 480,
      hasta: 160,
      duracion: 0.35,
      volumen: 0.7,
      golpe: true,
      rendija: 0.7,
    },
  ],
  tictac: [...madera(900, 0.05), ...madera(640, 0.05, 0.5)],
  farol: [
    { onda: 'aire', desde: 1400, hasta: 600, duracion: 0.16, volumen: 0.1 },
    ...notas([1046.5, 1568], 0.05, { onda: 'caja', duracion: 0.45, volumen: 0.1 }),
  ],
  derrota: [
    { onda: 'tubo', desde: 260, hasta: 65, duracion: 1.2, volumen: 0.16 },
    { onda: 'lengueta', desde: 196, hasta: 49, duracion: 1.3, volumen: 0.05 },
  ],
  // Alguien enorme respira debajo del suelo.
  inspira: [
    { onda: 'aire', desde: 260, hasta: 900, duracion: 1.2, volumen: 0.22, rendija: 0.9 },
    { onda: 'bajo', desde: 48, hasta: 90, duracion: 1.2, volumen: 0.09 },
  ],
  espira: [
    { onda: 'aire', desde: 800, hasta: 200, duracion: 1.3, volumen: 0.22, rendija: 0.9 },
    { onda: 'bajo', desde: 88, hasta: 44, duracion: 1.3, volumen: 0.09 },
  ],
  bostezo: [
    { onda: 'tubo', desde: 190, hasta: 420, duracion: 0.45, volumen: 0.1 },
    { onda: 'tubo', desde: 420, hasta: 120, retraso: 0.45, duracion: 0.75, volumen: 0.1 },
    { onda: 'aire', desde: 700, hasta: 300, duracion: 1.2, volumen: 0.12 },
  ],
  granBostezo: [
    { onda: 'bajo', desde: 58, hasta: 160, duracion: 1.3, volumen: 0.16 },
    { onda: 'lengueta', desde: 78, hasta: 225, duracion: 1.3, volumen: 0.07 },
    { onda: 'aire', desde: 250, hasta: 1100, duracion: 1.3, volumen: 0.2 },
    { onda: 'bajo', desde: 160, hasta: 44, retraso: 1.3, duracion: 1.7, volumen: 0.16 },
    { onda: 'lengueta', desde: 225, hasta: 60, retraso: 1.3, duracion: 1.7, volumen: 0.07 },
    { onda: 'aire', desde: 1100, hasta: 180, retraso: 1.3, duracion: 1.7, volumen: 0.2 },
  ],
  aleteo: Array.from({ length: 7 }, (_, i) => ({
    onda: 'aire' as const,
    desde: 900 + ((i * 370) % 420) * 3,
    retraso: i * 0.055,
    duracion: 0.045,
    volumen: 0.09,
  })),
  palmada: [
    { onda: 'aire', desde: 1300, duracion: 0.09, volumen: 0.8, golpe: true, rendija: 0.8 },
    { desde: 190, hasta: 80, duracion: 0.08, volumen: 0.1, golpe: true },
  ],
  agua: [0, 0.1, 0.17, 0.29].map((retraso, i) => ({
    desde: 260 + i * 60,
    hasta: 620 + i * 90,
    retraso,
    duracion: 0.12,
    volumen: 0.08,
  })),
  // Los ruiditos del afinador y de lo que hay por las calles. Suenan solos: muy bajos.
  toque: madera(560, 0.1),
  suspiro: [{ onda: 'aire', desde: 1300, hasta: 420, duracion: 0.5, volumen: 0.07 }],
  silbido: [784, 1046.5, 1318.5, 1046.5, 1568].flatMap((desde, i) => {
    const comun = { desde, retraso: i * 0.3, duracion: i === 4 ? 0.6 : 0.26 };
    return [
      { ...comun, hasta: desde * 1.012, volumen: 0.04 },
      { ...comun, onda: 'aire' as const, volumen: 0.04, rendija: 14 },
    ];
  }),
  estornudo: [
    { onda: 'tubo', desde: 380, hasta: 640, duracion: 0.12, volumen: 0.06 },
    { onda: 'aire', desde: 3200, hasta: 900, retraso: 0.12, duracion: 0.2, volumen: 0.2 },
  ],
  viento: [
    { onda: 'aire', desde: 340, hasta: 900, duracion: 0.8, volumen: 0.12, rendija: 4 },
    { onda: 'aire', desde: 900, hasta: 280, retraso: 0.7, duracion: 1, volumen: 0.12, rendija: 4 },
  ],
  goteo: [{ desde: 900, hasta: 1700, duracion: 0.06, volumen: 0.06 }],
  chillido: veces([0, 0.09], {
    onda: 'triangle',
    desde: 2300,
    hasta: 3000,
    duracion: 0.06,
    volumen: 0.03,
  }),
  tintineo: notas([1975.5, 2637], 0.06, { onda: 'caja', duracion: 0.5, volumen: 0.05 }),
  // Aprender algo, llamar a un compañero y lo que se hace con ello.
  aprender: [
    ...notas([523.25, 659.25, 783.99, 1046.5], 0.11, {
      onda: 'caja',
      duracion: 0.6,
      volumen: 0.14,
    }),
    { onda: 'caja', desde: 1318.5, retraso: 0.44, duracion: 1.6, volumen: 0.15 },
    { onda: 'cristal', desde: 659.25, retraso: 0.44, duracion: 1.4, volumen: 0.07 },
    { onda: 'cristal', desde: 1046.5, retraso: 0.44, duracion: 1.4, volumen: 0.05 },
  ],
  llamada: notas([880, 1174], 0.13, { onda: 'tubo', duracion: 0.15, volumen: 0.08 }).map(
    (tono) => ({ ...tono, hasta: tono.desde * 1.334 }),
  ),
  zancada: [
    { onda: 'aire', desde: 500, hasta: 2200, duracion: 0.3, volumen: 0.16 },
    { onda: 'cuerda', desde: 210, hasta: 640, duracion: 0.35, volumen: 0.07 },
  ],
  chispa: [0, 0.05, 0.11].flatMap((retraso, i) => [
    {
      onda: 'aire' as const,
      desde: 6500 - i * 900,
      retraso,
      duracion: 0.05,
      volumen: 0.24,
      golpe: true,
    },
    {
      onda: 'sawtooth' as const,
      desde: 2600 - i * 500,
      hasta: 700,
      retraso,
      duracion: 0.07,
      volumen: 0.025,
    },
  ]),
  // La Trompetería: metal por todas partes.
  trompetazo: [
    { onda: 'laton', desde: 174.6, hasta: 233, duracion: 0.55, volumen: 0.13 },
    { onda: 'laton', desde: 187, hasta: 251, duracion: 0.55, volumen: 0.11 },
    { onda: 'aire', desde: 700, hasta: 2400, duracion: 0.5, volumen: 0.2 },
  ],
  fanfarria: [
    ...notas([392, 523.25, 659.25, 784], 0.14, { onda: 'laton', duracion: 0.42, volumen: 0.1 }),
    ...notas([523.25, 659.25, 1046.5], 0, {
      onda: 'laton',
      retraso: 0.56,
      duracion: 1.1,
      volumen: 0.07,
    }),
  ],
  rafaga: [
    { onda: 'aire', desde: 420, hasta: 1900, duracion: 0.34, volumen: 0.34, rendija: 1 },
    { onda: 'laton', desde: 146.8, hasta: 185, duracion: 0.3, volumen: 0.04 },
  ],
  platillos: [
    { onda: 'aire', desde: 6400, duracion: 0.8, volumen: 0.3, golpe: true, rendija: 0.6 },
    ...metal(517, 0.05, 0.9),
  ],
  tuba: [
    { onda: 'laton', desde: 65.4, duracion: 0.6, volumen: 0.17 },
    { onda: 'bajo', desde: 65.4, duracion: 0.6, volumen: 0.14 },
  ],
  colar: [
    { onda: 'aire', desde: 700, hasta: 2300, duracion: 1, volumen: 0.14 },
    { onda: 'bajo', desde: 120, hasta: 210, duracion: 0.9, volumen: 0.08 },
  ],
  marchar: [0, 0.27, 0.54, 0.81].flatMap((retraso) => madera(250, 0.1, retraso)),
  carraca: [0, 0.06, 0.12, 0.18, 0.24, 0.3].flatMap((retraso) => madera(1050, 0.05, retraso)),
  planchazo: metal(660, 0.09, 0.45),
  vidrio: [
    { onda: 'aire', desde: 7200, duracion: 0.1, volumen: 0.3, golpe: true },
    ...notas([3136, 2489, 3729, 2794, 2093], 0.055, {
      onda: 'caja',
      duracion: 0.35,
      volumen: 0.05,
    }),
  ],
  lima: [0, 0.13, 0.26].flatMap((retraso) => [
    { onda: 'aire', desde: 2600, hasta: 4300, retraso, duracion: 0.1, volumen: 0.14 },
    { onda: 'sawtooth', desde: 900, hasta: 1250, retraso, duracion: 0.1, volumen: 0.01 },
  ]),
  derrumbe: [
    { onda: 'bajo', desde: 90, hasta: 34, duracion: 0.9, volumen: 0.34, golpe: true },
    { onda: 'aire', desde: 900, hasta: 140, duracion: 1.3, volumen: 0.6, rendija: 0.7 },
    ...[0.18, 0.31, 0.5, 0.74].flatMap((retraso) => madera(150, 0.16, retraso)),
  ],
  crujido: [
    { onda: 'aire', desde: 380, hasta: 560, duracion: 0.24, volumen: 0.16, rendija: 7 },
    { onda: 'sawtooth', desde: 170, hasta: 240, duracion: 0.22, volumen: 0.012 },
  ],
} as const satisfies Record<string, readonly Tono[]>;

export type Efecto = keyof typeof EFECTOS;

/** Lo que además se nota en la mano, en milisegundos. Los graves de un móvil se sienten mejor que se oyen. */
export const TEMBLORES: Partial<Record<Efecto, number>> = {
  aullido: 120,
  latido: 30,
  pasoGigante: 60,
  granBostezo: 90,
  porton: 25,
  trompetazo: 40,
  derrumbe: 130,
  palmada: 15,
};
