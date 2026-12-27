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

/** Los fondos pesan: cada escena carga los suyos y se sueltan los que llevan tiempo sin usarse. */
export type NombreFondo = Extract<NombrePieza, `fondo_${string}`>;
const FONDOS_EN_MEMORIA = 6;
let fondosRecientes: readonly string[] = [];

const esFondo = (nombre: string): nombre is NombreFondo => nombre.startsWith('fondo_');

/** Todo menos los fondos. */
export function cargarPiezas(scene: Phaser.Scene): void {
  for (const nombre of Object.keys(ORIGENES)) {
    if (!esFondo(nombre)) scene.load.image(nombre, URLS[`./imagenes/${nombre}.webp`]!);
  }
}

/** Se llama desde `preload` con los fondos que va a usar la escena. */
export function cargarFondos(scene: Phaser.Scene, nombres: readonly NombreFondo[]): void {
  fondosRecientes = [...nombres, ...fondosRecientes.filter((n) => !nombres.some((m) => m === n))];
  for (const viejo of fondosRecientes.slice(Math.max(FONDOS_EN_MEMORIA, nombres.length))) {
    scene.textures.remove(viejo);
  }
  fondosRecientes = fondosRecientes.slice(0, Math.max(FONDOS_EN_MEMORIA, nombres.length));
  for (const nombre of nombres) {
    if (!scene.textures.exists(nombre)) {
      scene.load.image(nombre, URLS[`./imagenes/${nombre}.webp`]!);
    }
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

/** Borde izquierdo de lo que se ve, en unidades de juego. */
export function borde(scene: Phaser.Scene): number {
  return scene.cameras.main.scrollX + (ANCHO * (DENSIDAD - 1)) / 2;
}

/** Coloca en la pantalla, y no en el escenario, algo situado en coordenadas de 1280x720. */
export function fijar<
  T extends Phaser.GameObjects.Components.Transform & Phaser.GameObjects.Components.ScrollFactor,
>(objeto: T): T {
  objeto.setScrollFactor(0);
  objeto.x += (ANCHO * (DENSIDAD - 1)) / 2;
  objeto.y += (ALTO * (DENSIDAD - 1)) / 2;
  return objeto;
}

export const COLOR = { luz: 0xffb347, crema: 0xf3e2b8 };
