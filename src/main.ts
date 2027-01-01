import * as Phaser from 'phaser';
import { sonido } from './audio/sonido';
import { Calle } from './escenas/Calle';
import { Camara } from './escenas/Camara';
import { Carga } from './escenas/Carga';
import { Cine } from './escenas/Cine';
import { Columnas } from './escenas/Columnas';
import { CombateBostezo } from './escenas/CombateBostezo';
import { CombateCarcoma } from './escenas/CombateCarcoma';
import { CombateGuardiana } from './escenas/CombateGuardiana';
import { CombatePolillas } from './escenas/CombatePolillas';
import { CombateTrompeton } from './escenas/CombateTrompeton';
import { CombateZancuda } from './escenas/CombateZancuda';
import { Curtiduria } from './escenas/Curtiduria';
import { Desvan } from './escenas/Desvan';
import { Entonadores } from './escenas/Entonadores';
import { Galeria } from './escenas/Galeria';
import { Garganta } from './escenas/Garganta';
import { Inicio } from './escenas/Inicio';
import { Llegada } from './escenas/Llegada';
import { Mina } from './escenas/Mina';
import { Muralla } from './escenas/Muralla';
import { Banda } from './escenas/Banda';
import { Palomar } from './escenas/Palomar';
import { Patio } from './escenas/Patio';
import { Bastion } from './escenas/Bastion';
import { Torre } from './escenas/Torre';
import { Fundicion } from './escenas/Fundicion';
import { Pasarela } from './escenas/Pasarela';
import { Libreta } from './escenas/Libreta';
import { aplicarVolumen, Pausa } from './escenas/Pausa';
import { Plaza } from './escenas/Plaza';
import { Pozo } from './escenas/Pozo';
import { Puente } from './escenas/Puente';
import { Sotano } from './escenas/Sotano';
import { Taller } from './escenas/Taller';
import { Tejados } from './escenas/Tejados';
import { ALTO, ANCHO, DENSIDAD, IMAGENES } from './graficos/piezas';
import { remediarAverias } from './movil/averias';
import {
  acompasar,
  bloquearGestosDelNavegador,
  llenarPantalla,
  pausarEnVertical,
  puedeLlenarPantalla,
  seguirTamano,
} from './movil/pantalla';
import { jugarSinConexion } from './movil/red';
import './estilos.css';

const contenedor = document.querySelector<HTMLElement>('#juego');
if (!contenedor) throw new Error('Falta #juego en index.html');

bloquearGestosDelNavegador();
// En vertical, tocar el icono de girar pone el juego en horizontal si el móvil lo permite.
document.querySelector('#girar')?.addEventListener('click', () => {
  if (puedeLlenarPantalla()) llenarPantalla();
});
aplicarVolumen();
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
    Cine,
    Llegada,
    Calle,
    Taller,
    Galeria,
    Sotano,
    Tejados,
    Desvan,
    Pasarela,
    Puente,
    Camara,
    Pozo,
    Plaza,
    Curtiduria,
    Entonadores,
    Mina,
    Garganta,
    Columnas,
    Muralla,
    Patio,
    Banda,
    Palomar,
    Fundicion,
    Torre,
    Bastion,
    CombateCarcoma,
    CombateZancuda,
    CombateGuardiana,
    CombatePolillas,
    CombateBostezo,
    CombateTrompeton,
    Pausa,
    Libreta,
  ],
});

acompasar(juego);
seguirTamano(juego, contenedor);
juego.events.once(Phaser.Core.Events.READY, () => {
  pausarEnVertical(juego);
  remediarAverias(juego);
  void jugarSinConexion(IMAGENES);
});
// Solo en desarrollo: las pruebas en navegador necesitan llegar a la escena.
if (import.meta.env.DEV) Object.assign(window, { juego });
