import * as Phaser from 'phaser';
import { sonido } from './audio/sonido';
import { Combate } from './escenas/Combate';
import { Inicio } from './escenas/Inicio';
import { bloquearGestosDelNavegador, pausarEnVertical, seguirTamano } from './movil/pantalla';
import './estilos.css';

const contenedor = document.querySelector<HTMLElement>('#juego');
if (!contenedor) throw new Error('Falta #juego en index.html');

bloquearGestosDelNavegador();
sonido.activarConToque();

const juego = new Phaser.Game({
  type: Phaser.AUTO,
  parent: contenedor,
  width: 1280,
  height: 720,
  backgroundColor: '#14100d',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // El sonido lo genera src/audio; Phaser no debe abrir otro contexto.
  audio: { noAudio: true },
  scene: [Inicio, Combate],
});

seguirTamano(juego, contenedor);
juego.events.once(Phaser.Core.Events.READY, () => pausarEnVertical(juego));
