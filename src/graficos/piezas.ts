import * as Phaser from 'phaser';
import ORIGENES from './piezas.json';

/** Las imágenes se dibujan con arte/generar.cjs. Aquí solo se cargan y se colocan. */
export type NombrePieza = keyof typeof ORIGENES;

/** Píxeles de imagen y de lienzo por unidad de juego. La escena trabaja siempre en 1280x720. */
export const DENSIDAD = 1.5;
export const ANCHO = 1280;
export const ALTO = 720;

const URLS = import.meta.glob<string>('./imagenes/*.webp', {
  query: '?url',
  import: 'default',
  eager: true,
});

export function cargarPiezas(scene: Phaser.Scene): void {
  for (const nombre of Object.keys(ORIGENES)) {
    scene.load.image(nombre, URLS[`./imagenes/${nombre}.webp`]!);
  }
}

/** Coloca una pieza por su origen, que es su punto de giro. */
export function pieza(
  scene: Phaser.Scene,
  x: number,
  y: number,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  const imagen = scene.add.image(x, y, nombre).setScale(1 / DENSIDAD);
  return cambiarPieza(imagen, nombre);
}

export function cambiarPieza(
  imagen: Phaser.GameObjects.Image,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  const [x, y] = ORIGENES[nombre] as [number, number];
  return imagen.setTexture(nombre).setOrigin(x, y);
}

/** Resplandor cálido que se suma a lo que tiene debajo. */
export function resplandor(
  scene: Phaser.Scene,
  x: number,
  y: number,
  radio: number,
  color = COLOR.luz,
): Phaser.GameObjects.Image {
  return pieza(scene, x, y, 'destello')
    .setScale(radio / 64 / DENSIDAD)
    .setTint(color)
    .setBlendMode(Phaser.BlendModes.ADD);
}

/** Hace que la cámara muestre las 1280x720 unidades en el lienzo de más densidad. */
export function encuadrar(scene: Phaser.Scene): void {
  scene.cameras.main.setZoom(DENSIDAD).centerOn(ANCHO / 2, ALTO / 2);
}

export const COLOR = { luz: 0xffb347, crema: 0xf3e2b8 };
