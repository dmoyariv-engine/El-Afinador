import * as Phaser from 'phaser';
import type { Respuesta } from '../datos/gestos';
import type { Recurso } from '../datos/objetos';
import { cambiarPieza, fijar, pieza } from './piezas';
import { zonaTactil } from './zona';

export type Icono =
  | Respuesta
  | Recurso
  | 'escuchar'
  | 'palmada'
  | 'bostezar'
  | 'esperar'
  | 'jugar'
  | 'mapa'
  | 'libreta'
  | 'pausa'
  | 'ajustes'
  | 'recuerdos'
  | 'nueva'
  | 'casa'
  | 'cerrar'
  | 'si'
  | 'mas'
  | 'menos'
  | 'pantalla'
  | 'saltar';

interface Opciones {
  readonly icono: Icono;
  readonly lado?: number;
  /** Tamaño del dibujo respecto al original. */
  readonly escala?: number;
  readonly alPulsar: () => void;
}

/** Botón táctil redondo. Actúa al levantar el dedo dentro de él. */
export class Boton extends Phaser.GameObjects.Container {
  private readonly placa: Phaser.GameObjects.Image;
  private readonly zona: Phaser.GameObjects.Zone;
  private activo = true;

  constructor(scene: Phaser.Scene, x: number, y: number, opciones: Opciones) {
    super(scene, x, y);
    const lado = opciones.lado ?? 140;
    const escala = opciones.escala ?? 1;
    this.setScale(escala);
    this.placa = pieza(scene, 0, 0, `boton_${opciones.icono}`);
    this.add(this.placa);
    scene.add.existing(this);

    const zona = zonaTactil(scene, x, y, lado);
    this.zona = zona;
    this.once(Phaser.GameObjects.Events.DESTROY, () => zona.destroy());
    let apoyado = false;
    const soltar = (): void => {
      apoyado = false;
      this.setScale(escala);
    };
    zona.on(Phaser.Input.Events.POINTER_DOWN, () => {
      if (!this.activo) return;
      apoyado = true;
      this.setScale(escala * 0.9);
    });
    zona.on(Phaser.Input.Events.POINTER_OUT, soltar);
    zona.on(Phaser.Input.Events.POINTER_UP, () => {
      const pulsado = apoyado && this.activo;
      soltar();
      if (pulsado) opciones.alPulsar();
    });
  }

  cambiarIcono(icono: Icono): void {
    cambiarPieza(this.placa, `boton_${icono}`);
  }

  /** Un botón oculto tampoco se puede tocar. */
  override setVisible(visible: boolean): this {
    this.zona?.setVisible(visible);
    if (this.zona?.input) this.zona.input.enabled = visible;
    return super.setVisible(visible);
  }

  /** La zona táctil va siempre a la misma altura que el dibujo. */
  override setDepth(valor: number): this {
    this.zona.setDepth(valor);
    return super.setDepth(valor);
  }

  /** Se queda en su sitio de la pantalla aunque la cámara se mueva. */
  fijar(): this {
    fijar(this);
    fijar(this.zona);
    return this;
  }

  /** Dónde se ve en el escenario un botón fijo, para poder señalarlo. */
  get sitio(): { readonly x: number; readonly y: number } {
    const { scrollX, scrollY } = this.scene.cameras.main;
    return { x: this.x + scrollX, y: this.y + scrollY };
  }

  /** Es nuevo: late hasta que se toca. */
  latir(): void {
    const { scale } = this;
    const { tweens } = this.scene;
    tweens.add({
      targets: this,
      scale: { from: scale, to: scale * 1.12 },
      duration: 420,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.once(Phaser.GameObjects.Events.DESTROY, () => tweens.killTweensOf(this));
  }

  activar(activo: boolean): void {
    this.activo = activo;
    // Se apaga como una pieza sin luz; así no se transparenta el suelo.
    this.placa.setTint(activo ? 0xffffff : 0x5c5248);
  }
}
