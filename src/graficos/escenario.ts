import * as Phaser from 'phaser';
import { DENSIDAD, pieza, resplandor } from './piezas';

export const SUELO = 508;
/** Donde espera la criatura a la que hay que afinar. */
export const SITIO_RIVAL = 716;

/** Color de la penumbra: iguala las piezas sueltas con el fondo, que ya lleva la viñeta. */
const PENUMBRA = 0xc9b79c;

const VAIVEN = { yoyo: true, repeat: -1, ease: 'Sine.inOut' };

/** Lámpara que cuelga del techo. Devuelve su luz, para poder apagarla o encenderla. */
export function lampara(
  scene: Phaser.Scene,
  x: number,
  techo: number,
  encendida = true,
): Phaser.GameObjects.Container {
  const luz = scene.add
    .container(0, 142, [
      pieza(scene, 0, 0, 'lampara_luz'),
      resplandor(scene, 0, 0, 150).setAlpha(0.4),
      resplandor(scene, 0, 0, 30, 0xfff0c0).setAlpha(0.8),
    ])
    .setAlpha(encendida ? 1 : 0);
  const todo = scene.add.container(x, techo, [pieza(scene, 0, 0, 'lampara'), luz]);
  scene.tweens.add({
    ...VAIVEN,
    targets: todo,
    angle: { from: -2.2, to: 2.2 },
    duration: 2100 + (x % 7) * 90,
  });
  return luz;
}

/** Los vecinos salen a pasear y vuelven, uno detrás de otro. */
export function pasearVecinos(
  scene: Phaser.Scene,
  desde: number,
  hasta: number,
  suelo: number,
): void {
  const mirada = Math.sign(hasta - desde);
  (['paseante_a', 'paseante_b', 'paseante_c'] as const).forEach((nombre, i) => {
    const vecino = pieza(scene, desde, suelo, nombre);
    const ancho = vecino.scaleX * mirada;
    vecino.scaleX = ancho;
    scene.tweens.add({ ...VAIVEN, targets: vecino, angle: { from: -5, to: 5 }, duration: 170 });
    scene.tweens.add({
      targets: vecino,
      x: hasta + mirada * i * 60,
      duration: Math.abs(hasta - desde) * 11,
      delay: 300 + i * 1500,
      yoyo: true,
      hold: 900,
      repeat: -1,
      onYoyo: () => vecino.setScale(-ancho, vecino.scaleY),
      onRepeat: () => vecino.setScale(ancho, vecino.scaleY),
    });
  });
}

/** Polvo que flota en la luz. */
export function polvo(scene: Phaser.Scene, desde = 280, hasta = 980): void {
  scene.add.particles(0, 0, 'destello', {
    x: { min: desde, max: hasta },
    y: { min: 60, max: 500 },
    lifespan: 5200,
    frequency: 190 * (700 / (hasta - desde)),
    speedX: { min: 4, max: 14 },
    speedY: { min: -12, max: 4 },
    scale: { min: 0.025 / DENSIDAD, max: 0.075 / DENSIDAD },
    alpha: { values: [0, 0.9, 0] },
    tint: 0xffe9b8,
    advance: 5200,
  });
}

/** Interior del órgano: fondo pintado y las piezas que se mueven sobre él. */
export function montarEscenario(scene: Phaser.Scene): void {
  pieza(scene, 0, 0, 'fondo');

  (['ropa1', 'ropa2', 'ropa3'] as const).forEach((nombre, i) => {
    const prenda = pieza(scene, 520 + i * 35, 192 + i * 3.5, nombre).setTint(PENUMBRA);
    scene.tweens.add({
      ...VAIVEN,
      targets: prenda,
      angle: { from: -6, to: 8 },
      duration: 1300 + i * 170,
    });
  });

  const ruedas = [
    { nombre: 'rueda1', x: 1180, y: 452, angle: 360, duration: 14000 },
    { nombre: 'rueda2', x: 1226, y: 430, angle: -360, duration: 10200 },
  ] as const;
  for (const { nombre, x, y, angle, duration } of ruedas) {
    const rueda = pieza(scene, x, y, nombre).setTint(PENUMBRA);
    scene.tweens.add({ targets: rueda, angle, duration, repeat: -1 });
  }

  lampara(scene, 420, 0);
  lampara(scene, 872, -26);

  const rayos = pieza(scene, 0, 0, 'rayos').setBlendMode(Phaser.BlendModes.ADD);
  scene.tweens.add({ ...VAIVEN, targets: rayos, alpha: { from: 0.5, to: 0.2 }, duration: 3100 });

  polvo(scene);
}
