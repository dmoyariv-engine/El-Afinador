import * as Phaser from 'phaser';
import { sonido } from './audio/sonido';
import { Carga } from './escenas/Carga';
import { Combate } from './escenas/Combate';
import { Galeria } from './escenas/Galeria';
import { Llegada } from './escenas/Llegada';
import { Pasarela } from './escenas/Pasarela';
import { Puente } from './escenas/Puente';
import { Taller } from './escenas/Taller';
import { Inicio } from './escenas/Inicio';
import { ALTO, ANCHO, DENSIDAD } from './graficos/piezas';
import { bloquearGestosDelNavegador, pausarEnVertical, seguirTamano } from './movil/pantalla';
import './estilos.css';

const contenedor = document.querySelector<HTMLElement>('#juego');
if (!contenedor) throw new Error('Falta #juego en index.html');

bloquearGestosDelNavegador();
sonido.activarConToque();

const juego = new Phaser.Game({
  type: Phaser.AUTO,
  parent: contenedor,
  width: ANCHO * DENSIDAD,
  height: ALTO * DENSIDAD,
  backgroundColor: '#14100d',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // El sonido lo genera src/audio; Phaser no debe abrir otro contexto.
  audio: { noAudio: true },
  scene: [Carga, Inicio, Llegada, Taller, Galeria, Pasarela, Puente, Combate],
});

seguirTamano(juego, contenedor);
juego.events.once(Phaser.Core.Events.READY, () => pausarEnVertical(juego));
