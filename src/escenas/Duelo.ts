import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Pantalla } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Herramienta } from '../datos/herramientas';
import type { Ademan } from '../graficos/ademanes';
import type { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { Mano } from '../graficos/Mano';
import { Marcador } from '../graficos/Marcador';
import { cargarFondos, COLOR, DENSIDAD, encuadrar, pieza } from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import { afinacion, completar, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';
import { ESCENA } from './nombres';
import { ponerPausa } from './Pausa';

export interface DatosDuelo {
  readonly partida: Partida;
}

/** Nombre de la escena de cada combate. */
export const DUELO: Record<IdCriatura, string> = {
  carcoma: 'CombateCarcoma',
  zancuda: 'CombateZancuda',
  guardiana: 'CombateGuardiana',
  polillas: 'CombatePolillas',
  bostezo: 'CombateBostezo',
};

/** Lo que hace el afinador mientras se piensa la jugada: gestos cortos y casi sin ruido. */
const PENSANDO: readonly Ademan[] = ['gorro', 'mazo', 'rascarse', 'mirar'];
const PIENSA_TRAS = 7000;
const TIC = 500;

/** Lo común a todos los combates: temple, acciones, herramientas, ayuda y salida. */
export abstract class Duelo extends Phaser.Scene {
  protected partida!: Partida;
  protected afinador!: Afinador;
  protected mano!: Mano;
  protected temple!: Marcador;
  protected acciones!: Marcador;
  protected ocupado = true;
  private utiles: readonly { readonly boton: Boton; readonly herramienta: Herramienta }[] = [];

  constructor(
    private readonly criatura: IdCriatura,
    private readonly pantalla: Pantalla,
    private readonly fondo: Parameters<typeof cargarFondos>[1][number],
  ) {
    super(DUELO[criatura]);
  }

  init({ partida }: DatosDuelo): void {
    this.partida = partida;
    this.utiles = [];
    this.ocupado = true;
  }

  preload(): void {
    cargarFondos(this, [this.fondo]);
  }

  create(): void {
    encuadrar(this);
    this.montar();
    this.mano = new Mano(this);
    ponerPausa(this);
    // Cuanto más afinado está el barrio, menos rota suena la música de fondo.
    sonido.musica(afinacion(this.partida));
    this.cameras.main.fadeIn(300, 20, 16, 13);
    void this.empezar();
    this.entretener();
  }

  /** Si se tarda en decidir, el afinador se entretiene. Cualquier jugada lo interrumpe. */
  private entretener(): void {
    let quieto = 0;
    let ultimo: Ademan | null = null;
    this.input.on(Phaser.Input.Events.POINTER_DOWN, () => (quieto = 0));
    this.time.addEvent({
      delay: TIC,
      loop: true,
      callback: () => {
        quieto = this.ocupado || this.afinador.distraido ? 0 : quieto + TIC;
        if (quieto < PIENSA_TRAS) return;
        quieto = 0;
        ultimo = Phaser.Utils.Array.GetRandom(PENSANDO.filter((ademan) => ademan !== ultimo));
        void this.afinador.hacer(ultimo);
      },
    });
  }

  /** Dibuja el tablero y sus botones. */
  protected abstract montar(): void;

  /** Primer turno, con todo ya en pantalla. */
  protected abstract empezar(): Promise<void> | void;

  /** Clavijas de temple, arriba a la izquierda. */
  protected ponerTemple(total: number): void {
    pieza(this, 160, 41, 'liston');
    this.temple = new Marcador(this, 160, 48, 'temple', total);
    this.temple.poner(total);
  }

  /** Un botón por herramienta, en filas. Las repetidas se gastan una a una. */
  protected ponerUtiles(
    herramientas: readonly Herramienta[],
    x: number,
    y: number,
    alPulsar: (herramienta: Herramienta) => void,
    porFila = Infinity,
  ): void {
    this.utiles = herramientas.map((herramienta, i) => ({
      herramienta,
      boton: new Boton(this, x + (i % porFila) * 118, y + Math.floor(i / porFila) * 114, {
        icono: herramienta,
        lado: 112,
        escala: 0.7,
        alPulsar: () => alPulsar(herramienta),
      }),
    }));
  }

  /** Enciende tantos botones como usos quedan, y solo si ahora se pueden usar. */
  protected activarUtiles(
    quedan: readonly Herramienta[],
    puede: (herramienta: Herramienta) => boolean,
  ): void {
    const sobran = [...quedan];
    for (const { boton, herramienta } of this.utiles) {
      const sitio = sobran.indexOf(herramienta);
      if (sitio >= 0) sobran.splice(sitio, 1);
      boton.setVisible(sitio >= 0).activar(sitio >= 0 && puede(herramienta));
    }
  }

  /** Tocar al afinador enseña la siguiente jugada. */
  protected ponerAyuda(ancho: number, alto: number, alPedir: () => void): Phaser.GameObjects.Zone {
    return zonaTactil(this, 0, 0, ancho, alto).on(Phaser.Input.Events.POINTER_UP, () => {
      if (this.ocupado) return;
      sonido.efecto('boton');
      alPedir();
    });
  }

  /** La herramienta sale, suena y se guarda. */
  protected async animarUtil(herramienta: Herramienta, x: number, y: number): Promise<void> {
    const util = pieza(this, x, y, herramienta).setScale(0).setDepth(5);
    this.tweens.add({ targets: util, scale: 1.5 / DENSIDAD, duration: 240, ease: 'Back.out' });
    await this.esperar(260);
    sonido.efecto(herramienta === 'diapason' ? 'diapason' : 'soplido');
    if (herramienta === 'diapason') {
      this.tweens.add({ targets: util, x: x + 4, duration: 30, yoyo: true, repeat: 12 });
      this.onda(x, y, COLOR.crema);
    } else {
      this.tweens.add({ targets: util, scaleY: 0.7 / DENSIDAD, duration: 150, yoyo: true });
    }
    await this.esperar(420);
    this.tweens.add({ targets: util, alpha: 0, duration: 250, onComplete: () => util.destroy() });
  }

  /** Bocanadas de aire de un punto a otro. */
  protected soplar(desde: { x: number; y: number }, hasta: { x: number; y: number }): void {
    for (let i = 0; i < 5; i++) {
      const aire = pieza(this, desde.x, desde.y, 'vapor').setDepth(5);
      this.tweens.add({
        targets: aire,
        x: hasta.x + (i - 2) * 26,
        y: hasta.y,
        scale: 2.2 / DENSIDAD,
        alpha: 0,
        delay: i * 60,
        duration: 520,
        onComplete: () => aire.destroy(),
      });
    }
  }

  protected onda(x: number, y: number, color = COLOR.luz): void {
    const circulo = this.add.circle(x, y, 60).setStrokeStyle(9, color).setDepth(4);
    this.tweens.add({
      targets: circulo,
      scale: 3.4,
      alpha: 0,
      duration: 650,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  protected async ganado(): Promise<void> {
    this.partida = completar(this.partida, this.criatura);
    guardarPartida(this.partida);
    await this.volver();
  }

  protected async perdido(): Promise<void> {
    this.afinador.caer();
    sonido.efecto('derrota');
    await this.esperar(900);
    await this.volver();
  }

  private async volver(): Promise<void> {
    this.cameras.main.fadeOut(600, 20, 16, 13);
    await this.esperar(650);
    this.scene.start(ESCENA[this.pantalla], { partida: this.partida, por: 'dentro' });
  }

  protected esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }
}
