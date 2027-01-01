import type * as Phaser from 'phaser';
import CALADEA from './letra/caladea.woff2?inline';
import { DENSIDAD } from './piezas';

/** La letra del juego va dentro del código: así también se ve sin conexión. Licencia, en letra/. */
const FAMILIA = 'Caladea';
const TINTA = '#f3e2b8';

/** Se llama una vez, al cargar. Si falla, se escribe con una letra parecida del móvil. */
export async function prepararLetra(): Promise<void> {
  try {
    const bytes = Uint8Array.from(atob(CALADEA.split(',')[1]!), (c) => c.charCodeAt(0));
    document.fonts.add(await new FontFace(FAMILIA, bytes.buffer, { weight: '700' }).load());
  } catch (error) {
    console.error(error);
  }
}

export interface AjustesTexto {
  /** Alto de la letra. Por debajo de 26 no se lee bien en un móvil. */
  readonly tamano?: number;
  readonly color?: string;
  /** Si se da, el texto se parte en líneas para no pasar de aquí. */
  readonly ancho?: number;
  readonly alinear?: 'left' | 'center';
}

/** Texto centrado en su punto, salvo que se cambie su origen. */
export function escribir(
  scene: Phaser.Scene,
  x: number,
  y: number,
  texto: string,
  { tamano = 30, color = TINTA, ancho, alinear = 'center' }: AjustesTexto = {},
): Phaser.GameObjects.Text {
  return scene.add
    .text(x, y, texto, {
      fontFamily: `${FAMILIA}, Georgia, serif`,
      fontStyle: '700',
      fontSize: tamano,
      color,
      align: alinear,
      lineSpacing: 2,
      // Los rabos de las letras no deben salir cortados.
      padding: { x: 4, y: 6 },
      ...(ancho ? { wordWrap: { width: ancho, useAdvancedWrap: true } } : {}),
    })
    .setResolution(DENSIDAD)
    .setOrigin(0.5);
}

/** Tiempo que hay que dejar una frase para que dé tiempo a leerla sin prisa. */
export const tiempoDeLectura = (texto: string): number => 1300 + texto.length * 55;

export const TINTAS = { crema: TINTA, luz: '#ffb347', gana: '#a9d18e', pierde: '#f09a7a' };
