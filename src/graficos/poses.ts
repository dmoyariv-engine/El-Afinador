import type { Gesto } from '../datos/gestos';
import type { NombrePieza } from './piezas';

/** 'oculto': aún no se sabe qué gesto prepara. 'afinada': combate ganado. */
export type PoseDeCombate = Gesto | 'oculto' | 'afinada';
export type NombrePose = PoseDeCombate | 'dormida';

/** Posición en unidades de juego desde el suelo, y giro en radianes. */
type Sitio = readonly [x: number, y: number, giro: number];

export interface Pose {
  readonly cuerpo: NombrePieza;
  readonly mascara: Sitio;
  readonly boca: NombrePieza;
  /** Apertura de los ojos, de 0 (cerrados) a 1. */
  readonly ojos: number;
  readonly tubos: readonly [Sitio, Sitio, Sitio];
  readonly brazos: readonly [Sitio, Sitio];
  /** Temblor horizontal: unidades y velocidad. */
  readonly temblor: readonly [number, number];
  /** Respiración: parte del tamaño y velocidad. */
  readonly respiracion: readonly [number, number];
}

export const POSES: Record<NombrePose, Pose> = {
  oculto: {
    cuerpo: 'cuerpo_oculto',
    mascara: [-34, -120, 0],
    boca: 'boca_silbato',
    ojos: 0.45,
    tubos: [
      [26, -184, 0.04],
      [58, -170, 0.2],
      [88, -146, 0.4],
    ],
    brazos: [
      [-98, -76, 0.3],
      [104, -76, 0.3],
    ],
    temblor: [2.5, 9],
    respiracion: [0.02, 3],
  },
  dormida: {
    cuerpo: 'cuerpo_oculto',
    mascara: [-34, -112, -0.1],
    boca: 'boca_silbato',
    ojos: 0,
    tubos: [
      [26, -184, 0.1],
      [58, -170, 0.3],
      [88, -146, 0.52],
    ],
    brazos: [
      [-98, -66, -0.4],
      [104, -66, -0.4],
    ],
    temblor: [0, 0],
    respiracion: [0.06, 1.6],
  },
  inflarse: {
    cuerpo: 'cuerpo_inflarse',
    mascara: [-55, -178, 0],
    boca: 'boca_silbato',
    ojos: 1,
    tubos: [
      [14, -240, 0.02],
      [64, -228, 0.16],
      [108, -202, 0.34],
    ],
    brazos: [
      [-160, -104, 0],
      [172, -104, 0],
    ],
    temblor: [0, 0],
    respiracion: [0.035, 7],
  },
  aflojarse: {
    cuerpo: 'cuerpo_aflojarse',
    mascara: [-52, -78, -0.12],
    boca: 'boca_mustia',
    ojos: 0.3,
    tubos: [
      [62, -56, 0.45],
      [112, -56, 0.85],
      [160, -46, 1.2],
    ],
    brazos: [
      [-190, -26, -0.5],
      [196, -26, -0.5],
    ],
    temblor: [0, 0],
    respiracion: [0.05, 2],
  },
  chirriar: {
    cuerpo: 'cuerpo_chirriar',
    mascara: [-8, -146, 0],
    boca: 'boca_grito',
    ojos: 1,
    tubos: [
      [36, -210, 0.1],
      [66, -194, 0.35],
      [86, -166, 0.62],
    ],
    brazos: [
      [-84, -110, 0.7],
      [84, -110, 0.7],
    ],
    temblor: [4, 70],
    respiracion: [0.015, 20],
  },
  embestir: {
    cuerpo: 'cuerpo_embestir',
    mascara: [-158, -100, 0.14],
    boca: 'boca_silbato',
    ojos: 0.65,
    tubos: [
      [24, -160, 0.6],
      [70, -148, 0.8],
      [110, -124, 1],
    ],
    brazos: [
      [-120, -40, 0.9],
      [116, -60, -0.8],
    ],
    temblor: [7, 16],
    respiracion: [0.03, 12],
  },
  afinada: {
    cuerpo: 'cuerpo_afinada',
    mascara: [-30, -132, 0],
    boca: 'boca_sonrisa',
    ojos: 0,
    tubos: [
      [34, -200, 0],
      [68, -188, 0.12],
      [98, -164, 0.26],
    ],
    brazos: [
      [-114, -84, 0.2],
      [118, -84, 0.2],
    ],
    temblor: [0, 0],
    respiracion: [0.025, 2],
  },
};
