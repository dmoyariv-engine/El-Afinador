import type * as Phaser from 'phaser';

/** Pantalla que sabe volver a empezar desde lo guardado. */
export interface Recuperable extends Phaser.Scene {
  recomenzar(): void;
}

const sabe = (scene: Phaser.Scene): scene is Recuperable => 'recomenzar' in scene;
/** Si vuelve a fallar tan pronto, repetir la pantalla no sirve: se vuelve al menú. */
const SEGUIDO = 6000;

/**
 * Un error en una animación no puede dejar al jugador sin mandos ni parar el juego: la pantalla en la que
 * ha ocurrido vuelve a empezar desde lo último guardado. Hay que llamarla antes de que arranque el bucle.
 */
export function remediarAverias(juego: Phaser.Game): void {
  let ultima = -Infinity;
  const remediar = (fallo: unknown): void => {
    console.error(fallo);
    const ahora = performance.now();
    const seguido = ahora - ultima < SEGUIDO;
    ultima = ahora;
    const activas = juego.scene.getScenes(true);
    const rota = activas.find(sabe);
    if (rota && !seguido) return rota.recomenzar();
    // En el propio menú no hay a dónde volver.
    if (activas.some(({ scene }) => scene.key === 'Inicio' || scene.key === 'Carga')) return;
    for (const { scene } of activas) scene.stop();
    juego.scene.start('Inicio');
  };
  // Una excepción dentro de un fotograma pararía el bucle entero.
  const paso = juego.step.bind(juego);
  juego.step = (tiempo: number, delta: number): void => {
    try {
      paso(tiempo, delta);
    } catch (fallo) {
      remediar(fallo);
    }
  };
  window.addEventListener('unhandledrejection', ({ reason }) => remediar(reason));
}
