import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { elegirAdeman, type Ademan } from '../graficos/ademanes';
import { Afinador } from '../graficos/Afinador';
import { Boton, type Icono } from '../graficos/Boton';
import {
  ALTO,
  ANCHO,
  cargarFondos,
  cargarGrupos,
  DENSIDAD,
  encuadrar,
  type NombrePieza,
  particulas,
  pieza,
} from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import { afinacion, barrio, hecho, nuevaPartida, type Partida } from '../logica/partida';
import { ajustes } from '../movil/ajustes';
import { cargarPartida, RECUERDOS, recuerdosVistos, type Recuerdo } from '../movil/guardado';
import { llenarPantalla, puedeLlenarPantalla } from '../movil/pantalla';
import { verCine } from './Cine';
import type { Llegada } from './Exploracion';
import { ESCENA } from './nombres';
import { abrirPausa } from './Pausa';

const PIE = 104;
const RECUERDOS_POR_FILA = 3;
/** Cada cuánto hace algo el afinador mientras se elige. */
const ENTRE_ADEMANES = 5200;

/** Tamaño de cada recuerdo en el álbum. */
const RECUERDO = 0.82;

/** Menú de inicio, con la ciudad detrás tan encendida como la deje la partida. */
export class Inicio extends Phaser.Scene {
  private panel: Phaser.GameObjects.GameObject[] = [];

  constructor() {
    super('Inicio');
  }

  preload(): void {
    cargarGrupos(this, ['menu']);
    cargarFondos(this, ['fondo_ciudad', 'ciudad_luces_a', 'ciudad_luces_b', 'ciudad_luces_c']);
  }

  create(): void {
    encuadrar(this);
    const guardada = cargarPartida();
    this.montarCiudad(guardada);
    // El rótulo cuelga del techo y se balancea desde allí.
    const rotulo = this.add.container(640, 0, [pieza(this, 0, 168, 'rotulo')]);
    this.tweens.add({
      targets: rotulo,
      angle: { from: -0.8, to: 0.8 },
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    const afinador = new Afinador(this, 236, 640).setScale(1.5);
    let ultimo: Ademan | null = null;
    this.time.addEvent({
      delay: ENTRE_ADEMANES,
      loop: true,
      callback: () => {
        ultimo = elegirAdeman(0, ultimo, true);
        void afinador.hacer(ultimo);
      },
    });

    if (guardada) {
      this.poner(640, 404, 'jugar', 'texto_continuar', 1, () => this.seguir(guardada));
      this.poner(900, 420, 'nueva', 'texto_nueva', 0.86, () => this.preguntar());
    } else {
      this.poner(640, 404, 'jugar', 'texto_jugar', 1, () => this.empezar());
    }
    this.poner(1040, 612, 'recuerdos', 'texto_recuerdos', 0.66, () => this.abrirRecuerdos());
    this.poner(1190, 612, 'ajustes', 'texto_ajustes_pie', 0.66, () => abrirPausa(this, true));
    this.ponerPantallaCompleta();
    sonido.musica(guardada ? afinacion(guardada) : 0, guardada ? barrio(guardada) : 0);
    sonido.ambiente('llegada');
    this.cameras.main.fadeIn(350, 20, 16, 13);
  }

  private ponerPantallaCompleta(): void {
    const boton = new Boton(this, 1190, 92, {
      icono: 'pantalla',
      lado: 120,
      escala: 0.66,
      alPulsar: llenarPantalla,
    });
    const actualizar = (): void => void boton.setVisible(puedeLlenarPantalla());
    actualizar();
    document.addEventListener('fullscreenchange', actualizar);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      document.removeEventListener('fullscreenchange', actualizar),
    );
  }

  private montarCiudad(partida: Partida | null): void {
    const luces: Phaser.GameObjects.Image[] = [];
    const capa = this.add.container(0, 0, [pieza(this, 0, 0, 'fondo_ciudad')]);
    // Cada parte de la ciudad se enciende con lo que se ha arreglado.
    const encendidas = [
      partida?.carcoma,
      partida?.vapor,
      partida && hecho(partida, 'registro'),
    ].filter(Boolean).length;
    for (const parte of (['a', 'b', 'c'] as const).slice(0, encendidas)) {
      luces.push(pieza(this, 0, 0, `ciudad_luces_${parte}`));
    }
    capa.add(luces);
    capa.setScale(1.08).setPosition(-52, -30);
    if (!ajustes().menosMovimiento) {
      this.tweens.add({
        targets: capa,
        x: -16,
        duration: 14000,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    }
    this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, encendidas ? 0.24 : 0.42);
    particulas(this, 0, 0, 'destello', {
      x: { min: 100, max: 1180 },
      y: { min: 60, max: 700 },
      lifespan: 5200,
      frequency: 160,
      speedX: { min: 4, max: 14 },
      speedY: { min: -12, max: 4 },
      scale: { min: 0.025 / DENSIDAD, max: 0.08 / DENSIDAD },
      alpha: { values: [0, 0.9, 0] },
      tint: 0xffe9b8,
      advance: 5200,
    });
  }

  /** Botón con su nombre debajo. */
  private poner(
    x: number,
    y: number,
    icono: Icono,
    texto: NombrePieza,
    escala: number,
    alPulsar: () => void,
  ): void {
    new Boton(this, x, y, { icono, lado: 150 * Math.max(escala, 0.8), escala, alPulsar });
    pieza(this, x, y + PIE * escala, texto).setScale(Math.max(escala, 0.82) / DENSIDAD);
  }

  private seguir(partida: Partida): void {
    sonido.efecto('boton');
    this.scene.start(ESCENA[partida.pantalla], { partida, por: 'dentro' } satisfies Llegada);
  }

  /** La partida anterior no se borra hasta que la nueva avanza. */
  private empezar(): void {
    sonido.efecto('boton');
    const partida = nuevaPartida();
    this.irAlCine('origen', partida, ESCENA.llegada, { partida } satisfies Llegada);
  }

  private irAlCine(
    recuerdo: Recuerdo,
    partida: Partida | null,
    escena: string,
    datos?: object,
  ): void {
    this.input.enabled = false;
    this.cameras.main.fadeOut(400, 13, 8, 5);
    this.time.delayedCall(430, () =>
      verCine(this, { recuerdo, partida, luego: { escena, ...(datos ? { datos } : {}) } }),
    );
  }

  private preguntar(): void {
    sonido.efecto('boton');
    const cerrar = this.abrirPanel('texto_borrar', 250);
    this.dentroDelPanel([
      new Boton(this, 520, 420, { icono: 'cerrar', alPulsar: () => cerrar() }),
      new Boton(this, 760, 420, { icono: 'si', alPulsar: () => this.empezar() }),
    ]);
  }

  /** Las cinemáticas ya vistas se pueden repetir; el resto está tapado con fieltro. */
  private abrirRecuerdos(): void {
    sonido.efecto('boton');
    const vistos = recuerdosVistos();
    const cerrar = this.abrirPanel('texto_recuerdos_titulo', 118);
    RECUERDOS.forEach((recuerdo, i) => {
      const fila = Math.floor(i / RECUERDOS_POR_FILA);
      const enFila = Math.min(RECUERDOS_POR_FILA, RECUERDOS.length - fila * RECUERDOS_POR_FILA);
      const x = 640 + ((i % RECUERDOS_POR_FILA) - (enFila - 1) / 2) * 246;
      const y = 236 + fila * 142;
      const visto = vistos.includes(recuerdo);
      const lamina = pieza(this, x, y, visto ? `recuerdo_${recuerdo}` : 'recuerdo_tapado');
      this.panel.push(lamina.setScale(RECUERDO / DENSIDAD).setDepth(3));
      if (!visto) return;
      const marco = this.add
        .rectangle(x, y, 254 * RECUERDO, 150 * RECUERDO)
        .setStrokeStyle(5, 0x1a0f07)
        .setDepth(3);
      const zona = zonaTactil(this, x, y, 230, 136)
        .setDepth(3)
        .once(Phaser.Input.Events.POINTER_UP, () => {
          sonido.efecto('boton');
          this.irAlCine(recuerdo, cargarPartida(), 'Inicio');
        });
      this.panel.push(marco, zona);
    });
    this.dentroDelPanel([
      new Boton(this, 936, 596, { icono: 'cerrar', escala: 0.7, alPulsar: () => cerrar() }),
    ]);
  }

  /** Tablón por encima del menú. Devuelve cómo cerrarlo. */
  private abrirPanel(titulo: NombrePieza, y: number): () => void {
    this.panel = [
      this.add
        .rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.7)
        .setDepth(2)
        .setInteractive(),
      pieza(this, 640, 352, 'panel').setDepth(2),
      pieza(this, 640, y, titulo).setDepth(2),
    ];
    return () => {
      sonido.efecto('boton');
      for (const objeto of this.panel) objeto.destroy();
      this.panel = [];
    };
  }

  private dentroDelPanel(botones: readonly Boton[]): void {
    for (const boton of botones) this.panel.push(boton.setDepth(3));
  }
}
