import type { IdCriatura } from '../datos/criaturas';
import type { Timbre } from './motor';

/**
 * Las notas se escriben por su nombre y su octava, con cuántos golpes duran si es más de uno. Una raya es
 * silencio. Todo sale de la misma melodía, la que tocaba la ciudad: cada barrio la recuerda a su manera.
 */
export interface Voz {
  readonly timbre: Timbre | 'tambor' | 'platillo';
  readonly volumen: number;
  readonly notas: string;
  /** Cuánto tiene que estar afinado el barrio para que se atreva a sonar. */
  readonly entra?: number;
  /** La melodía es la que llega con huecos y desafinada; lo demás acompaña bien o no suena. */
  readonly rota?: boolean;
}

export interface Pieza {
  /** Segundos que dura un golpe. */
  readonly golpe: number;
  /** Golpes de silencio entre una vuelta y la siguiente. */
  readonly descanso: number;
  readonly voces: readonly Voz[];
}

const TEMA = 'G4 C5 E5 C5 G5:2 E5 D5 C5:2 A4 C5 G4:2';
const RESPUESTA = 'A4 C5 E5 D5 G5:2 A5 G5 E5:2 D5 E5 C5:2';

/** Música de fondo de cada barrio. */
export const BARRIO: readonly Pieza[] = [
  // Las calles de las lengüetas: una caja de música que vuelve a arrancar.
  {
    golpe: 0.46,
    descanso: 14,
    voces: [
      { timbre: 'tubo', volumen: 0.06, notas: `${TEMA} ${RESPUESTA}`, rota: true },
      {
        timbre: 'caja',
        volumen: 0.03,
        entra: 0.3,
        notas: 'C4 G4 E4 G4 C4 G4 E4 G4 F4 A4 C5 A4 G4 B4 F4 A4 C5 E4 A4 E4 C4 G4 E4 G4 F4 D4 C4:2',
      },
      {
        timbre: 'bajo',
        volumen: 0.05,
        entra: 0.6,
        notas: 'C3:4 E3:4 F3:2 G3:4 F3:2 C3:4 E3:2 G3:2 C3:2 -:2',
      },
    ],
  },
  // Los Fuelles: un vals que respira.
  {
    golpe: 0.3,
    descanso: 18,
    voces: [
      {
        timbre: 'lengueta',
        volumen: 0.034,
        rota: true,
        notas:
          'C4 F4 A4 F4:2 C5 - A4 G4 F4:3 D4 F4 C4 C4:3 D4 F4 A4 G4:2 C5 D5 C5 A4 G4 A4 F4 F4:3 -:3',
      },
      {
        timbre: 'cuerda',
        volumen: 0.034,
        entra: 0.25,
        notas:
          'F3 C4 C4 A3 C4 C4 C3 E4 E4 F3 C4 C4 A#3 D4 D4 F3 C4 C4 D3 A3 A3 C3 G3 G3 A#3 D4 D4 C3 E4 E4 F3 C4 C4 F3:3',
      },
      {
        timbre: 'tubo',
        volumen: 0.022,
        entra: 0.6,
        notas: 'A3:6 G3:3 A3:3 A#3:3 A3:3 F3:3 E3:3 F3:3 G3:3 A3:6',
      },
    ],
  },
  // La Trompetería: una marcha que ha perdido el paso.
  {
    golpe: 0.27,
    descanso: 20,
    voces: [
      {
        timbre: 'laton',
        volumen: 0.036,
        rota: true,
        notas:
          'F4 A#4 D5 A#4 F5:3 D5 C5:2 A#4:2 G4 A#4 F4:2 G4 A#4 D5 C5 F5:2 G5 F5 D5:2 C5 D5 A#4:4',
      },
      {
        timbre: 'tambor',
        volumen: 0.05,
        entra: 0.2,
        notas:
          'C2:2 C2:2 C2:2 C2 C2 C2:2 C2:2 C2 C2 C2:2 C2:2 C2:2 C2:2 C2 C2 C2:2 C2:2 C2 C2 C2:2',
      },
      {
        timbre: 'bajo',
        volumen: 0.045,
        entra: 0.45,
        notas:
          'A#2:2 F2:2 A#2:2 F2:2 F2:2 C3:2 D#3:2 A#2:2 G2:2 D3:2 F2:2 A#2:2 A#2:2 F2:2 A#2:2 A#2:2',
      },
      {
        timbre: 'laton',
        volumen: 0.018,
        entra: 0.75,
        notas: '-:4 D4:4 D#4:4 D#4:2 D4:2 D4:4 C4:2 D4:2 D4:2 C4:2 D4:4',
      },
    ],
  },
  // La Caja de Ecos: la melodía contestada por ella misma, un momento después.
  {
    golpe: 0.52,
    descanso: 10,
    voces: [
      {
        timbre: 'caja',
        volumen: 0.075,
        rota: true,
        notas: `${TEMA} ${RESPUESTA} -:4`,
      },
      {
        timbre: 'cristal',
        volumen: 0.024,
        entra: 0.2,
        notas: `-:4 ${TEMA} ${RESPUESTA}`,
      },
      {
        timbre: 'cristal',
        volumen: 0.02,
        entra: 0.6,
        notas: 'C4:8 A3:6 E4:2 A3:4 G3:4 A3:4 C4:4 -:4',
      },
    ],
  },
  // Las Contras: casi nada. Una nota muy larga y la melodía de lejos.
  {
    golpe: 0.7,
    descanso: 16,
    voces: [
      { timbre: 'bajo', volumen: 0.05, notas: 'C2:8 G2:4 F2:4' },
      { timbre: 'tubo', volumen: 0.04, rota: true, notas: 'G3 C4 E4 C4 G4:4 -:2 E4 D4 C4:4' },
      { timbre: 'cristal', volumen: 0.018, entra: 0.5, notas: 'E4:8 D4:4 C4:4' },
    ],
  },
];

/** El himno entero, con lo que ha ido recuperando cada barrio. */
export const HIMNO: Pieza = {
  golpe: 0.34,
  descanso: 0,
  voces: [
    // Las lengüetas devuelven la melodía.
    { timbre: 'tubo', volumen: 0.13, notas: `${TEMA} ${RESPUESTA}` },
    // Los fuelles, el aire que la sostiene.
    {
      timbre: 'lengueta',
      volumen: 0.04,
      notas: 'E4:4 E4:2 G4:2 E4:2 F4:2 E4:2 E4:2 D4:2 E4:2 F4:2 E4:2 D4:2 E4:2',
    },
    // Los metales, el brillo.
    {
      timbre: 'laton',
      volumen: 0.05,
      notas: 'G4:2 G4 G4 C5:2 B4:2 C5:2 A4:2 G4:2 A4:2 B4:2 C5:2 C5 D5 E5:2 B4:2 G4:2',
    },
    // La caja, los matices.
    {
      timbre: 'caja',
      volumen: 0.06,
      notas: 'C5 E5 G5 E5 C5 E5 D5 G5 C5 E5 F5 A5 G5 E5 A5 E5 G5 D5 C5 G5 F5 A5 G5 E5 D5 G5 E5 C5',
    },
    // Y las contras, el suelo.
    {
      timbre: 'bajo',
      volumen: 0.12,
      notas: 'C3:4 E3:2 G2:2 A2:2 F2:2 C3:2 A2:2 G2:2 E3:2 F2:2 C3:2 G2:2 C3:2',
    },
  ],
};

/** La nana de la Maestra: la misma melodía, despacio y en menor. */
export const NANA: Pieza = {
  golpe: 0.62,
  descanso: 0,
  voces: [
    {
      timbre: 'caja',
      volumen: 0.17,
      notas: 'G4:2 A#4 G4 D#4:2 F4 G4 C4:2 D4 D#4 C4:2',
    },
    { timbre: 'cristal', volumen: 0.05, notas: 'C4:4 G#3:4 G3:4 C4:2' },
  ],
};

/** La voz de cada criatura. En el combate llega rota y se va arreglando con cada acierto. */
export const VOZ_DE: Record<IdCriatura, Pieza> = {
  // Gruñona y a trompicones.
  carcoma: {
    golpe: 0.3,
    descanso: 4,
    voces: [
      { timbre: 'lengueta', volumen: 0.05, rota: true, notas: 'E3 G3 E3 B2:2 E3 A3 G3 E3:4' },
      { timbre: 'tambor', volumen: 0.035, notas: 'C2:4 C2:4 C2:4' },
      { timbre: 'bajo', volumen: 0.04, entra: 0.5, notas: 'E2:4 B2:4 E2:4' },
    ],
  },
  // Zancadas: siempre a lo alto y vuelta.
  zancuda: {
    golpe: 0.26,
    descanso: 4,
    voces: [
      {
        timbre: 'cuerda',
        volumen: 0.085,
        rota: true,
        notas: 'D4 A4 D5 A4 F5 D5 A4 F4 G4 D5 G5 D5 E5 C5 A4:2',
      },
      { timbre: 'tambor', volumen: 0.03, notas: 'C2:4 C2:4 C2:4 C2:4' },
      { timbre: 'tubo', volumen: 0.022, entra: 0.5, notas: 'D4:8 G4:4 A4:4' },
    ],
  },
  // Una nana que no deja dormir.
  guardiana: {
    golpe: 0.42,
    descanso: 4,
    voces: [
      {
        timbre: 'caja',
        volumen: 0.1,
        rota: true,
        notas: 'A4:2 E5 C5:2 B4 A4:2 G4 E4:3 F4:2 A4 C5:3 D4:2 E4 A3:3',
      },
      { timbre: 'cristal', volumen: 0.024, notas: 'A3:6 E4:6 F3:6 A3:6' },
      { timbre: 'bajo', volumen: 0.035, entra: 0.5, notas: 'A2:6 E2:6 F2:6 A2:6' },
    ],
  },
  // Aleteos: notas repetidas que no se posan.
  polillas: {
    golpe: 0.17,
    descanso: 8,
    voces: [
      {
        timbre: 'cristal',
        volumen: 0.05,
        rota: true,
        notas: 'B5 C6 B5 A5 B5 A5 G5 A5 E5 F5 E5 D5 E5 G5 A5 B5 C6 B5 A5 G5 E5:4',
      },
      { timbre: 'tubo', volumen: 0.026, notas: 'A4:8 E4:8 G4:4 A4:4' },
      { timbre: 'bajo', volumen: 0.035, entra: 0.5, notas: 'A2:8 E2:8 A2:8' },
    ],
  },
  // Enorme y con sueño.
  bostezo: {
    golpe: 0.5,
    descanso: 4,
    voces: [
      { timbre: 'bajo', volumen: 0.11, rota: true, notas: 'F2:2 C3:2 A2:2 F2:2 D3:2 C3:2 F2:4' },
      { timbre: 'lengueta', volumen: 0.026, notas: 'A3:4 -:2 C4:2 A#3:4 A3:4' },
      { timbre: 'tubo', volumen: 0.03, entra: 0.5, notas: 'F4:4 C5:4 D5:2 C5:2 A4:4' },
    ],
  },
  // Un heraldo que no se acuerda de lo que venía a anunciar.
  trompeton: {
    golpe: 0.21,
    descanso: 4,
    voces: [
      {
        timbre: 'laton',
        volumen: 0.055,
        rota: true,
        notas: 'G4 G4 C5:2 G4 G4 E5:2 C5 E5 G5:4 E5:2 D5 D5 G4:2 C5:4 -:2',
      },
      { timbre: 'tambor', volumen: 0.035, notas: 'C2:2 C2 C2 C2:2 C2:2 C2:2 C2 C2 C2:2 C2:2 C2:2 C2:2 C2:2 C2:4' },
      { timbre: 'bajo', volumen: 0.04, entra: 0.5, notas: 'C3:4 G2:4 C3:4 G2:4 G2:4 C3:6' },
    ],
  },
};
