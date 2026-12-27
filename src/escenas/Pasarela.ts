import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { sacudir } from '../graficos/efectos';
import { lampara, polvo } from '../graficos/escenario';
import { pieza } from '../graficos/piezas';
import { BALANZA_INICIAL, moverBalanza, type EstadoBalanza } from '../logica/balanza';
import { completar, hecho, toca } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const EJE = { x: 560, y: 365 };
const BRAZO = 225;
/** Inclinación de la balanza, en radianes, con el barril a la derecha. */
const CAIDA = 0.47;
/** Del extremo del brazo a la parte de arriba del plato. */
const PLATO = 42;
const BARRIL_IZQUIERDA = 34;
const AFINADOR_EN_PLATO = -34;
const ARRIBA = 228;

/** Pantalla 4, abajo. Puzle: usar un barril de corcho como contrapeso para subir. */
export class Pasarela extends Exploracion {
  private balanza: EstadoBalanza = BALANZA_INICIAL;
  private viga!: Imagen;
  private platos!: readonly [Imagen, Imagen];
  private barril!: Imagen;
  private inclinacion = CAIDA;
  /** Mientras vuela, el barril no sigue al plato. */
  private barrilEnElAire = false;
  private resuelta = false;

  constructor() {
    super('Pasarela');
  }

  protected override montar(): void {
    // Una vez resuelta, el plato espera abajo para volver a subir.
    this.resuelta = hecho(this.partida, 'balanza');
    this.balanza = this.resuelta ? { barril: 'izquierda', afinador: 'suelo' } : BALANZA_INICIAL;
    this.inclinacion = this.resuelta ? -CAIDA : CAIDA;
    this.barrilEnElAire = false;
    this.limites = [130, 890];
    pieza(this, 0, 0, 'fondo_pasarela');
    for (const x of [330, 740]) lampara(this, x, -60, this.partida.carcoma === 'seQueda');
    this.viga = pieza(this, EJE.x, EJE.y, 'viga');
    this.platos = [pieza(this, 0, 0, 'plato'), pieza(this, 0, 0, 'plato')];
    this.barril = pieza(this, 0, 0, 'barril');
    this.colocar();
    polvo(this);

    const [izquierdo, derecho] = [this.extremo(-1), this.extremo(1)];
    for (const [x, lado] of [
      [izquierdo.x, 'izquierda'],
      [derecho.x, 'derecha'],
    ] as const) {
      this.objeto({
        x,
        y: 370,
        ancho: 190,
        alto: 270,
        desde: () => this.sitioPara(lado),
        alUsar: () => this.tocarPlato(lado),
        con: {
          fuelle: () =>
            this.balanza.barril === lado && !this.resuelta
              ? this.soplarBarril()
              : this.tocarPlato(lado),
        },
      });
    }
    this.objeto({
      x: 66,
      y: 380,
      ancho: 120,
      alto: 240,
      desde: 130,
      alUsar: () => this.salir('izquierda', 'galeria'),
    });
  }

  protected override alEntrar(): void {}

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    if (!toca(this.partida, 'balanza')) return super.dibujosPista(veces);
    const { barril, afinador } = this.balanza;
    return barril === 'izquierda' && afinador === 'suelo' ? ['plato'] : ['fuelle', 'barril'];
  }

  /** Si está en el plato, primero baja de un salto. */
  protected override async caminar(x: number): Promise<boolean> {
    if (this.balanza.afinador === 'plato' && x !== this.afinador.x) {
      this.balanza = moverBalanza(this.balanza, 'bajar').estado;
      await this.actuar(() => this.saltar(this.extremo(-1).x - 110, CAMINO));
      this.companerosAlPaso = true;
    }
    return super.caminar(x);
  }

  private extremo(lado: -1 | 1): { x: number; y: number } {
    return {
      x: EJE.x + Math.cos(this.inclinacion) * BRAZO * lado,
      y: EJE.y + Math.sin(this.inclinacion) * BRAZO * lado,
    };
  }

  /** Coloca cada pieza según la inclinación. */
  private colocar(): void {
    this.viga.rotation = this.inclinacion;
    ([-1, 1] as const).forEach((lado, i) => {
      const { x, y } = this.extremo(lado);
      this.platos[i]!.setPosition(x, y);
    });
    if (!this.barrilEnElAire) {
      const { x, y } = this.sitioBarril();
      this.barril.setPosition(x, y);
    }
    if (this.balanza.afinador === 'plato') {
      const { x, y } = this.extremo(-1);
      this.afinador.setPosition(x + AFINADOR_EN_PLATO, y - PLATO);
    }
  }

  private sitioBarril(): { x: number; y: number } {
    const aLaIzquierda = this.balanza.barril === 'izquierda';
    const { x, y } = this.extremo(aLaIzquierda ? -1 : 1);
    return { x: x + (aLaIzquierda ? BARRIL_IZQUIERDA : 0), y: y - PLATO };
  }

  /** Para soplar el barril hay que ponerse del lado contrario al que debe ir. */
  private sitioPara(lado: 'izquierda' | 'derecha'): number | null {
    if (this.balanza.afinador === 'plato') return null;
    return lado === 'izquierda' || this.resuelta ? 236 : 890;
  }

  private async tocarPlato(lado: 'izquierda' | 'derecha'): Promise<void> {
    if (this.balanza.afinador === 'plato') {
      this.pensar(this.dibujosPista(0), 1800);
      return;
    }
    if (lado === 'derecha' && !this.resuelta) {
      // Un barril demasiado pesado para empujarlo a mano.
      this.afinador.actuar();
      sonido.efecto('golpeSeco');
      if (this.balanza.barril === 'derecha') {
        this.tweens.add({ targets: this.barril, angle: 3, duration: 90, yoyo: true, repeat: 1 });
      }
      await this.esperar(420);
      return;
    }
    const { estado, efecto } = moverBalanza(this.balanza, 'subir');
    if (efecto === 'alto') {
      await this.saltar(this.afinador.x, CAMINO);
      sonido.efecto('fallo');
      return;
    }
    this.companerosAlPaso = false;
    const { x, y } = this.extremo(-1);
    await this.saltar(x + AFINADOR_EN_PLATO, y - PLATO);
    sonido.efecto('golpeSeco');
    this.balanza = estado;
    this.afinador.mirarA(this.barril.x);
    if (!this.resuelta) return;
    this.empunar('fuelle');
    await this.esperar(200);
    await this.soplarBarril();
  }

  private async soplarBarril(): Promise<void> {
    this.afinador.mirarA(this.barril.x);
    await this.soplar();
    const { estado, efecto } = moverBalanza(this.balanza, 'soplar');
    this.balanza = estado;
    await this.volcar();
    if (efecto === 'elevado') await this.subir();
  }

  /** El barril vuela al otro plato y la balanza cae hacia ese lado. */
  private async volcar(): Promise<void> {
    const destino = this.balanza.barril === 'derecha' ? CAIDA : -CAIDA;
    const antes = { x: this.barril.x, y: this.barril.y };
    const { x, y } = this.sitioBarril();
    this.barrilEnElAire = true;
    await this.contar(700, (t) => {
      this.barril
        .setPosition(antes.x + (x - antes.x) * t, antes.y + (y - antes.y) * t - 170 * Math.sin(Math.PI * t))
        .setAngle((x > antes.x ? 360 : -360) * t);
    });
    this.barril.setAngle(0);
    this.barrilEnElAire = false;
    sonido.efecto('porton');
    const desde = this.inclinacion;
    await this.contar(
      650,
      (t) => {
        this.inclinacion = desde + (destino - desde) * t;
        this.colocar();
      },
      'Bounce.out',
    );
    sacudir(this, 140, 0.004);
  }

  /** Desde el plato pasa a la pasarela de arriba y sale por la derecha. */
  private async subir(): Promise<void> {
    this.progresar(completar(this.partida, 'balanza'));
    sonido.efecto('victoria');
    this.balanza = { ...this.balanza, afinador: 'suelo' };
    for (const companero of this.companeros) {
      // Sube flotando, hinchado como un globo.
      companero.mostrar('inflarse');
      this.tweens.add({ targets: companero, y: ARRIBA - 8, duration: 1100, ease: 'Sine.inOut' });
    }
    await this.esperar(this.companeros.length ? 1150 : 500);
    for (const companero of this.companeros) companero.mostrar('afinada');
    this.afinador.setY(ARRIBA);
    await this.salir('derecha', 'puente');
  }

  private async saltar(x: number, y: number): Promise<void> {
    const antes = { x: this.afinador.x, y: this.afinador.y };
    this.afinador.mirarA(x);
    await this.contar(480, (t) => {
      this.afinador.setPosition(
        antes.x + (x - antes.x) * t,
        antes.y + (y - antes.y) * t - 90 * Math.sin(Math.PI * t),
      );
    });
  }

  private contar(duration: number, paso: (t: number) => void, ease = 'Linear'): Promise<void> {
    return new Promise((seguir) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration,
        ease,
        onUpdate: (tween) => paso(tween.getValue() ?? 1),
        onComplete: () => {
          paso(1);
          seguir();
        },
      });
    });
  }
}
