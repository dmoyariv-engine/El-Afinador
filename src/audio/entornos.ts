import type { Pantalla } from '../datos/aventura';
import type { Efecto } from './efectos';
import type { Sala } from './motor';

/** Aire que no para: de qué tono es, por qué rendija pasa, cuánto suena y cada cuánto sube y baja. */
export interface Soplo {
  readonly tono: number;
  readonly rendija: number;
  readonly volumen: number;
  /** Segundos que tarda en ir y volver. */
  readonly vaiven: number;
}

export interface Entorno {
  readonly sala: Sala;
  readonly soplos: readonly Soplo[];
  /** Lo que se oye de vez en cuando, cada tantos segundos. Muy bajo: es la calle, no una pista. */
  readonly sueltos: readonly (readonly [Efecto, number])[];
}

const soplo = (tono: number, rendija: number, volumen: number, vaiven: number): Soplo => ({
  tono,
  rendija,
  volumen: volumen * 1.5,
  vaiven,
});
/** La ciudad entera suspira detrás de todo. */
const FONDO = soplo(130, 0.7, 0.1, 17);

/** Lo que se oye en cada sitio cuando no pasa nada. */
export const ENTORNOS: Record<Pantalla, Entorno> = {
  llegada: {
    sala: 'calle',
    soplos: [FONDO, soplo(520, 3, 0.05, 11)],
    sueltos: [
      ['viento', 19],
      ['goteo', 13],
    ],
  },
  calle: {
    sala: 'calle',
    soplos: [FONDO, soplo(700, 1.2, 0.025, 9)],
    sueltos: [
      ['crujido', 17],
      ['polluelo', 23],
      ['tictac', 31],
    ],
  },
  taller: {
    sala: 'cuarto',
    soplos: [soplo(180, 0.8, 0.09, 6), soplo(1900, 0.6, 0.012, 3.5)],
    sueltos: [
      ['tictac', 9],
      ['crujido', 21],
    ],
  },
  galeria: {
    sala: 'cueva',
    soplos: [FONDO, soplo(420, 5, 0.06, 8)],
    sueltos: [
      ['goteo', 7],
      ['viento', 23],
    ],
  },
  sotano: {
    sala: 'cuarto',
    soplos: [soplo(110, 1, 0.16, 5), soplo(3800, 0.6, 0.015, 4)],
    sueltos: [
      ['goteo', 6],
      ['vapor', 19],
    ],
  },
  tejados: {
    sala: 'calle',
    soplos: [soplo(380, 2.2, 0.08, 7), soplo(900, 4, 0.03, 13)],
    sueltos: [
      ['viento', 11],
      ['polluelo', 17],
    ],
  },
  desvan: {
    sala: 'cuarto',
    soplos: [soplo(320, 3, 0.05, 10)],
    sueltos: [
      ['crujido', 11],
      ['tintineo', 19],
    ],
  },
  pasarela: {
    sala: 'cueva',
    soplos: [FONDO, soplo(480, 2.4, 0.09, 6)],
    sueltos: [
      ['viento', 9],
      ['crujido', 15],
    ],
  },
  puente: {
    sala: 'calle',
    soplos: [FONDO, soplo(600, 3, 0.06, 9)],
    sueltos: [
      ['tictac', 13],
      ['viento', 17],
    ],
  },
  camara: { sala: 'cueva', soplos: [soplo(160, 4, 0.14, 12)], sueltos: [['goteo', 14]] },
  pozo: {
    sala: 'cueva',
    soplos: [soplo(210, 0.9, 0.14, 5.5), soplo(560, 3, 0.04, 11)],
    sueltos: [
      ['goteo', 6],
      ['crujido', 19],
    ],
  },
  plaza: {
    sala: 'calle',
    soplos: [soplo(260, 0.8, 0.12, 5.2), soplo(1200, 0.8, 0.014, 5.2)],
    sueltos: [
      ['agua', 15],
      ['polluelo', 21],
    ],
  },
  curtiduria: {
    sala: 'cuarto',
    soplos: [soplo(300, 0.8, 0.07, 5.2)],
    sueltos: [
      ['agua', 8],
      ['crujido', 13],
    ],
  },
  entonadores: {
    sala: 'cuarto',
    soplos: [soplo(240, 0.8, 0.15, 5.2)],
    sueltos: [
      ['crujido', 9],
      ['valvula', 23],
    ],
  },
  mina: {
    sala: 'cueva',
    soplos: [soplo(140, 1, 0.12, 5.2), soplo(3000, 1, 0.01, 7)],
    sueltos: [
      ['goteo', 8],
      ['aleteo', 13],
    ],
  },
  columnas: {
    sala: 'cueva',
    soplos: [soplo(180, 0.8, 0.18, 5.2)],
    sueltos: [
      ['latido', 11],
      ['aleteo', 19],
    ],
  },
  garganta: { sala: 'cueva', soplos: [soplo(150, 0.7, 0.24, 5.2)], sueltos: [['latido', 9]] },
  muralla: {
    sala: 'calle',
    soplos: [soplo(460, 1.8, 0.13, 4), soplo(980, 5, 0.035, 9)],
    sueltos: [
      ['viento', 7],
      ['aleteo', 19],
    ],
  },
  patio: {
    sala: 'calle',
    soplos: [FONDO, soplo(620, 2, 0.05, 8)],
    sueltos: [
      ['carraca', 13],
      ['polluelo', 17],
      ['tintineo', 29],
    ],
  },
  banda: {
    sala: 'cuarto',
    soplos: [soplo(230, 1.4, 0.05, 4.4)],
    sueltos: [
      ['ronquido', 8],
      ['crujido', 17],
    ],
  },
  palomar: {
    sala: 'cuarto',
    soplos: [soplo(520, 3, 0.06, 7)],
    sueltos: [
      ['aleteo', 7],
      ['polluelo', 9],
    ],
  },
  fundicion: {
    sala: 'cueva',
    soplos: [soplo(120, 0.9, 0.17, 5), soplo(2600, 0.7, 0.012, 3)],
    sueltos: [
      ['vapor', 9],
      ['golpeSeco', 15],
    ],
  },
  torre: {
    sala: 'cueva',
    soplos: [soplo(700, 4, 0.05, 10)],
    sueltos: [
      ['viento', 12],
      ['tintineo', 11],
    ],
  },
  bastion: {
    sala: 'calle',
    soplos: [FONDO, soplo(420, 1.6, 0.09, 6)],
    sueltos: [
      ['viento', 9],
      ['crujido', 19],
    ],
  },
};
