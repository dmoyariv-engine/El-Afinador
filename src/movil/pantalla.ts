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

/** Reajusta el lienzo cuando cambia su hueco: giro, barra del navegador o zona segura. */
export function seguirTamano(juego: Phaser.Game, contenedor: HTMLElement): void {
  new ResizeObserver(() => juego.scale.refresh()).observe(contenedor);
}
