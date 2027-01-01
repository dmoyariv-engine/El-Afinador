import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { Boton } from '../graficos/Boton';
import { Interruptor, Volumen } from '../graficos/controles';
import { escribir } from '../graficos/letra';
import { ALTO, ANCHO, encuadrar, pieza, traerGrupo } from '../graficos/piezas';
import { ajustes, cambiarAjustes, VOLUMEN_MAXIMO } from '../movil/ajustes';

export interface DatosPausa {
  /** Escena que se queda parada debajo. */
  readonly desde: string;
  /** Desde el menú solo son los ajustes: no hay partida que dejar. */
  readonly enMenu?: boolean;
  /** Lo que hay que conseguir en la escena de debajo, para recordarlo. */
  readonly nota?: string | undefined;
}

const COLUMNA = { texto: 262, control: 812 };

/** Pausa y ajustes. Se abre encima de cualquier pantalla. */
export class Pausa extends Phaser.Scene {
  private desde = '';
  private enMenu = false;
  private nota = '';

  constructor() {
    super('Pausa');
  }

  init({ desde, enMenu, nota }: DatosPausa): void {
    this.desde = desde;
    this.enMenu = enMenu ?? false;
    this.nota = nota ?? '';
  }

  create(): void {
    encuadrar(this);
    this.scene.bringToTop();
    this.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.7);
    const panel = pieza(this, 640, 352, 'panel');
    this.tweens.add({ targets: panel, y: { from: 330, to: 352 }, duration: 260, ease: 'Back.out' });
    escribir(this, ANCHO / 2, 30, this.nota, { tamano: 32 });
    pieza(this, 640, 108, this.enMenu ? 'texto_ajustes' : 'texto_pausa');

    const { musica, efectos, vibracion, menosMovimiento } = ajustes();
    pieza(this, COLUMNA.texto, 208, 'texto_musica');
    new Volumen(this, COLUMNA.control, 208, musica, (valor) => {
      cambiarAjustes({ musica: valor });
      aplicarVolumen();
    });
    pieza(this, COLUMNA.texto, 300, 'texto_efectos');
    new Volumen(this, COLUMNA.control, 300, efectos, (valor) => {
      cambiarAjustes({ efectos: valor });
      aplicarVolumen();
      sonido.efecto('acierto');
    });
    pieza(this, COLUMNA.texto, 392, 'texto_vibracion');
    new Interruptor(this, COLUMNA.control, 392, vibracion, (si) => {
      cambiarAjustes({ vibracion: si });
      if (si) navigator.vibrate?.(40);
    });
    pieza(this, COLUMNA.texto, 484, 'texto_movimiento');
    new Interruptor(this, COLUMNA.control, 484, menosMovimiento, (si) =>
      cambiarAjustes({ menosMovimiento: si }),
    );

    if (this.enMenu) {
      new Boton(this, 640, 612, { icono: 'si', alPulsar: () => this.seguir() });
      return;
    }
    new Boton(this, 520, 612, { icono: 'jugar', escala: 0.72, alPulsar: () => this.seguir() });
    pieza(this, 520, 690, 'texto_continuar');
    new Boton(this, 760, 612, { icono: 'casa', alPulsar: () => this.salir() });
    pieza(this, 760, 690, 'texto_salir');
  }

  private seguir(): void {
    sonido.efecto('boton');
    this.scene.stop();
    this.scene.resume(this.desde);
  }

  /** La partida ya está guardada: se guarda en cada paso. */
  private salir(): void {
    sonido.efecto('boton');
    this.scene.stop(this.desde);
    this.scene.start('Inicio');
  }
}

export function aplicarVolumen(): void {
  const { musica, efectos } = ajustes();
  // El oído nota más los cambios abajo que arriba.
  const curva = (valor: number): number => (valor / VOLUMEN_MAXIMO) ** 1.6;
  sonido.volumen({ musica: curva(musica), efectos: curva(efectos) });
}

/** Botón de pausa, siempre en la misma esquina. */
export function ponerPausa(scene: Phaser.Scene, nota?: string): Boton {
  return new Boton(scene, 1222, 58, {
    icono: 'pausa',
    lado: 104,
    escala: 0.6,
    alPulsar: () => abrirPausa(scene, false, nota),
  })
    .fijar()
    .setDepth(1);
}

export function abrirPausa(scene: Phaser.Scene, enMenu = false, nota?: string): void {
  sonido.efecto('boton');
  void traerGrupo(scene, 'menu').then(() => {
    scene.scene.pause();
    scene.scene.launch('Pausa', { desde: scene.scene.key, enMenu, nota } satisfies DatosPausa);
  });
}
