import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { elegir } from '../graficos/Eleccion';
import { cambiarPieza, DENSIDAD, pieza, resplandor, type NombrePieza } from '../graficos/piezas';
import { afinarLengueta } from '../graficos/toque';
import {
  fundida,
  iniciarColada,
  moverColada,
  planColada,
  type AccionColada,
  type EstadoColada,
  type Metal,
  type Salida,
} from '../logica/colada';
import {
  completar,
  decidir,
  hecho,
  herramientas,
  tiene,
  toca,
  tocaDecidir,
  viajan,
} from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;
type Punto = readonly [x: number, y: number];

const HORNO = { x: 198, y: 462 };
const PALETAS: readonly Punto[] = [
  [560, 196],
  [720, 196],
  [480, 286],
  [640, 286],
  [800, 286],
  [560, 376],
  [720, 376],
];
const BOCAS: Record<Metal, Punto> = { cobre: [560, 116], estano: [720, 116] };
const CAZOS: Record<Metal, { readonly x: number; readonly y: number; readonly lado: 1 | -1 }> = {
  cobre: { x: 478, y: 96, lado: 1 },
  estano: { x: 802, y: 96, lado: -1 },
};
const MOLDE = { x: 640, y: 520 };
const CUBETAS = { izquierda: 446, derecha: 834, y: 474 };
/** Lo que baja el metal por el canal de las sobras, según la paleta de la que sale. */
const SOBRAS: { readonly [paleta: number]: readonly Punto[] } = {
  2: [
    [446, 330],
    [446, 478],
  ],
  4: [
    [834, 330],
    [834, 478],
  ],
  5: [
    [446, 436],
    [446, 478],
  ],
  6: [
    [834, 436],
    [834, 478],
  ],
};
const COLOR_DE: Record<Metal, number> = { cobre: 0xff9a4a, estano: 0xe2f0f4 };
const BANCO = { x: 1072, y: 424 };
const ESCALA_X = 1228;
/** Desde dónde tira de las cadenas de los cazos, sin tapar la tabla. */
const PUESTO = 330;

/**
 * La fundición. Primero hay que encender el horno y decidir qué se funde. Puzle: el metal baja por una
 * tabla de paletas que cambian de lado al pasar, y al molde tiene que llegar cobre, estaño y cobre. Si
 * Zancuda o Carcoma sujetan una paleta, esa no cambia. Después se afina la lengüeta con el diapasón.
 */
export class Fundicion extends Exploracion {
  private colada: EstadoColada = iniciarColada();
  private paletas!: readonly Imagen[];
  private cazos!: Record<Metal, Imagen>;
  private molde!: Imagen;
  private corriente!: Phaser.GameObjects.Graphics;
  private fuego!: Phaser.GameObjects.Container;
  private lengueta!: Imagen;
  private plomo!: Imagen;
  private sujeta!: Imagen;
  private sujetador: 'zancuda' | 'carcoma' | null = null;

  constructor() {
    super('Fundicion', ['fondo_fundicion']);
  }

  /** Todo listo para volcar. */
  private get colando(): boolean {
    return toca(this.partida, 'colada');
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 300;
    this.escala = 1.12;
    this.colada = iniciarColada();
    this.sujetador = null;
    pieza(this, 0, 0, 'fondo_fundicion');
    this.montarFuego();
    this.paletas = PALETAS.map(([x, y], i) =>
      pieza(this, x, y, 'paleta_colada').setFlipX(this.colada.derecha[i]!),
    );
    this.corriente = this.add.graphics();
    const lleno = partida.metal !== null;
    this.cazos = {
      cobre: this.ponerCazo('cobre').setVisible(lleno),
      estano: this.ponerCazo('estano').setVisible(lleno),
    };
    for (const x of [CUBETAS.izquierda, CUBETAS.derecha]) pieza(this, x, CUBETAS.y, 'cubeta');
    this.plomo = pieza(this, CUBETAS.derecha, CUBETAS.y - 6, 'plomada')
      .setScale(0.9 / DENSIDAD)
      .setVisible(toca(partida, 'plomada'));
    this.molde = pieza(this, MOLDE.x, MOLDE.y, 'molde_0').setVisible(this.colando);
    this.lengueta = pieza(this, BANCO.x, BANCO.y, 'tornillo_banco')
      .setScale(0.62 / DENSIDAD)
      .setVisible(hecho(partida, 'colada') && !hecho(partida, 'lengueta'));
    this.sujeta = pieza(this, 0, 0, 'boton_zancuda')
      .setScale(0.32 / DENSIDAD)
      .setVisible(false)
      .setDepth(1);

    this.objeto({
      x: 44,
      y: 380,
      ancho: 96,
      alto: 240,
      desde: 130,
      alUsar: () => this.volverAlPatio(),
      a: 'patio',
      pasa: true,
    });
    this.objeto({
      x: ESCALA_X,
      y: 270,
      ancho: 96,
      alto: 420,
      desde: 1190,
      alUsar: () => this.trepar({ escala: ESCALA_X, pie: 512, travesano: 454 }, 'torre'),
      a: 'torre',
      pasa: true,
    });
    this.objeto({
      x: HORNO.x + 10,
      y: 390,
      ancho: 170,
      alto: 190,
      desde: HORNO.x + 130,
      alUsar: () => this.mirarHorno(),
      con: { farol: () => this.encender(), carcoma: () => this.encender('carcoma') },
    });
    for (const metal of ['cobre', 'estano'] as const) {
      this.objeto({
        x: CAZOS[metal].x,
        y: CAZOS[metal].y + 6,
        ancho: 150,
        alto: 130,
        desde: () => (this.colando ? PUESTO : null),
        alUsar: () => this.volcar(metal),
      });
    }
    PALETAS.forEach(([x, y], i) => {
      this.objeto({
        x,
        y,
        ancho: 88,
        alto: 88,
        desde: null,
        alUsar: () => this.tocarPaleta(i),
        con: {
          zancuda: () => this.sujetar(i, 'zancuda'),
          carcoma: () => this.sujetar(i, 'carcoma'),
        },
      });
    });
    this.objeto({
      x: MOLDE.x,
      y: MOLDE.y,
      ancho: 170,
      alto: 90,
      desde: PUESTO,
      alUsar: () => this.mirarMolde(),
      con: { molde: () => this.mirarMolde() },
    });
    this.objeto({
      x: BANCO.x,
      y: 390,
      ancho: 170,
      alto: 150,
      desde: BANCO.x - 80,
      alUsar: () => this.tocarBanco(),
    });
    this.objeto({
      x: CUBETAS.derecha,
      y: 510,
      ancho: 90,
      alto: 90,
      desde: CUBETAS.derecha + 70,
      alUsar: () => this.mirarCubeta(),
    });
    this.interesa('zancuda', 640, () => this.colando && this.sujetador === null);
    this.interesa('carcoma', 640, () => this.colando && this.sujetador === null);
    this.interesa('carcoma', HORNO.x, () => toca(this.partida, 'horno'));
  }

  private ponerCazo(metal: Metal): Imagen {
    const { x, y, lado } = CAZOS[metal];
    return pieza(this, x, y, metal === 'cobre' ? 'cazo_cobre' : 'cazo_estano').setFlipX(lado < 0);
  }

  private montarFuego(): void {
    const { x, y } = HORNO;
    const llamas = [-52, 0, 48].map((dx, i) => {
      const llama = pieza(this, dx, 0, 'fuego').setScale([1.1, 1.5, 1.2][i]! / DENSIDAD);
      this.tweens.add({
        targets: llama,
        scaleY: llama.scaleY * 1.18,
        duration: 210 + i * 40,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      return llama;
    });
    const luz = resplandor(this, 0, -60, 280, 0xff8a3a).setAlpha(0.6);
    this.tweens.add({ targets: luz, alpha: 0.8, duration: 640, yoyo: true, repeat: -1 });
    this.fuego = this.add
      .container(x, y, [luz, ...llamas])
      .setVisible(hecho(this.partida, 'horno'));
  }

  protected override async alEntrar(): Promise<void> {
    const { partida } = this;
    if (tocaDecidir(partida, 'metal')) return this.elegirMetal();
    if (toca(partida, 'horno')) this.sugerir(HORNO);
    else if (this.colando) this.sugerir(CAZOS.cobre);
    else if (toca(partida, 'lengueta')) this.sugerir({ x: BANCO.x, y: 370 });
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = super.dibujosPista(veces);
    if (!this.colando || veces < 2) return generales;
    const accion = planColada(this.colada)?.[0];
    return accion?.tipo === 'volcar'
      ? ['cazo', accion.metal === 'cobre' ? 'izquierda' : 'derecha']
      : generales;
  }

  protected override siguiente(): { x: number; y: number } | null {
    const { partida } = this;
    if (toca(partida, 'horno')) {
      return this.enMano === 'farol' ? { x: HORNO.x, y: 390 } : this.afinador.sitioCaja;
    }
    if (this.colando) {
      const accion = planColada(this.colada)?.[0];
      return accion?.tipo === 'volcar' ? CAZOS[accion.metal] : null;
    }
    if (toca(partida, 'lengueta')) return { x: BANCO.x, y: 380 };
    return toca(partida, 'plomada') ? { x: CUBETAS.derecha, y: 500 } : null;
  }

  private async volverAlPatio(): Promise<void> {
    await this.viajar('patio', 'dentro', 1700);
  }

  private async mirarHorno(): Promise<void> {
    if (toca(this.partida, 'horno')) {
      if (tiene(this.partida, 'farol')) return this.encender();
      this.pensar(['farol', 'horno'], 2200);
      return;
    }
    await this.afinador.hacer('calor');
  }

  private async encender(quien?: 'carcoma'): Promise<void> {
    if (!toca(this.partida, 'horno')) {
      await this.afinador.hacer('calor');
      return;
    }
    if (quien) {
      const carcoma = this.mandar('carcoma');
      await this.adelantar(carcoma, HORNO.x + 96, CAMINO - 40, 600);
      carcoma.scaleX = Math.abs(carcoma.scaleX);
      carcoma.mostrar('inflarse');
      sonido.gesto('inflarse');
      await this.esperar(650);
      carcoma.mostrar('afinada');
    } else {
      await this.afinador.actuar();
      await this.esperar(50);
    }
    sonido.efecto('fragua');
    this.fuego.setVisible(true).setScale(0.2);
    this.tweens.add({ targets: this.fuego, scale: 1, duration: 600, ease: 'Back.out' });
    this.destellar(HORNO.x, HORNO.y - 60, 320, 1000);
    this.empunar(null);
    this.progresar(completar(this.partida, 'horno'));
    await this.esperar(900);
    if (quien) this.licenciar('carcoma');
    await this.elegirMetal();
  }

  /** Metal nuevo no hay: o los cañones o la campana de alarma. Lo que se funda, el patio lo pierde. */
  private async elegirMetal(): Promise<void> {
    const metal = await elegir(this, 'metal');
    this.progresar(decidir(this.partida, 'metal', metal));
    const que: NombrePieza = metal === 'canones' ? 'canon_patio' : 'campana_alarma';
    const veces = metal === 'canones' ? 2 : 1;
    for (let i = 0; i < veces; i++) {
      const cosa = pieza(this, HORNO.x + 170, -60, que).setScale(0.7 / DENSIDAD);
      sonido.efecto('silbido');
      this.tweens.add({
        targets: cosa,
        x: HORNO.x,
        y: HORNO.y - 40,
        angle: 200,
        duration: 620,
        ease: 'Quad.in',
      });
      await this.esperar(630);
      cosa.destroy();
      sonido.efecto(metal === 'canones' ? 'derrumbe' : 'sol');
      this.destellar(HORNO.x, HORNO.y - 60, 260, 700);
      this.cameras.main.shake(140, 0.004);
      await this.esperar(360);
    }
    sonido.efecto('colar');
    for (const cazo of Object.values(this.cazos)) {
      const { y } = cazo;
      cazo.setVisible(true).setY(y - 190);
      this.tweens.add({ targets: cazo, y, duration: 700, ease: 'Bounce.out' });
    }
    await this.esperar(760);
    this.molde.setVisible(this.colando);
    if (!this.colando) this.pensar(['molde'], 2400);
    else this.sugerir(CAZOS.cobre);
  }

  private async mirarMolde(): Promise<void> {
    if (this.colando) {
      this.pensar(['cazo', 'molde'], 2200);
      return;
    }
    if (!hecho(this.partida, 'colada')) this.pensar(['molde'], 2200);
    else await this.afinador.hacer('mirar');
  }

  private async volcar(metal: Metal): Promise<void> {
    if (!this.colando) {
      if (this.partida.metal !== null && !hecho(this.partida, 'colada')) {
        this.pensar(['molde', 'cazo'], 2200);
      }
      await this.afinador.hacer('ni');
      return;
    }
    const cazo = this.cazos[metal];
    const { lado } = CAZOS[metal];
    await this.afinador.actuar();
    sonido.efecto('carraca');
    this.tweens.add({ targets: cazo, angle: 34 * lado, duration: 260, ease: 'Sine.out' });
    await this.esperar(270);
    await this.jugar({ tipo: 'volcar', metal });
    this.tweens.add({ targets: cazo, angle: 0, duration: 260 });
    await this.esperar(120);
    if (fundida(this.colada)) await this.sacar();
  }

  private async jugar(accion: AccionColada): Promise<void> {
    const { estado, recorrido, acaba, echada } = moverColada(this.colada, accion);
    const antes = this.colada;
    this.colada = estado;
    if (accion.tipo === 'sujetar') return;
    const color = COLOR_DE[accion.metal];
    sonido.efecto('colar');
    const camino: Punto[] = [BOCAS[accion.metal]];
    const chorro = (parte: number): void => {
      const { corriente } = this;
      corriente.clear();
      const puntos = camino.map(([x, y]) => new Phaser.Math.Vector2(x, y));
      const ultimo = puntos.at(-1)!;
      const penultimo = puntos.at(-2);
      if (penultimo) {
        ultimo.set(
          penultimo.x + (ultimo.x - penultimo.x) * parte,
          penultimo.y + (ultimo.y - penultimo.y) * parte,
        );
      }
      corriente.lineStyle(17, color, 0.35).strokePoints(puntos);
      corriente.lineStyle(9, color, 1).strokePoints(puntos);
      corriente.lineStyle(3, 0xfff4d8, 0.9).strokePoints(puntos);
    };
    const bajar = async (a: Punto, ms: number): Promise<void> => {
      camino.push(a);
      await this.durante(ms, chorro);
    };
    for (const [n, paleta] of recorrido.entries()) {
      await bajar(PALETAS[paleta]!, n ? 170 : 130);
      const sale: Salida | undefined = recorrido[n + 1] ?? acaba ?? undefined;
      this.girarPaleta(paleta, antes, estado);
      if (typeof sale === 'number') continue;
      if (sale === 'molde') await bajar([MOLDE.x, MOLDE.y - 30], 170);
      else for (const punto of SOBRAS[paleta]!) await bajar(punto, 120);
    }
    this.corriente.clear();
    const { x, y } = acaba === 'molde' ? MOLDE : { x: camino.at(-1)![0], y: CUBETAS.y + 10 };
    this.bocanada(x, y - 10, 70, 1.2);
    if (echada === 'capa') {
      sonido.efecto('acierto');
      cambiarPieza(this.molde, `molde_${estado.capas as 1 | 2 | 3}`);
      this.destellar(MOLDE.x, MOLDE.y, 130, 600);
    } else if (echada === 'estropeada') {
      // Metal que no toca: se vacía el molde y a empezar.
      sonido.efecto('fallo');
      this.tweens.add({ targets: this.molde, angle: 180, duration: 260, yoyo: true, hold: 160 });
      await this.esperar(300);
      cambiarPieza(this.molde, 'molde_0');
      await this.esperar(400);
    } else sonido.efecto('vapor');
    await this.esperar(160);
  }

  private girarPaleta(i: number, antes: EstadoColada, despues: EstadoColada): void {
    if (antes.derecha[i] === despues.derecha[i]) return;
    const paleta = this.paletas[i]!;
    this.time.delayedCall(260, () => {
      sonido.efecto('toque');
      this.tweens.add({
        targets: paleta,
        scaleX: 0,
        duration: 90,
        yoyo: true,
        onYoyo: () => paleta.setFlipX(despues.derecha[i]!),
      });
    });
  }

  /** Una paleta suelta oscila con el dedo, pero vuelve a su sitio. */
  private async tocarPaleta(i: number): Promise<void> {
    if (this.colada.sujeta === i) return this.soltarPaleta();
    sonido.efecto('toque');
    this.tweens.add({ targets: this.paletas[i]!, angle: 12, duration: 90, yoyo: true, repeat: 1 });
    await this.esperar(200);
  }

  /** Un compañero la agarra: por ella pasa el metal y no cambia de lado. */
  private async sujetar(i: number, quien: 'zancuda' | 'carcoma'): Promise<void> {
    if (!this.colando) {
      await this.afinador.hacer('ni');
      return;
    }
    if (this.sujetador && this.sujetador !== quien) this.licenciar(this.sujetador);
    this.sujetador = quien;
    const criatura = this.mandar(quien);
    const [x, y] = PALETAS[i]!;
    const lado = x < 640 ? -1 : 1;
    await this.adelantar(criatura, x + lado * (quien === 'zancuda' ? 130 : 96), 548, 700);
    sonido.efecto('golpeSeco');
    await this.jugar({ tipo: 'sujetar', paleta: i });
    cambiarPieza(this.sujeta, `boton_${quien}`)
      .setPosition(x + 26, y - 26)
      .setVisible(true);
    this.onda(x, y);
    await this.esperar(200);
  }

  private async soltarPaleta(): Promise<void> {
    await this.jugar({ tipo: 'sujetar', paleta: null });
    this.sujeta.setVisible(false);
    if (this.sujetador) this.licenciar(this.sujetador);
    this.sujetador = null;
    sonido.efecto('toque');
  }

  /** Se abre el molde: la lengüeta en bruto va al tornillo de banco. */
  private async sacar(): Promise<void> {
    if (this.colada.sujeta !== null) await this.soltarPaleta();
    this.progresar(completar(this.partida, 'colada'));
    await this.esperar(400);
    sonido.efecto('vapor');
    this.bocanada(MOLDE.x, MOLDE.y - 10, 130, 2.6);
    await this.esperar(420);
    this.molde.setVisible(false);
    const bruta = pieza(this, MOLDE.x, MOLDE.y, 'lengueta').setScale(1.4 / DENSIDAD);
    this.destellar(MOLDE.x, MOLDE.y, 170, 900);
    await this.durante(800, (t) =>
      bruta.setPosition(
        MOLDE.x + (BANCO.x - MOLDE.x) * t,
        MOLDE.y + (BANCO.y - 60 - MOLDE.y) * t - 200 * Math.sin(Math.PI * t),
      ),
    );
    bruta.destroy();
    sonido.efecto('planchazo');
    this.lengueta.setVisible(true);
    this.plomo.setVisible(true);
    await this.esperar(300);
    this.pensar(['diapason', 'lengueta'], 2400);
  }

  private async tocarBanco(): Promise<void> {
    const { partida } = this;
    if (!hecho(partida, 'colada') || hecho(partida, 'lengueta')) {
      await this.afinador.actuar();
      sonido.efecto('golpeSeco');
      await this.esperar(300);
      return;
    }
    if (!herramientas(partida).includes('diapason')) {
      sonido.batido(-5);
      await this.esperar(600);
      this.pensar(['pajaro', 'diapason'], 2400);
      return;
    }
    if (!(await afinarLengueta(this))) return;
    this.lengueta.setVisible(false);
    await this.recoger('lengueta', BANCO.x, BANCO.y - 40);
    this.progresar(completar(this.partida, 'lengueta'));
  }

  /** En la cubeta de las sobras ha cuajado un peso redondo: a Zancuda le vendrá bien. */
  private async mirarCubeta(): Promise<void> {
    if (!toca(this.partida, 'plomada')) {
      sonido.efecto('toque');
      await this.afinador.hacer('mirar');
      return;
    }
    this.plomo.setVisible(false);
    await this.recoger('plomada', CUBETAS.derecha, CUBETAS.y);
    this.progresar(completar(this.partida, 'plomada'));
    if (viajan(this.partida).includes('zancuda')) this.pensar(['plomada', 'zancuda'], 2400);
  }

  protected override async alSonar(): Promise<void> {
    if (toca(this.partida, 'lengueta') && Math.abs(this.afinador.x - BANCO.x) < 220) {
      await this.tocarBanco();
    }
  }
}
