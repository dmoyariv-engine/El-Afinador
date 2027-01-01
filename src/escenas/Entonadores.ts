import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor, type NombrePieza } from '../graficos/piezas';
import { completar, hayPaso, hecho, irA, reunidos, toca } from '../logica/partida';
import {
  acompasados,
  aprieta,
  HERMANOS,
  llegadas,
  moverRitmo,
  periodo,
  planRitmo,
  RITMO_INICIAL,
  RUEDAS,
  TUBOS,
  type EstadoRitmo,
} from '../logica/ritmo';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const GOLPE_MS = 430;
const FUELLE_X = [230, 500, 770] as const;
const BASE = 492;
const TAMANO_FUELLE = 0.8;
/** Cada hermano está a la derecha de su fuelle, con la rueda encima. */
const HERMANO = { dx: 122, y: 516 };
const RUEDA_Y = 300;
const TAMANO_RUEDA = 0.84;
const COMPUERTA = { x: 1056, y: 300, alto: 176 };
const BOMBILLA_Y = 246;
const ESCALERA = { x: 1218, y: 560 };
/** El que falta es el eje del primero: su rueda está en la mina. */
const SIN_RUEDA = 0;
const CON_PATRON = 1;
/** Por dónde va el aire de cada uno hasta la compuerta. */
const CONDUCTOS: readonly (readonly (readonly [x: number, y: number])[])[] = [
  [
    [230, 300],
    [230, 96],
    [1060, 96],
    [1060, 186],
  ],
  [
    [500, 300],
    [500, 258],
    [960, 258],
  ],
  [
    [770, 300],
    [770, 140],
    [640, 140],
    [640, 36],
    [1180, 36],
    [1180, 250],
    [1140, 250],
  ],
];
const COLORES = [0xffe08a, 0xff9d5c, 0x9fe6cf] as const;
const NOTAS = ['mediano', 'largo', 'corto'] as const;

interface Maquina {
  readonly fuelle: Imagen;
  readonly tapa: Imagen;
  readonly roto: Imagen;
  readonly hermano: Imagen;
  readonly bombilla: Imagen;
  readonly brillo: Imagen;
  /** 0 estirado, 1 apretado. */
  aire: number;
}

/**
 * Sala de los Entonadores. Puzle: tres hermanos enfadados que bombean cada uno a su ritmo. Hay que
 * repartir las ruedas para que lleven el mismo y retrasarlos hasta que su aire llegue a la vez. Pegando la
 * oreja se oye lo que tarda cada tubo, y a Zancuda le sobra una rueda en la barriga.
 */
export class Entonadores extends Exploracion {
  private ritmo: EstadoRitmo = RITMO_INICIAL;
  private maquinas!: readonly Maquina[];
  private ruedas!: Imagen[];
  private hoja!: Imagen;
  private patron!: Imagen;
  private marca!: Imagen;
  private elegida: number | null = null;
  private golpe = 0;
  private reloj = 0;
  private girando = true;
  private llegan: readonly number[] = [];
  private oidos: Phaser.GameObjects.Arc[] = [];

  constructor() {
    super('Entonadores', ['fondo_entonadores']);
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 1130;
    this.golpe = 0;
    this.reloj = 0;
    this.elegida = null;
    this.girando = true;
    this.llegan = [];
    this.oidos = [];
    const listo = hecho(partida, 'ritmo');
    this.ritmo = listo
      ? planRitmo(RITMO_INICIAL)!.reduce(moverRitmo, RITMO_INICIAL)
      : RITMO_INICIAL;
    pieza(this, 0, 0, 'fondo_entonadores');
    this.hoja = pieza(this, COMPUERTA.x, COMPUERTA.y, 'hoja_compuerta');
    this.levantar(listo ? 1 : 0, 0);
    this.maquinas = FUELLE_X.map((x, i) => this.montarMaquina(x, i));
    this.ruedas = this.ritmo.ruedas.map((rueda, i) =>
      pieza(this, this.ruedaX(i), RUEDA_Y, `rueda_${RUEDAS[rueda]}` as NombrePieza)
        .setScale(TAMANO_RUEDA / DENSIDAD)
        .setVisible(i !== SIN_RUEDA || hecho(partida, 'eje')),
    );
    this.marca = resplandor(this, 0, 0, 120, 0xfff0c0).setVisible(false);
    this.patron = pieza(this, FUELLE_X[CON_PATRON], 414, 'patron')
      .setAngle(-7)
      .setVisible(!hecho(partida, 'patron'));
    polvo(this);

    this.arco('izquierda', 'plaza');
    this.objeto({
      ...ESCALERA,
      ancho: 130,
      alto: 120,
      desde: 1180,
      alUsar: () => this.trepar({ hueco: 1236, pie: 550, borde: 558 }, 'columnas'),
      a: 'columnas',
      pasa: true,
    });
    FUELLE_X.forEach((x, i) => {
      const cerca = (): number | null =>
        toca(this.partida, 'ritmo') && Math.abs(this.afinador.x - x) < 620 ? null : x + 40;
      this.objeto({
        x: this.ruedaX(i),
        y: RUEDA_Y,
        ancho: 126,
        alto: 130,
        desde: cerca,
        alUsar: () => this.tocarRueda(i),
        con: {
          rueda: () => this.ponerRueda(),
          zancuda: () => this.prestarRueda(),
          oreja: () => this.oirTubo(i),
        },
      });
      this.objeto({
        x: x + 42,
        y: 436,
        ancho: 246,
        alto: 138,
        desde: cerca,
        alUsar: () => this.tocarHermano(i),
        con: {
          parche: () => this.remendar(),
          rueda: () => this.ponerRueda(),
          zancuda: () => this.prestarRueda(),
          oreja: () => this.oirTubo(i),
        },
        // Por delante del afinador, que suele estar justo ahí.
      }).setDepth(0.5);
    });
    this.interesa('zancuda', this.ruedaX(SIN_RUEDA), () => toca(this.partida, 'eje'));
    this.interesa('oreja', FUELLE_X[1], () => toca(this.partida, 'ritmo'));
    this.objeto({
      x: COMPUERTA.x,
      y: 390,
      ancho: 170,
      alto: 200,
      desde: COMPUERTA.x - 60,
      alUsar: () =>
        hayPaso(this.partida, 'entonadores', 'muralla') ? this.salirFuera() : this.tocarCompuerta(),
      a: 'muralla',
      pasa: hayPaso(partida, 'entonadores', 'muralla'),
    });
  }

  private ruedaX(i: number): number {
    return FUELLE_X[i]! + HERMANO.dx;
  }

  private montarMaquina(x: number, i: number): Maquina {
    const { partida } = this;
    pieza(this, this.ruedaX(i), RUEDA_Y, 'eje').setScale(0.9 / DENSIDAD);
    const fuelle = pieza(this, x, BASE, 'fuelle_alto').setScale(TAMANO_FUELLE / DENSIDAD);
    const roto = pieza(this, x, 420, hecho(partida, 'fuelles') ? 'remiendo' : 'roto');
    const hermano = pieza(this, x + HERMANO.dx, HERMANO.y, `hermano_${HERMANOS[i]!}`).setVisible(
      !reunidos(partida),
    );
    const tapa = pieza(this, x, BASE - 130, 'fuelle_tapa').setScale(TAMANO_FUELLE / DENSIDAD);
    const bx = COMPUERTA.x + (i - 1) * 52;
    const bombilla = pieza(this, bx, BOMBILLA_Y, 'accion_no').setScale(1.1 / DENSIDAD);
    const brillo = resplandor(this, bx, BOMBILLA_Y, 58, COLORES[i]).setAlpha(0);
    return { fuelle, tapa, roto, hermano, bombilla, brillo, aire: 0 };
  }

  /** Quién bombea: hace falta el fuelle sin agujeros y la rueda en su sitio. */
  private bombea(i: number): boolean {
    return hecho(this.partida, 'fuelles') && (i !== SIN_RUEDA || hecho(this.partida, 'eje'));
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.girando) {
      this.ruedas.forEach((rueda, i) => {
        // Una vuelta entera de la rueda es un golpe de fuelle.
        if (this.bombea(i)) rueda.angle += (360 * delta) / (periodo(this.ritmo, i) * GOLPE_MS);
      });
    }
    this.reloj += delta;
    while (this.reloj >= GOLPE_MS) {
      this.reloj -= GOLPE_MS;
      this.golpe++;
      this.golpear();
    }
    for (const { fuelle, tapa, roto, aire } of this.maquinas) {
      const alto = 1 - aire * 0.42;
      fuelle.scaleY = (TAMANO_FUELLE * alto) / DENSIDAD;
      tapa.y = BASE - 6 - 128 * alto;
      roto.y = BASE - 72 * alto;
    }
  }

  /** Un golpe del compás: aprieta quien le toque y llega el aire de quien apretó hace un rato. */
  private golpear(): void {
    this.maquinas.forEach((maquina, i) => {
      if (!this.bombea(i) || !aprieta(this.ritmo, i, this.golpe)) return;
      this.tweens.add({ targets: maquina, aire: 1, duration: 170, yoyo: true, ease: 'Quad.out' });
      this.tweens.add({
        targets: maquina.hermano,
        y: HERMANO.y - 26,
        duration: 150,
        yoyo: true,
        ease: 'Quad.out',
      });
      if (!reunidos(this.partida)) sonido.efecto('golpeSeco');
      void this.enviarAire(i);
    });
  }

  private async enviarAire(i: number): Promise<void> {
    const camino = CONDUCTOS[i]!;
    const tramos = camino.slice(1).map(([x, y], n) => {
      const [ax, ay] = camino[n]!;
      return { ax, ay, x, y, largo: Math.hypot(x - ax, y - ay) };
    });
    const total = tramos.reduce((suma, { largo }) => suma + largo, 0);
    const aire = pieza(this, camino[0]![0], camino[0]![1], 'bocanada').setTint(COLORES[i]);
    aire.setScale(0.85 / DENSIDAD);
    const antes = this.ritmo;
    await this.durante(TUBOS[i]! * GOLPE_MS - 30, (t) => {
      let falta = t * total;
      for (const { ax, ay, x, y, largo } of tramos) {
        if (falta > largo) {
          falta -= largo;
          continue;
        }
        const parte = falta / largo;
        aire.setPosition(ax + (x - ax) * parte, ay + (y - ay) * parte);
        return;
      }
    });
    aire.destroy();
    // Si han cambiado el ritmo por el camino, ese aire ya no cuenta.
    if (antes === this.ritmo) this.llegar(i);
  }

  /** Cada bocanada enciende su luz y empuja la compuerta: solo la levantan las tres a la vez. */
  private llegar(i: number): void {
    const { bombilla, brillo } = this.maquinas[i]!;
    cambiarPieza(bombilla, 'accion_si').setTint(COLORES[i]!);
    brillo.setAlpha(0.95);
    this.tweens.killTweensOf(brillo);
    this.tweens.add({
      targets: brillo,
      alpha: 0,
      duration: GOLPE_MS * 2.6,
      onComplete: () => cambiarPieza(bombilla, 'accion_no').clearTint(),
    });
    if (!reunidos(this.partida)) sonido.efecto(NOTAS[i]!);
    this.llegan = [...this.llegan, i];
    if (this.llegan.length === 1) {
      this.time.delayedCall(90, () => {
        const juntos = this.llegan.length;
        this.llegan = [];
        if (hecho(this.partida, 'ritmo')) return;
        if (juntos < HERMANOS.length) this.levantar([0, 0.07, 0.24][juntos]!, 140, true);
        else if (toca(this.partida, 'ritmo')) void this.actuar(() => this.abrirCompuerta());
      });
    }
  }

  private levantar(parte: number, ms: number, cae = false): void {
    const y = COMPUERTA.y - COMPUERTA.alto * parte;
    // Se recoge dentro de la plancha, que la tapa por arriba.
    const poner = (t: number): void => {
      const dy = this.hoja.y + (y - this.hoja.y) * t;
      this.hoja.setY(dy);
      const tapada = (COMPUERTA.y - dy) / COMPUERTA.alto;
      this.hoja.setCrop(0, tapada * this.hoja.height * 0.92, this.hoja.width, this.hoja.height);
    };
    if (ms === 0) {
      poner(1);
      return;
    }
    const desde = this.hoja.y;
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      yoyo: cae,
      ease: 'Quad.out',
      onUpdate: (tween) => {
        this.hoja.setY(desde);
        poner(tween.getValue() ?? 1);
      },
    });
  }

  protected override alEntrar(): void {}

  protected override siguiente(): { x: number; y: number } | null {
    const { partida } = this;
    if (toca(partida, 'patron')) return { x: FUELLE_X[CON_PATRON], y: 414 };
    if (toca(partida, 'fuelles')) return { x: FUELLE_X[0], y: 420 };
    if (toca(partida, 'eje')) return { x: this.ruedaX(SIN_RUEDA), y: RUEDA_Y };
    if (!toca(partida, 'ritmo')) return null;
    const accion = planRitmo(this.ritmo)?.[0];
    if (!accion) return null;
    if (accion.tipo === 'retrasar') return { x: this.ruedaX(accion.hermano), y: 440 };
    const cual = this.elegida === accion.uno ? accion.otro : accion.uno;
    return { x: this.ruedaX(cual), y: RUEDA_Y };
  }

  private async tocarHermano(i: number): Promise<void> {
    const { partida } = this;
    const { hermano } = this.maquinas[i]!;
    await this.afinador.actuar();
    if (i === CON_PATRON && toca(partida, 'patron')) {
      this.patron.setVisible(false);
      this.progresar(completar(partida, 'patron'));
      await this.recoger('patron', FUELLE_X[CON_PATRON], 414);
      return;
    }
    if (reunidos(partida)) {
      sonido.efecto('golpeSeco');
      return;
    }
    if (toca(partida, 'ritmo')) {
      this.soltarRueda();
      // Se salta un golpe: a partir de ahora entra uno más tarde.
      this.ritmo = moverRitmo(this.ritmo, { tipo: 'retrasar', hermano: i });
      sonido.efecto('boton');
      this.tweens.add({ targets: hermano, angle: { from: -9, to: 9 }, duration: 90, yoyo: true });
      const { x } = hermano;
      const espera = pieza(this, x, HERMANO.y - 170, 'boton_esperar').setScale(0.34 / DENSIDAD);
      this.tweens.add({
        targets: espera,
        y: '-=26',
        alpha: 0,
        delay: 250,
        duration: 420,
        onComplete: () => espera.destroy(),
      });
      await this.esperar(120);
      hermano.setAngle(0);
      return;
    }
    if (hecho(partida, 'ritmo')) {
      sonido.efecto(NOTAS[i]!);
      return;
    }
    // Se da la vuelta, enfadado.
    sonido.efecto('fallo');
    this.tweens.add({
      targets: hermano,
      angle: { from: -7, to: 7 },
      duration: 80,
      yoyo: true,
      repeat: 2,
      onComplete: () => hermano.setAngle(0),
    });
    await this.esperar(420);
    if (!hecho(partida, 'fuelles')) this.pensar(['parche', 'fuelle'], 2400);
    else this.pensar(['rueda'], 2400);
  }

  /** Primero una rueda y luego otra: se cambian el sitio. */
  private async tocarRueda(i: number): Promise<void> {
    await this.afinador.actuar();
    if (!toca(this.partida, 'ritmo')) {
      sonido.efecto('golpeSeco');
      await this.esperar(200);
      if (i === SIN_RUEDA && !hecho(this.partida, 'eje')) this.pensar(['rueda'], 2200);
      return;
    }
    const { elegida } = this;
    if (elegida === null || elegida === i) {
      this.elegida = elegida === i ? null : i;
      sonido.efecto('boton');
      this.marca.setVisible(this.elegida !== null).setPosition(this.ruedaX(i), RUEDA_Y);
      return;
    }
    this.soltarRueda();
    this.girando = false;
    sonido.efecto('valvula');
    const [a, b] = [this.ruedas[elegida]!, this.ruedas[i]!];
    this.tweens.add({ targets: a, x: b.x, duration: 420, ease: 'Sine.inOut' });
    this.tweens.add({ targets: b, x: a.x, duration: 420, ease: 'Sine.inOut' });
    this.tweens.add({ targets: a, y: RUEDA_Y - 60, duration: 210, yoyo: true, ease: 'Sine.out' });
    this.tweens.add({ targets: b, y: RUEDA_Y + 40, duration: 210, yoyo: true, ease: 'Sine.out' });
    await this.esperar(440);
    [this.ruedas[elegida], this.ruedas[i]] = [b, a];
    this.ritmo = moverRitmo(this.ritmo, { tipo: 'cambiar', uno: elegida, otro: i });
    this.girando = true;
    sonido.efecto('golpeSeco');
  }

  private soltarRueda(): void {
    this.elegida = null;
    this.marca.setVisible(false);
  }

  private async remendar(): Promise<void> {
    if (!toca(this.partida, 'fuelles')) return;
    this.empunar(null);
    for (const [i, { roto }] of this.maquinas.entries()) {
      await this.caminar(FUELLE_X[i]! + 40);
      this.afinador.mirarA(FUELLE_X[i]!);
      await this.afinador.actuar();
      cambiarPieza(roto, 'remiendo').setScale(1.5 / DENSIDAD);
      this.tweens.add({ targets: roto, scale: 1 / DENSIDAD, duration: 220, ease: 'Back.out' });
      sonido.efecto('tijera');
      await this.esperar(320);
    }
    this.progresar(completar(this.partida, 'fuelles'));
    sonido.efecto('acierto');
    await this.esperar(500);
  }

  private async ponerRueda(): Promise<void> {
    if (!toca(this.partida, 'eje')) return;
    const rueda = this.ruedas[SIN_RUEDA]!;
    await this.caminar(this.ruedaX(SIN_RUEDA) + 70);
    this.afinador.mirarA(rueda.x);
    this.empunar(null);
    rueda.setVisible(true).setPosition(this.afinador.x, this.afinador.y - 80);
    this.tweens.add({ targets: rueda, x: this.ruedaX(SIN_RUEDA), duration: 520 });
    this.tweens.add({ targets: rueda, y: RUEDA_Y, duration: 520, ease: 'Back.out' });
    await this.esperar(540);
    sonido.efecto('golpeSeco');
    this.progresar(completar(this.partida, 'eje'));
    this.destellar(rueda.x, RUEDA_Y, 130);
    sonido.efecto('acierto');
    await this.esperar(500);
  }

  /** Zancuda se saca una rueda del reloj de la barriga y la encaja sin tener que agacharse nadie. */
  private async prestarRueda(): Promise<void> {
    const zancuda = this.mandar('zancuda');
    if (!toca(this.partida, 'eje')) {
      this.brincar(zancuda);
      this.licenciar('zancuda');
      await this.esperar(300);
      return;
    }
    const eje = this.ruedaX(SIN_RUEDA);
    await this.adelantar(zancuda, eje + 70, zancuda.y, 900);
    zancuda.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(500);
    zancuda.mostrar('afinada');
    const rueda = this.ruedas[SIN_RUEDA]!;
    const plena = rueda.scale;
    rueda.setVisible(true).setPosition(zancuda.x, zancuda.y - 130);
    this.tweens.add({ targets: rueda, x: eje, duration: 620 });
    this.tweens.add({ targets: rueda, y: RUEDA_Y, duration: 620, ease: 'Back.out' });
    this.tweens.add({ targets: rueda, scale: { from: plena * 0.3, to: plena }, duration: 620 });
    await this.esperar(640);
    sonido.efecto('golpeSeco');
    this.progresar(completar(this.partida, 'eje'));
    this.destellar(eje, RUEDA_Y, 130);
    sonido.efecto('acierto');
    await this.esperar(500);
    this.licenciar('zancuda');
  }

  /** Con la oreja en el tubo se cuentan los golpes que tarda su aire en llegar arriba. */
  private async oirTubo(i: number): Promise<void> {
    void this.afinador.hacer('escucha');
    for (const punto of this.oidos) punto.destroy();
    this.oidos = [];
    await this.esperar(380);
    const tarda = TUBOS[i]!;
    for (let n = 0; n < tarda; n++) {
      sonido.efecto(NOTAS[i]!);
      const punto = this.add
        .circle(this.ruedaX(i) + (n - (tarda - 1) / 2) * 30, RUEDA_Y - 92, 10, COLORES[i])
        .setStrokeStyle(3, 0x2a160c);
      this.oidos.push(punto);
      this.tweens.add({
        targets: punto,
        scale: { from: 0, to: 1 },
        duration: 200,
        ease: 'Back.out',
      });
      await this.esperar(GOLPE_MS);
    }
    const puntos = this.oidos;
    this.tweens.add({ targets: puntos, alpha: 0, delay: 6500, duration: 600 });
  }

  /** Con el aire de vuelta se sale por donde sale él. La primera vez se ve dónde vivía. */
  private async salirFuera(): Promise<void> {
    sonido.efecto('soplido');
    this.bocanada(COMPUERTA.x, 440, 150, 2.6);
    this.afinador.mirarA(COMPUERTA.x);
    this.afinador.andar();
    this.tweens.add({
      targets: this.afinador,
      x: COMPUERTA.x,
      y: 500,
      scaleX: 0.8 * Math.sign(this.afinador.scaleX),
      scaleY: 0.8,
      duration: 600,
    });
    await this.esperar(620);
    if (this.partida.visitadas.includes('muralla')) {
      await this.viajar('muralla', 'izquierda');
      return;
    }
    this.progresar(irA(this.partida, 'muralla'));
    await this.contar('fuera', 'Muralla', 130);
  }

  private async tocarCompuerta(): Promise<void> {
    await this.afinador.actuar();
    if (hecho(this.partida, 'ritmo')) {
      sonido.efecto('soplido');
      this.bocanada(COMPUERTA.x, 430, 120, 2.6);
      this.afinador.perderGorro();
      await this.esperar(1100);
      return;
    }
    sonido.efecto('golpeSeco');
    await this.esperar(200);
    this.pensar(['ondas1', 'ondas1', 'ondas1'], 2400);
  }

  /** Las tres bocanadas llegan juntas y la compuerta sube. */
  private async abrirCompuerta(): Promise<void> {
    if (!acompasados(this.ritmo) || new Set(llegadas(this.ritmo)).size !== 1) return;
    this.progresar(completar(this.partida, 'ritmo'));
    this.soltarRueda();
    sonido.efecto('porton');
    this.levantar(1, 900);
    sacudir(this, 700, 0.005);
    await this.esperar(700);
    for (let i = 0; i < 4; i++) {
      this.bocanada(COMPUERTA.x, 440, 170, 3);
      sonido.efecto(i % 2 ? 'soplido' : 'victoria');
      await this.esperar(380);
    }
    // Se miran por primera vez en mucho tiempo.
    for (const { hermano } of this.maquinas) {
      this.tweens.add({
        targets: hermano,
        angle: { from: -8, to: 8 },
        duration: 180,
        yoyo: true,
        repeat: 3,
        onComplete: () => hermano.setAngle(0),
      });
    }
    await this.esperar(1300);
  }
}
