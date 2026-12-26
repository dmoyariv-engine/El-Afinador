import type { Gesto } from '../datos/gestos';
import { COLOR } from './paleta';

/** 'oculto': aún no se sabe qué gesto prepara. 'afinada': combate ganado. */
export type NombrePose = Gesto | 'oculto' | 'afinada';

export interface Punto {
  readonly x: number;
  readonly y: number;
}

export interface Pose {
  readonly color: number;
  /** Contorno del cuerpo para un ángulo en radianes. El suelo está en y = 120. */
  readonly contorno: (angulo: number) => Punto;
  readonly ojos: Punto;
  /** Apertura de los ojos, de 0 (cerrados) a 1. */
  readonly apertura: number;
  readonly boca: { readonly ancho: number; readonly alto: number };
}

const huevo = (a: number): Punto => ({ x: Math.cos(a) * 108, y: Math.sin(a) * 118 });

export const POSES: Record<NombrePose, Pose> = {
  oculto: {
    color: COLOR.oculto,
    contorno: huevo,
    ojos: { x: 0, y: -30 },
    apertura: 0.5,
    boca: { ancho: 26, alto: 5 },
  },
  // Globo enorme y redondo.
  inflarse: {
    color: 0xe8703a,
    contorno: (a) => ({ x: Math.cos(a) * 190, y: Math.sin(a) * 172 - 52 }),
    ojos: { x: 0, y: -95 },
    apertura: 1,
    boca: { ancho: 26, alto: 26 },
  },
  // Charco bajo y ancho, con el borde ondulado.
  aflojarse: {
    color: 0x3fa7b5,
    contorno: (a) => ({
      x: Math.cos(a) * 215,
      y: Math.sin(a) > 0 ? 72 + Math.sin(a) * 48 : 72 + Math.sin(a) * (92 + 14 * Math.cos(a * 6)),
    }),
    ojos: { x: -20, y: 32 },
    apertura: 0.3,
    boca: { ancho: 60, alto: 6 },
  },
  // Estrella de púas con la boca abierta.
  chirriar: {
    color: 0xd9d441,
    contorno: (a) => {
      const pua = Math.abs((((a * 9) / (Math.PI * 2)) % 1) * 2 - 1);
      const radio = 92 + 95 * pua;
      return { x: Math.cos(a) * radio, y: Math.min(120, Math.sin(a) * radio - 30) };
    },
    ojos: { x: 0, y: -62 },
    apertura: 1,
    boca: { ancho: 62, alto: 58 },
  },
  // Cuña inclinada con la cabeza por delante.
  embestir: {
    color: 0xa566c9,
    contorno: (a) => ({
      x: Math.cos(a) * 140 - 130 * Math.max(0, -Math.cos(a)) ** 3,
      y: Math.sin(a) * 85 + 35 + 22 * Math.max(0, -Math.cos(a)),
    }),
    ojos: { x: -110, y: 20 },
    apertura: 0.6,
    boca: { ancho: 44, alto: 12 },
  },
  afinada: {
    color: COLOR.luz,
    contorno: huevo,
    ojos: { x: 0, y: -30 },
    apertura: 0.08,
    boca: { ancho: 50, alto: 14 },
  },
};
