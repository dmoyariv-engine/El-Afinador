import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import type { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { elegir } from '../graficos/Eleccion';
import { Guardiana } from '../graficos/Guardiana';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { camino } from '../logica/busqueda';
import {
  cercanas,
  entrarEnMina,
  esSalto,
  HUNDIDA,
  luzEntera,
  moverMina,
  planMina,
  puedeVela,
  SALAS,
  VELAS,
  velasLibres,
  type AccionMina,
  type AyudasMina,
  type EstadoMina,
} from '../logica/mina';
import {
  completar,
  decidir,
  hayPaso,
  hecho,
  reunidos,
  sabe,
  tiene,
  toca,
  tocaDecidir,
  viajan,
} from '../logica/partida';
import { Exploracion, type Maestro } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const NEGRO = 0x080508;
/** Lado de la pieza que recorta la luz del farol. */
const LADO = 640;
/** Cuánto alumbra el farol según las polillas que lleve pegadas. */
const ALCANCE = { poco: 0.42, entero: 1.5 };
/** Polillas pegadas cuando ya casi no alumbra. */
const PEGADAS = 12;
/** Botón de la zancada, donde la galería hundida. */
const ATAJO = { x: 80, y: 176 };
const PASO_MS = 520;
const SALA = {
  plaza: SALAS.findIndex(({ que }) => que === 'plaza'),
  sotano: SALAS.findIndex(({ que }) => que === 'sotano'),
  rueda: SALAS.findIndex(({ que }) => que === 'rueda'),
  faro: SALAS.findIndex(({ que }) => que === 'faro'),
  garganta: 16,
  minero: 17,
};
/** Pies del afinador en una sala. */
const pies = (sala: number): { readonly x: number; readonly y: number } => ({
  x: SALAS[sala]!.x,
  y: SALAS[sala]!.y + 24,
});
const gancho = (sala: number): { readonly x: number; readonly y: number } => ({
  x: SALAS[sala]!.x + 46,
  y: SALAS[sala]!.y - 44,
});

/**
 * La mina de polvo. Puzle: a cada paso se pegan más polillas al farol, y dejando velas en los ganchos se
 * las entretiene. Desde el faro se afina al enjambre. Por la galería hundida se puede pasar de una zancada.
 */
export class Mina extends Exploracion {
  private mina: EstadoMina = entrarEnMina('plaza');
  private sala = 0;
  private boca!: Imagen;
  private lados!: readonly Phaser.GameObjects.Rectangle[];
  private sombra!: Phaser.GameObjects.Container;
  private alcance = 1;
  private faro!: Imagen;
  private rueda!: Imagen;
  private minero!: Imagen;
  private marcas!: readonly Imagen[];
  private velas!: Map<number, { readonly luz: Imagen; readonly nube: Polillas }>;
  private quedan!: readonly Imagen[];
  private pegadas!: Polillas;
  private grandes!: Polillas;
  private guardiana: Guardiana | null = null;
  private botonZancada!: Boton;

  constructor() {
    super('Mina', ['fondo_mina']);
  }

  private get conLuz(): boolean {
    return hecho(this.partida, 'llama');
  }

  /** Una vez que se ha llegado al faro, las velas se quedan puestas y se anda sin miedo. */
  private get libre(): boolean {
    return hecho(this.partida, 'galerias');
  }

  private get ayudas(): AyudasMina {
    const { partida } = this;
    return {
      guardiana: viajan(partida).includes('guardiana'),
      vela: tiene(partida, 'vela'),
      vecinos: partida.vapor === 'casas',
      zancada: sabe(partida, 'zancada'),
    };
  }

  protected override montar(): void {
    const { partida } = this;
    this.aSolas = true;
    this.escala = 0.46;
    this.velas = new Map();
    const pendiente = partida.polillas === null;
    this.mina = entrarEnMina(
      this.por === 'izquierda' ? 'sotano' : 'plaza',
      hecho(partida, 'rueda'),
      this.ayudas,
    );
    this.sala = this.mina.sala;
    if (this.por === 'derecha') this.sala = SALA.garganta;
    // Quien vuelve del combate, o llega con el mapa, aparece junto al faro.
    if (this.libre && pendiente && this.por === 'dentro' && this.vuelveA === null) {
      this.sala = SALA.faro;
    }
    pieza(this, 0, 0, 'fondo_mina');
    pieza(this, SALAS[SALA.rueda]!.x, SALAS[SALA.rueda]!.y + 34, 'nido_pio').setScale(
      0.7 / DENSIDAD,
    );
    this.rueda = pieza(this, SALAS[SALA.rueda]!.x + 8, SALAS[SALA.rueda]!.y + 14, 'rueda')
      .setScale(0.72 / DENSIDAD)
      .setVisible(!hecho(partida, 'rueda'));
    const { x: fx, y: fy } = SALAS[SALA.faro]!;
    this.faro = pieza(
      this,
      fx + 6,
      fy + 42,
      partida.polillas === 'seQueda' ? 'faro_si' : 'faro_no',
    );
    this.faro.setScale(0.62 / DENSIDAD);
    const { x: mx, y: my } = SALAS[SALA.minero]!;
    this.minero = pieza(this, mx - 32, my + 34, 'minero')
      .setScale(0.5 / DENSIDAD)
      .setVisible(!reunidos(partida));
    this.tweens.add({
      targets: this.minero,
      scaleY: 0.52 / DENSIDAD,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    for (const [i, { que }] of SALAS.entries()) {
      if (que === 'gancho')
        pieza(this, gancho(i).x, gancho(i).y, 'gancho').setScale(0.8 / DENSIDAD);
    }
    this.grandes = new Polillas(this, fx, fy - 8, 14, 58, 0.36).setVisible(
      partida.polillas !== 'acompana',
    );
    if (partida.polillas === 'seQueda' && hecho(partida, 'cobijo')) this.grandes.cobijar();
    this.montarSombra();
    this.marcas = SALAS.map(({ x, y }) => resplandor(this, x, y, 62, 0xffe2a8).setAlpha(0));
    this.quedan = Array.from({ length: VELAS + 1 }, (_, i) =>
      pieza(this, 60 + i * 54, 62, 'vela').setScale(0.62 / DENSIDAD),
    );
    this.boca = pieza(this, 0, 0, 'salida').setScale(0.9 / DENSIDAD);
    this.botonZancada = this.ponerAtajo(
      'zancada',
      ATAJO.x,
      ATAJO.y,
      () => this.conLuz && !this.libre && HUNDIDA.includes(this.sala),
      () => this.jugar({ tipo: 'andar', a: HUNDIDA.find((sala) => sala !== this.sala)! }),
    );

    SALAS.forEach(({ x, y, que }, i) => {
      this.objeto({
        x,
        y,
        ancho: 112,
        alto: 112,
        desde: null,
        alUsar: () => this.tocarSala(i),
        ...(que === 'faro' ? { con: { tulipa: () => this.colgarTulipa() } } : {}),
        pasa: que !== 'faro' && que !== 'rueda',
        // El afinador se queda justo delante del faro y lo taparía.
      }).setDepth(que === 'faro' ? 0.5 : 0);
    });
    for (const [i, { que }] of SALAS.entries()) {
      if (que !== 'gancho') continue;
      const { x, y } = gancho(i);
      this.objeto({
        x: x + 14,
        y,
        ancho: 92,
        alto: 92,
        desde: null,
        alUsar: () => this.tocarGancho(i),
        con: { vela: () => this.tocarGancho(i) },
      }).setDepth(0.5);
    }
    for (const [sala, x, y, ancho, alto, a] of [
      [SALA.plaza, 612, 100, 130, 200, 'plaza'],
      [SALA.sotano, 34, 604, 90, 130, 'sotano'],
      [SALA.garganta, 1246, 506, 90, 130, 'garganta'],
    ] as const) {
      this.objeto({
        x,
        y,
        ancho,
        alto,
        desde: null,
        alUsar: () => (this.sala === sala ? this.salirPor(sala) : this.tocarSala(sala)),
        a,
      }).setDepth(0.5);
    }
  }

  /** Oscuridad con un agujero de luz alrededor del farol. */
  private montarSombra(): void {
    this.lados = Array.from({ length: 4 }, () => this.add.rectangle(0, 0, 10, 10, NEGRO));
    this.sombra = this.add.container(0, 0, [...this.lados, pieza(this, 0, 0, 'tiniebla')]);
    this.alcance = this.conLuz ? ALCANCE.entero : 0.6;
  }

  private get negrura(): number {
    if (this.partida.polillas === 'seQueda') return 0;
    if (this.partida.polillas === 'acompana') return 0.5;
    return this.libre ? 0.66 : 0.88;
  }

  protected override async entrar(): Promise<void> {
    const { x, y } = pies(this.sala);
    this.afinador.setPosition(x, y);
    if (this.conLuz) this.afinador.empunar('farol');
    this.pegadas = new Polillas(this, x, y - 40, 14, 34, 0.24).mostrar(0);
    this.enjambre?.setPosition(x, y - 60);
    this.guardiana = this.ayudas.guardiana
      ? new Guardiana(this, x - 50, y - 6, 'afinada').setScale(0.2)
      : null;
    if (this.partida.polillas === null) {
      // Al llegar al faro, las dos velas que hicieron falta se quedan encendidas.
      if (this.libre) for (const sala of [6, 14]) this.encenderVela(sala);
      else this.cuadrarVelas();
    }
    this.sombra.setAlpha(this.negrura);
    this.pintar();
    await this.esperar(200);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.grandes.actualizar(delta);
    for (const { nube } of this.velas.values()) nube.actualizar(delta);
    if (this.guardiana) {
      const lado = Math.sign(this.afinador.scaleX) || 1;
      const parte = 1 - Math.exp(-delta / 260);
      this.guardiana.actualizar(delta);
      this.guardiana.x += (this.afinador.x - 54 * lado - this.guardiana.x) * parte;
      this.guardiana.y += (this.afinador.y - 4 - this.guardiana.y) * parte;
      this.guardiana.scaleX = -0.2 * lado;
    }
    this.pegadas.rondar(this.afinador.x + 18, this.afinador.y - 24, delta * 3);
    this.recortar();
  }

  /** La sombra va con el afinador, y el resto de la pantalla queda negro. */
  private recortar(): void {
    const { x, y } = this.afinador;
    const lado = (LADO * this.alcance) / 2;
    this.sombra.setPosition(x, y - 26);
    (this.sombra.getAt(4) as Imagen).setScale(this.alcance / DENSIDAD);
    const LEJOS = 1500;
    const [izquierda, derecha, arriba, abajo] = this.lados as [
      Phaser.GameObjects.Rectangle,
      Phaser.GameObjects.Rectangle,
      Phaser.GameObjects.Rectangle,
      Phaser.GameObjects.Rectangle,
    ];
    izquierda.setPosition(-lado - LEJOS / 2, 0).setSize(LEJOS, LEJOS * 2);
    derecha.setPosition(lado + LEJOS / 2, 0).setSize(LEJOS, LEJOS * 2);
    arriba.setPosition(0, -lado - LEJOS / 2).setSize(lado * 2, LEJOS);
    abajo.setPosition(0, lado + LEJOS / 2).setSize(lado * 2, LEJOS);
    for (const lateral of this.lados) lateral.setOrigin(0.5);
  }

  private alumbrar(luz: number, ms: number): void {
    const parte = luz / luzEntera(this.mina.ayudas);
    const alcance = ALCANCE.poco + (ALCANCE.entero - ALCANCE.poco) * parte;
    this.tweens.add({ targets: this, alcance, duration: ms, ease: 'Sine.inOut' });
    this.pegadas.mostrar(Math.round((1 - parte) * PEGADAS));
  }

  /** Señala a dónde se puede ir desde aquí. */
  private pintar(): void {
    const puede = this.libre || !this.conLuz ? [] : cercanas(this.sala);
    this.marcas.forEach((marca, i) => {
      this.tweens.killTweensOf(marca);
      marca.setAlpha(puede.includes(i) ? 0.24 : 0);
      if (!puede.includes(i)) return;
      this.tweens.add({ targets: marca, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    });
    const enMarcha = this.conLuz && !this.libre;
    this.quedan.forEach((vela, i) => vela.setVisible(enMarcha && i < velasLibres(this.mina)));
    const flecha = (
      [
        [SALA.plaza, 610, 90, -90],
        [SALA.sotano, 36, 600, 180],
        [SALA.garganta, 1244, 500, 0],
      ] as const
    ).find(([sala]) => sala === this.sala);
    const abierta =
      flecha !== undefined &&
      (flecha[0] === SALA.plaza ||
        (flecha[0] === SALA.sotano && hayPaso(this.partida, 'sotano', 'mina')) ||
        (flecha[0] === SALA.garganta && hayPaso(this.partida, 'mina', 'garganta')));
    this.boca.setVisible(abierta);
    if (flecha) this.boca.setPosition(flecha[1], flecha[2]).setAngle(flecha[3]);
    this.tweens.killTweensOf(this.grandes);
  }

  protected override maestro(habilidad: Habilidad): Maestro | null {
    if (habilidad !== 'chispa' || this.partida.polillas !== null) return null;
    const { x, y } = SALAS[SALA.faro]!;
    return {
      x: x - 60,
      y: y + 20,
      gesto: () => {
        sonido.efecto('aleteo');
        this.grandes.ensanchar(110, 400);
        this.time.delayedCall(900, () => this.grandes.ensanchar(58, 500));
      },
    };
  }

  protected override async alEntrar(): Promise<void> {
    if (tocaDecidir(this.partida, 'polillas')) {
      await this.decidirPolillas();
      return;
    }
    if (toca(this.partida, 'polillas') && this.sala === SALA.faro) {
      this.sugerir({ x: SALAS[SALA.faro]!.x, y: SALAS[SALA.faro]!.y - 20 });
    }
    if (this.conLuz) return;
    // Sin luz se ven brillar los ojos de quien vive aquí.
    sonido.efecto('aleteo');
    await this.esperar(700);
    this.pensar(this.dibujosPista(0), 2200);
  }

  /** Por las galerías no se camina en línea recta. */
  protected override caminar(): Promise<boolean> {
    return Promise.resolve(true);
  }

  protected override siguiente(): { x: number; y: number } | null {
    const { partida } = this;
    if (!this.conLuz) return null;
    if (this.libre) {
      if (toca(partida, 'polillas')) return SALAS[SALA.faro]!;
      return toca(partida, 'rueda') ? SALAS[SALA.rueda]! : null;
    }
    const planes = [
      toca(partida, 'rueda') ? planMina(this.mina, 'rueda') : null,
      toca(partida, 'galerias') ? planMina(this.mina, 'faro') : null,
    ].filter((plan) => plan !== null);
    const accion = planes.sort((a, b) => a.length - b.length)[0]?.[0];
    if (!accion) return null;
    if (accion.tipo === 'vela') return gancho(this.sala);
    return esSalto(this.sala, accion.a) ? this.botonZancada.sitio : SALAS[accion.a]!;
  }

  private async tocarSala(sala: number): Promise<void> {
    if (!this.conLuz) {
      await this.asomarse();
      return;
    }
    if (this.libre) {
      await this.pasear(sala);
      return;
    }
    if (sala === this.sala) {
      if (puedeVela(this.mina)) await this.jugar({ tipo: 'vela' });
      return;
    }
    if (cercanas(this.sala).includes(sala)) await this.jugar({ tipo: 'andar', a: sala });
  }

  private async tocarGancho(sala: number): Promise<void> {
    if (sala === this.sala && !this.libre && puedeVela(this.mina))
      await this.jugar({ tipo: 'vela' });
    else await this.tocarSala(sala);
  }

  /** Sin farol da un paso hacia lo oscuro, oye las alas y vuelve. */
  private async asomarse(): Promise<void> {
    const { x } = this.afinador;
    this.afinador.andar();
    await this.durante(260, (t) => this.afinador.setX(x + 26 * t));
    this.afinador.parar();
    sonido.efecto('aleteo');
    await this.esperar(300);
    this.afinador.recibirGolpe();
    await this.durante(200, (t) => this.afinador.setX(x + 26 * (1 - t)));
    this.pensar(this.dibujosPista(0), 2200);
  }

  private async ir(sala: number, ms = PASO_MS): Promise<void> {
    const { x, y } = pies(sala);
    const desde = { x: this.afinador.x, y: this.afinador.y };
    this.afinador.mirarA(x);
    this.afinador.andar();
    await this.durante(ms, (t) =>
      this.afinador.setPosition(desde.x + (x - desde.x) * t, desde.y + (y - desde.y) * t),
    );
    this.afinador.parar();
    this.sala = sala;
  }

  /** Va por el camino más corto. */
  private async pasear(sala: number): Promise<void> {
    if (sala === this.sala) {
      if (sala === SALA.faro) await this.tocarFaro();
      return;
    }
    const ruta =
      camino<number, number>(this.sala, {
        acciones: (actual) => cercanas(actual),
        aplicar: (_, a) => a,
        resuelto: (actual) => actual === sala,
        clave: String,
      }) ?? [];
    this.boca.setVisible(false);
    for (const siguiente of ruta) await this.ir(siguiente, 240);
    this.pintar();
    if (sala === SALA.rueda && toca(this.partida, 'rueda')) await this.cogerRueda();
    if (sala === SALA.faro) await this.tocarFaro();
  }

  private async jugar(accion: AccionMina): Promise<void> {
    const { estado, efecto } = moverMina(this.mina, accion);
    if (efecto === 'nada') return;
    this.mina = estado;
    this.boca.setVisible(false);
    if (accion.tipo === 'vela') {
      this.afinador.actuar();
      await this.esperar(200);
      this.encenderVela(this.sala);
      sonido.efecto('farol');
      sonido.efecto('aleteo');
      this.alumbrar(estado.luz, 500);
      this.pintar();
      await this.esperar(450);
      return;
    }
    for (const marca of this.marcas) {
      this.tweens.killTweensOf(marca);
      marca.setAlpha(0);
    }
    if (efecto === 'apagado') {
      await this.perderse(accion.a);
      return;
    }
    this.alumbrar(estado.luz, PASO_MS);
    if (esSalto(this.sala, accion.a)) await this.salvarHueco(accion.a);
    else await this.ir(accion.a);
    this.cuadrarVelas();
    if (estado.luz < luzEntera(estado.ayudas)) sonido.efecto('aleteo');
    if (estado.luz === 1) sonido.efecto('latido');
    this.pintar();
    if (efecto === 'rueda') await this.cogerRueda();
    if (efecto === 'faro') await this.llegarAlFaro();
  }

  /** Coge carrera y pasa por encima de la galería hundida. */
  private async salvarHueco(sala: number): Promise<void> {
    const { x, y } = pies(sala);
    this.afinador.mirarA(x);
    await this.esperar(140);
    sonido.efecto('zancada');
    await this.saltar(x, y, 74);
    sonido.efecto('golpeSeco');
    this.polvareda(x, y, 0.4);
    this.sala = sala;
  }

  /** Deja encendidas solo las que tocan: al volver a una boca se recogen las suyas. */
  private cuadrarVelas(): void {
    for (const [sala, { luz, nube }] of this.velas) {
      if (this.mina.velas.includes(sala)) continue;
      luz.destroy();
      nube.destroy();
      this.velas.delete(sala);
    }
    for (const sala of this.mina.velas) if (!this.velas.has(sala)) this.encenderVela(sala);
  }

  private encenderVela(sala: number): void {
    const { x, y } = gancho(sala);
    const luz = pieza(this, x, y + 30, 'vela').setScale(0.7 / DENSIDAD);
    this.velas.set(sala, { luz, nube: new Polillas(this, x, y + 24, 6, 40, 0.24) });
  }

  private quitarVelas(): void {
    for (const { luz, nube } of this.velas.values()) {
      luz.destroy();
      nube.destroy();
    }
    this.velas.clear();
  }

  /** Tapan el farol, y a ciegas lo sacan en volandas hasta la boca. */
  private async perderse(hacia: number): Promise<void> {
    const medio = pies(hacia);
    this.alumbrar(0, 500);
    this.afinador.andar();
    const desde = { x: this.afinador.x, y: this.afinador.y };
    await this.durante(520, (t) =>
      this.afinador.setPosition(
        desde.x + (medio.x - desde.x) * 0.5 * t,
        desde.y + (medio.y - desde.y) * 0.5 * t,
      ),
    );
    this.afinador.parar();
    sonido.efecto('apagon');
    this.tweens.add({ targets: this, alcance: 0.08, duration: 260 });
    this.tweens.add({ targets: this.sombra, alpha: 1, duration: 260 });
    await this.esperar(400);
    const boca = pies(this.mina.boca);
    const antes = { x: this.afinador.x, y: this.afinador.y };
    for (let i = 0; i < 3; i++) this.time.delayedCall(i * 260, () => sonido.efecto('aleteo'));
    await this.durante(
      900,
      (t) =>
        this.afinador.setPosition(
          antes.x + (boca.x - antes.x) * t,
          antes.y + (boca.y - antes.y) * t - 46 * Math.sin(Math.PI * t),
        ),
      'Sine.inOut',
    );
    this.sala = this.mina.boca;
    this.cuadrarVelas();
    sonido.efecto('golpeSeco');
    this.afinador.recibirGolpe();
    this.tweens.add({ targets: this.sombra, alpha: this.negrura, duration: 400 });
    this.alumbrar(this.mina.luz, 500);
    this.pintar();
    await this.esperar(520);
  }

  /** Pío guardaba aquí la rueda, con otras cosas que brillan. */
  private async cogerRueda(): Promise<void> {
    this.progresar(completar(this.partida, 'rueda'));
    this.rueda.setVisible(false);
    await this.recoger('rueda', this.rueda.x, this.rueda.y);
    sonido.efecto('polluelo');
  }

  private async llegarAlFaro(): Promise<void> {
    this.progresar(completar(this.partida, 'galerias'));
    this.tweens.add({ targets: this.sombra, alpha: this.negrura, duration: 600 });
    this.alumbrar(luzEntera(this.mina.ayudas), 600);
    this.pintar();
    // Todas las polillas de la mina estaban aquí, apagándolo.
    sonido.efecto('aleteo');
    this.grandes.ensanchar(96, 700);
    sacudir(this, 300, 0.003);
    await this.esperar(800);
    sonido.efecto('aleteo');
    this.grandes.ensanchar(58, 500);
    await this.esperar(600);
    this.sugerir({ x: SALAS[SALA.faro]!.x, y: SALAS[SALA.faro]!.y - 20 });
  }

  /** Las del faro se turnaban para no quemarse. Con la tulipa caben todas. */
  private async colgarTulipa(): Promise<void> {
    if (this.partida.polillas !== 'seQueda' || !toca(this.partida, 'cobijo')) return;
    if (this.sala !== SALA.faro) await this.pasear(SALA.faro);
    await this.darCobijo(this.grandes);
  }

  private async tocarFaro(): Promise<void> {
    this.afinador.actuar();
    await this.esperar(160);
    if (toca(this.partida, 'polillas')) {
      sonido.efecto('aleteo');
      this.grandes.ensanchar(110, 400);
      await this.esperar(420);
      await this.combatir('polillas');
      return;
    }
    // Aquí es tan pequeño que no se le puede abrir la caja: la saca él.
    if (this.partida.polillas === 'seQueda' && toca(this.partida, 'cobijo')) {
      await this.colgarTulipa();
      return;
    }
    sonido.efecto('farol');
    this.destellar(this.faro.x, this.faro.y - 70, 150);
  }

  private async decidirPolillas(): Promise<void> {
    await this.esperar(500);
    const elegida = await elegir(this, 'polillas');
    this.progresar(decidir(this.partida, 'polillas', elegida));
    this.quitarVelas();
    await this.esperar(400);
    if (elegida === 'seQueda') {
      cambiarPieza(this.faro, 'faro_si');
      sonido.efecto('farol');
      this.grandes.ensanchar(76, 800);
      this.tweens.add({ targets: this.sombra, alpha: this.negrura, duration: 1600 });
      this.destellar(this.faro.x, this.faro.y - 70, 420, 1800);
      sonido.efecto('victoria');
      await this.esperar(1700);
    } else {
      sonido.efecto('aleteo');
      await this.grandes.volar(this.afinador.x, this.afinador.y - 60, 900);
      this.grandes.setVisible(false);
      this.enjambre = new Polillas(this, this.afinador.x, this.afinador.y - 60);
      this.tweens.add({ targets: this.sombra, alpha: this.negrura, duration: 900 });
      sonido.efecto('acierto');
      await this.esperar(1000);
    }
    this.tweens.add({ targets: this.minero, y: '-=16', duration: 150, yoyo: true, repeat: 3 });
    this.pintar();
    await this.esperar(600);
  }

  private async salirPor(sala: number): Promise<void> {
    if (sala === SALA.plaza) {
      // Un poco apartado del agujero, para que se pueda volver a tocar.
      await this.viajar('plaza', 'dentro', 450);
      return;
    }
    if (sala === SALA.sotano && hayPaso(this.partida, 'sotano', 'mina')) {
      await this.viajar('sotano', 'dentro', 620);
      return;
    }
    if (sala === SALA.garganta && hayPaso(this.partida, 'mina', 'garganta')) {
      await this.viajar('garganta', 'izquierda');
      return;
    }
    // Un tabique de cuero que late: por ahora, por aquí no se pasa.
    this.afinador.actuar();
    sonido.efecto('ronquido');
    this.pensar(['bostezo'], 2000);
    await this.esperar(300);
  }
}
