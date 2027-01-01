import * as Phaser from 'phaser';
import GRUPOS from './grupos.json';
import HOJAS from './hojas.json';
import ORIGENES from './piezas.json';
import { esperarRed } from '../movil/red';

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
/** Dirección de todas las imágenes del juego. */
export const IMAGENES: readonly string[] = Object.values(URLS);

/** Carga una imagen. Si falla la red no se rinde: sin ella la pantalla saldría rota. */
function cargar(scene: Phaser.Scene, nombre: string): void {
  const { load } = scene;
  const archivo = new Phaser.Loader.FileTypes.ImageFile(load, nombre, url(nombre));
  const alLlegar = archivo.onLoad.bind(archivo);
  const insistir = (): void => {
    archivo.resetXHR();
    void esperarRed().then(() => {
      // Mientras tanto se puede haber cambiado de pantalla.
      if (load.inflight?.has(archivo)) archivo.load();
    });
  };
  archivo.onError = insistir;
  archivo.onLoad = (peticion, evento) => {
    if (peticion.status >= 400) insistir();
    else alLlegar(peticion, evento);
  };
  load.addFile(archivo);
}

/** Las piezas pequeñas van juntas en unas pocas hojas: [hoja, x, y, ancho, alto]. */
const SITIOS = HOJAS as unknown as Partial<
  Record<NombrePieza, [hoja: number, x: number, y: number, ancho: number, alto: number]>
>;

/** Partes del juego con hojas propias. Las comunes están siempre; las demás, solo donde hacen falta. */
export type Grupo = keyof typeof GRUPOS;
const claveHoja = (n: number): string => `hoja_${n}`;
const hojasDe = (grupos: readonly Grupo[]): readonly number[] => grupos.flatMap((g) => GRUPOS[g]);
/** Las que se están usando: no se sueltan al cambiar de pantalla. */
let enUso: readonly number[] = [];

function cargarHojas(scene: Phaser.Scene, hojas: readonly number[]): void {
  for (const hoja of hojas) {
    const clave = claveHoja(hoja);
    if (scene.textures.exists(clave)) continue;
    scene.textures.once(`${Phaser.Textures.Events.ADD_KEY}${clave}`, () => {
      for (const [nombre, [suya, x, y, ancho, alto]] of Object.entries(SITIOS)) {
        if (suya === hoja) scene.textures.get(clave).add(nombre, 0, x, y, ancho, alto);
      }
    });
    cargar(scene, clave);
  }
}

function soltar(scene: Phaser.Scene, clave: string): void {
  if (scene.textures.exists(clave)) scene.textures.remove(clave);
}

/** Se llama desde `preload` con las partes que va a usar la escena. Suelta las de las demás. */
export function cargarGrupos(scene: Phaser.Scene, grupos: readonly Grupo[]): void {
  enUso = hojasDe(['comun', ...grupos]);
  for (const hoja of new Set(Object.values(SITIOS).map(([suya]) => suya))) {
    if (!enUso.includes(hoja)) soltar(scene, claveHoja(hoja));
  }
  cargarHojas(scene, enUso);
}

/** Para lo que se abre encima de una pantalla, con ella en marcha. */
export function traerGrupo(scene: Phaser.Scene, grupo: Grupo): Promise<void> {
  const hojas = hojasDe([grupo]);
  if (hojas.every((hoja) => scene.textures.exists(claveHoja(hoja)))) return Promise.resolve();
  cargarHojas(scene, hojas);
  return new Promise((seguir) => {
    scene.load.once(Phaser.Loader.Events.COMPLETE, () => seguir());
    scene.load.start();
  });
}

/** Imagen cargada y recorte donde está una pieza. Un fondo es una imagen entera. */
function textura(nombre: NombrePieza): [clave: string, recorte?: string] {
  const sitio = SITIOS[nombre];
  return sitio ? [claveHoja(sitio[0]), nombre] : [nombre];
}

/** Los fondos y sus capas de luces pesan: cada escena carga los suyos y se sueltan los más viejos. */
export type NombreFondo = Exclude<NombrePieza, keyof typeof HOJAS>;
const FONDOS_EN_MEMORIA = 4;
let fondosRecientes: readonly string[] = [];

/** Se llama desde `preload` con los fondos que va a usar la escena. */
export function cargarFondos(scene: Phaser.Scene, nombres: readonly NombreFondo[]): void {
  fondosRecientes = [...nombres, ...fondosRecientes.filter((n) => !nombres.some((m) => m === n))];
  for (const viejo of fondosRecientes.slice(Math.max(FONDOS_EN_MEMORIA, nombres.length))) {
    soltar(scene, viejo);
  }
  fondosRecientes = fondosRecientes.slice(0, Math.max(FONDOS_EN_MEMORIA, nombres.length));
  for (const nombre of nombres) {
    if (!scene.textures.exists(nombre)) cargar(scene, nombre);
  }
}

/** El de lo que se abre encima de una pantalla. No cuenta con los demás, para no soltar el de debajo. */
export function cargarFondoEncima(scene: Phaser.Scene, nombre: NombreFondo): void {
  if (!scene.textures.exists(nombre)) cargar(scene, nombre);
}

/** Coloca una pieza por su origen, que es su punto de giro. */
export function pieza(
  scene: Phaser.Scene,
  x: number,
  y: number,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  return cambiarPieza(scene.add.image(x, y, '__DEFAULT').setScale(1 / DENSIDAD), nombre);
}

export function cambiarPieza(
  imagen: Phaser.GameObjects.Image,
  nombre: NombrePieza,
): Phaser.GameObjects.Image {
  const [x, y] = ORIGENES[nombre] as [number, number];
  const [clave, recorte] = textura(nombre);
  imagen.setOrigin(x, y);
  if (imagen.scene.textures.exists(clave)) return imagen.setTexture(clave, recorte);
  // No debería pasar: su hoja es de otra parte del juego. Se trae, y mientras tanto no se ve.
  console.error(`La pieza ${nombre} no estaba cargada en ${imagen.scene.scene.key}`);
  const grupo = (Object.keys(GRUPOS) as Grupo[]).find((g) => claveDe(g, clave));
  if (grupo) {
    void traerGrupo(imagen.scene, grupo).then(() => {
      if (imagen.active) imagen.setTexture(clave, recorte).setOrigin(x, y);
    });
  }
  return imagen.setTexture('__DEFAULT');
}

const claveDe = (grupo: Grupo, clave: string): boolean =>
  hojasDe([grupo]).some((hoja) => claveHoja(hoja) === clave);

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
