import * as Phaser from 'phaser';
import HOJAS from './hojas.json';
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

const url = (nombre: string): string => URLS[`./imagenes/${nombre}.webp`]!;

/** Las piezas pequeñas van juntas en unas pocas hojas: [hoja, x, y, ancho, alto]. */
const SITIOS = HOJAS as unknown as Partial<
  Record<NombrePieza, [hoja: number, x: number, y: number, ancho: number, alto: number]>
>;

/** Imagen cargada y recorte donde está una pieza. Un fondo es una imagen entera. */
function textura(nombre: NombrePieza): [clave: string, recorte?: string] {
  const sitio = SITIOS[nombre];
  return sitio ? [`hoja_${sitio[0]}`, nombre] : [nombre];
}

/** Los fondos y sus capas de luces pesan: cada escena carga los suyos y se sueltan los más viejos. */
export type NombreFondo = Exclude<NombrePieza, keyof typeof HOJAS>;
const FONDOS_EN_MEMORIA = 8;
let fondosRecientes: readonly string[] = [];

/** Todo menos los fondos. */
export function cargarPiezas(scene: Phaser.Scene): void {
  for (const hoja of new Set(Object.values(SITIOS).map(([hoja]) => `hoja_${hoja}`))) {
    scene.load.image(hoja, url(hoja));
  }
  scene.load.once(Phaser.Loader.Events.COMPLETE, () => {
    for (const [nombre, [hoja, x, y, ancho, alto]] of Object.entries(SITIOS)) {
      scene.textures.get(`hoja_${hoja}`).add(nombre, 0, x, y, ancho, alto);
    }
  });
}

/** Se llama desde `preload` con los fondos que va a usar la escena. */
export function cargarFondos(scene: Phaser.Scene, nombres: readonly NombreFondo[]): void {
  fondosRecientes = [...nombres, ...fondosRecientes.filter((n) => !nombres.some((m) => m === n))];
  for (const viejo of fondosRecientes.slice(Math.max(FONDOS_EN_MEMORIA, nombres.length))) {
    scene.textures.remove(viejo);
  }
  fondosRecientes = fondosRecientes.slice(0, Math.max(FONDOS_EN_MEMORIA, nombres.length));
  for (const nombre of nombres) {
    if (!scene.textures.exists(nombre)) scene.load.image(nombre, url(nombre));
  }
}

/** Coloca una pieza por su origen, que es su punto de giro. */
export function pieza(
  scene: Phaser.Scene,
  x: number,
  y: number,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  const imagen = scene.add.image(x, y, ...textura(nombre)).setScale(1 / DENSIDAD);
  return cambiarPieza(imagen, nombre);
}

export function cambiarPieza(
  imagen: Phaser.GameObjects.Image,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  const [x, y] = ORIGENES[nombre] as [number, number];
  return imagen.setTexture(...textura(nombre)).setOrigin(x, y);
}

/** Emisor de partículas que son copias de una pieza. */
export function particulas(
  scene: Phaser.Scene,
  x: number,
  y: number,
  nombre: NombrePieza,
  ajustes: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig,
): Phaser.GameObjects.Particles.ParticleEmitter {
  const [clave, frame = '__BASE'] = textura(nombre);
  return scene.add.particles(x, y, clave, { ...ajustes, frame });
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
