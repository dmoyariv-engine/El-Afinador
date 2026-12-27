import type * as Phaser from 'phaser';

/** Evita el zoom, el scroll y los menús que el navegador abre con gestos táctiles. */
export function bloquearGestosDelNavegador(): void {
  const cancelar = (evento: Event): void => evento.preventDefault();
  const opciones = { passive: false };
  // iOS ignora user-scalable=no, así que el pellizco se cancela aquí.
  document.addEventListener('gesturestart', cancelar, opciones);
  document.addEventListener('touchmove', cancelar, opciones);
  document.addEventListener('dblclick', cancelar, opciones);
  document.addEventListener('contextmenu', cancelar);
}

/** Pausa el juego en vertical; el icono de girar lo muestra estilos.css con la misma condición. */
export function pausarEnVertical(juego: Phaser.Game): void {
  const vertical = window.matchMedia('(orientation: portrait)');
  const actualizar = (): void => {
    if (vertical.matches) juego.pause();
    else juego.resume();
  };
  vertical.addEventListener('change', actualizar);
  actualizar();
}

export const puedeLlenarPantalla = (): boolean =>
  document.fullscreenEnabled && !document.fullscreenElement;

/** Quita las barras del navegador y, si el móvil deja, se queda en horizontal. Solo vale dentro de un toque. */
export function llenarPantalla(): void {
  const orientacion = screen.orientation as ScreenOrientation & {
    lock?: (lado: 'landscape') => Promise<void>;
  };
  document.documentElement
    .requestFullscreen({ navigationUI: 'hide' })
    .then(() => orientacion.lock?.('landscape'))
    // Si el navegador no quiere, se sigue jugando como estaba.
    .catch(() => undefined);
}

/** Reajusta el lienzo cuando cambia su hueco: giro, barra del navegador o zona segura. */
export function seguirTamano(juego: Phaser.Game, contenedor: HTMLElement): void {
  new ResizeObserver(() => juego.scale.refresh()).observe(contenedor);
}

const PARON = 500;
const TRAS_PARON = 33;

/**
 * Phaser suaviza el paso del tiempo para las esperas, pero no para las animaciones: en un móvil lento o al
 * volver de otra aplicación se descompasan. Aquí las dos cuentan el tiempo real y se saltan los parones.
 */
export function acompasar(juego: Phaser.Game): void {
  juego.loop.smoothDelta = (delta) => (delta > PARON ? TRAS_PARON : delta);
}
