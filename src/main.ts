import * as Phaser from 'phaser';
import { sonido } from './audio/sonido';
import { Camara } from './escenas/Camara';
import { Carga } from './escenas/Carga';
import { Combate } from './escenas/Combate';
import { Desvan } from './escenas/Desvan';
import { Final } from './escenas/Final';
import { Galeria } from './escenas/Galeria';
import { Llegada } from './escenas/Llegada';
import { Pasarela } from './escenas/Pasarela';
import { Puente } from './escenas/Puente';
import { Sotano } from './escenas/Sotano';
import { Taller } from './escenas/Taller';
import { Inicio } from './escenas/Inicio';
import { ALTO, ANCHO, DENSIDAD } from './graficos/piezas';
import { hayQueCallar } from './movil/guardado';
import { bloquearGestosDelNavegador, pausarEnVertical, seguirTamano } from './movil/pantalla';
import './estilos.css';

const contenedor = document.querySelector<HTMLElement>('#juego');
if (!contenedor) throw new Error('Falta #juego en index.html');

bloquearGestosDelNavegador();
sonido.silenciar(hayQueCallar());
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
  scene: [
    Carga,
    Inicio,
    Llegada,
    Taller,
    Galeria,
    Sotano,
    Desvan,
    Pasarela,
    Puente,
    Camara,
    Combate,
    Final,
  ],
});

seguirTamano(juego, contenedor);
juego.events.once(Phaser.Core.Events.READY, () => pausarEnVertical(juego));
