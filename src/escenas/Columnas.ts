import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import {
  corrientes,
  igualadas,
  iniciarColumnas,
  moverColumnas,
  planColumnas,
  type EstadoColumnas,
} from '../logica/columnas';
import { completar, hayPaso, hecho, reunidos, toca } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const COLUMNA_X = [400, 540, 680, 820] as const;
const LLAVE_X = [470, 610, 750] as const;
const PASARELA = 354;
const PASO_Y = 668;
/** Con dos medidas de agua, la tabla queda a ras del suelo. */
const alturaTabla = (nivel: number): number => 602 - (nivel - 2) * 34;
const ALTO_AGUA = 200;
const CANO = { x: 930, y: 322 };
const COSTADO = { x: 1090, y: 508 };
const ESCALA_X = 1231;
const ORILLA = 948;
const AGUADORA = { tamano: 0.62, orilla: 1010, suelo: 560 };
/** Los dos cubos que cuelgan de la pasarela: cada uno da para un viaje. */
const CUBOS = { x: 296, paso: 44, y: 372, tamano: 0.62 };

/**
 * El aljibe. Puzle: taponar la fuga y dejar las cuatro columnas de agua a la misma altura, abriendo y
 * cerrando llaves entre respiración y respiración de quien duerme al otro lado del muro. Si por el puente
 * de Zancuda se va y se viene, la Aguadora ha podido ir por cubos.
 */
export class Columnas extends Exploracion {
  private agua: EstadoColumnas = iniciarColumnas();
  private columnas!: readonly Imagen[];
  private tablas!: readonly Imagen[];
  private llaves!: readonly Imagen[];
  private pasos!: readonly Imagen[];
  private chorro!: Imagen;
  private tapon!: Imagen;
  private costado!: Imagen;
  private aviso!: Imagen;
  private aguadora!: Imagen;
  /** Los que quedan colgados, y el que lleva la Aguadora con agua. */
  private colgados: Phaser.GameObjects.Container[] = [];
  private lleno: Phaser.GameObjects.Container | null = null;
  private soga!: Phaser.GameObjects.Rectangle;

  constructor() {
    super('Columnas', ['fondo_columnas']);
  }

  protected override montar(): void {
    const { partida } = this;
    const nivelada = hecho(partida, 'nivel');
    this.entrada = 1180;
    this.limites = [nivelada ? 130 : ORILLA, 1190];
    this.agua = nivelada
      ? planColumnas(iniciarColumnas())!.reduce(moverColumnas, iniciarColumnas())
      : iniciarColumnas(partida.zancuda === 'seQueda');
    this.lleno = null;
    pieza(this, 0, 0, 'fondo_columnas');
    this.costado = pieza(this, COSTADO.x, COSTADO.y, 'costado')
      .setScale(0.98 / DENSIDAD)
      .setVisible(!hecho(partida, 'aliento'));
    this.tweens.add({
      targets: this.costado,
      scaleX: 1.03 / DENSIDAD,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.columnas = this.agua.niveles.map((nivel, i) =>
      pieza(this, COLUMNA_X[i]!, alturaTabla(nivel) + 12, 'agua'),
    );
    this.pasos = LLAVE_X.map((x) => pieza(this, x, PASO_Y, 'paso_no'));
    this.tablas = this.agua.niveles.map((nivel, i) =>
      pieza(this, COLUMNA_X[i]!, alturaTabla(nivel), 'flotador'),
    );
    this.agua.niveles.forEach((nivel, i) => this.nivelar(i, alturaTabla(nivel)));
    this.llaves = LLAVE_X.map((x) =>
      pieza(this, x, PASARELA - 14, 'valvula').setScale(0.8 / DENSIDAD),
    );
    this.chorro = pieza(this, CANO.x, CANO.y, 'chorro').setVisible(!hecho(partida, 'fuga'));
    this.tweens.add({
      targets: this.chorro,
      scaleX: 0.86 / DENSIDAD,
      duration: 90,
      yoyo: true,
      repeat: -1,
    });
    this.tapon = pieza(this, CANO.x, CANO.y + 18, 'tapon')
      .setFlipY(true)
      .setVisible(hecho(partida, 'fuga'));
    this.aviso = pieza(this, COSTADO.x, 300, 'aliento_inspira')
      .setScale(0.72 / DENSIDAD)
      .setFlipX(true)
      .setVisible(toca(partida, 'nivel'));
    const arriba = toca(partida, 'nivel');
    this.aguadora = pieza(
      this,
      arriba ? 540 : AGUADORA.orilla,
      arriba ? PASARELA : AGUADORA.suelo,
      'aguadora',
    )
      .setScale(AGUADORA.tamano / DENSIDAD)
      .setVisible(!reunidos(partida));
    this.soga = this.add
      .rectangle(0, PASARELA, 4, 10, 0x9a7a48)
      .setOrigin(0.5, 0)
      .setVisible(false);
    this.colgados = Array.from({ length: this.agua.viajes }, (_, i) =>
      this.add
        .container(CUBOS.x + i * CUBOS.paso, CUBOS.y, [pieza(this, 0, 0, 'cubo')])
        .setScale(CUBOS.tamano),
    );
    polvo(this);
    this.pintar();

    this.objeto({
      x: 66,
      y: 400,
      ancho: 130,
      alto: 260,
      desde: 130,
      alUsar: () => this.cruzarArco(),
      a: 'garganta',
    });
    this.objeto({
      x: ESCALA_X,
      y: 390,
      ancho: 110,
      alto: 440,
      desde: 1190,
      alUsar: () => this.trepar({ escala: ESCALA_X, pie: 512, travesano: 458 }, 'entonadores'),
      a: 'entonadores',
      pasa: true,
    });
    this.objeto({
      x: CANO.x,
      y: 400,
      ancho: 104,
      alto: 220,
      desde: 1000,
      alUsar: () => this.tocarCano(),
      con: { tapon: () => this.taponar() },
    });
    this.objeto({
      x: COSTADO.x,
      y: 410,
      ancho: 170,
      alto: 200,
      desde: 1000,
      alUsar: () => this.darPalmada(),
    });
    LLAVE_X.forEach((x, i) => {
      this.objeto({
        x,
        y: PASARELA - 20,
        ancho: 128,
        alto: 130,
        desde: null,
        alUsar: () => this.girarLlave(i),
      });
    });
    if (this.agua.viajes === 0) return;
    COLUMNA_X.forEach((x, i) => {
      this.objeto({
        x,
        y: 570,
        ancho: 128,
        alto: 290,
        desde: null,
        alUsar: () => this.llevarCubo(i),
      });
    });
  }

  protected override alEntrar(): void {}

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'fuga')) return { x: CANO.x, y: 380 };
    if (!toca(this.partida, 'nivel')) return null;
    const accion = planColumnas(this.agua)?.[0];
    if (!accion) return null;
    if (accion.tipo === 'llave') return { x: LLAVE_X[accion.llave]!, y: PASARELA - 14 };
    if (accion.tipo === 'cubo') return { x: COLUMNA_X[accion.columna]!, y: 560 };
    return { x: COSTADO.x, y: 430 };
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    if (this.soga.visible) return;
    this.lleno?.setPosition(this.aguadora.x + 34, this.aguadora.y - 34);
  }

  /** Sube o baja el agua de una columna, con la tabla que flota encima. */
  private nivelar(i: number, y: number): void {
    this.tablas[i]!.setY(y);
    this.columnas[i]!.setY(y + 12).setScale(1.12 / DENSIDAD, (740 - y) / ALTO_AGUA / DENSIDAD);
  }

  private pintar(): void {
    this.agua.abiertas.forEach((abierta, i) => {
      cambiarPieza(this.pasos[i]!, abierta ? 'paso_si' : 'paso_no');
    });
    cambiarPieza(this.aviso, `aliento_${this.agua.aliento}`);
  }

  private async cruzarArco(): Promise<void> {
    if (hayPaso(this.partida, 'columnas', 'garganta')) {
      await this.salir('izquierda', 'garganta');
      return;
    }
    // Desde esta orilla no se llega.
    this.afinador.mirarA(0);
    sonido.efecto('agua');
    this.pensar(this.dibujosPista(0), 2200);
    await this.esperar(200);
  }

  private async tocarCano(): Promise<void> {
    await this.afinador.actuar();
    if (hecho(this.partida, 'fuga')) {
      sonido.efecto('golpeSeco');
      return;
    }
    sonido.efecto('agua');
    this.afinador.recibirGolpe();
    await this.esperar(400);
    this.pensar(['tapon', 'cano'], 2200);
  }

  private async taponar(): Promise<void> {
    if (!toca(this.partida, 'fuga')) return this.tocarCano();
    this.empunar(null);
    const { x, y } = this.tapon;
    this.tapon.setVisible(true).setPosition(this.afinador.x - 30, this.afinador.y - 90);
    this.tweens.add({ targets: this.tapon, x, y, duration: 420, ease: 'Back.in' });
    await this.esperar(430);
    sonido.efecto('corcho');
    this.tweens.add({ targets: this.chorro, alpha: 0, duration: 200 });
    this.progresar(completar(this.partida, 'fuga'));
    this.onda(x, y);
    await this.esperar(500);
    sonido.efecto('acierto');
    // La Aguadora ya no tiene que sujetar el cubo: sube a las llaves.
    this.tweens.add({ targets: this.aguadora, y: '-=24', duration: 160, yoyo: true, repeat: 1 });
    await this.esperar(700);
    await this.durante(1100, (t) => {
      this.aguadora.setPosition(
        AGUADORA.orilla + (540 - AGUADORA.orilla) * t,
        AGUADORA.suelo + (PASARELA - AGUADORA.suelo) * t - 150 * Math.sin(Math.PI * t),
      );
    });
    sonido.efecto('golpeSeco');
    this.aviso.setVisible(true);
    await this.esperar(200);
  }

  /** El afinador señala una llave y ella corre a girarla. */
  private async girarLlave(i: number): Promise<void> {
    this.afinador.mirarA(LLAVE_X[i]!);
    await this.afinador.actuar();
    if (!toca(this.partida, 'nivel')) {
      sonido.efecto('golpeSeco');
      await this.esperar(250);
      if (toca(this.partida, 'fuga') || !hecho(this.partida, 'fuga')) {
        this.pensar(['tapon', 'cano'], 2200);
      }
      return;
    }
    await this.correrA(LLAVE_X[i]! - 34);
    this.agua = moverColumnas(this.agua, { tipo: 'llave', llave: i });
    sonido.efecto('valvula');
    this.tweens.add({ targets: this.llaves[i]!, angle: '+=90', duration: 240 });
    await this.esperar(240);
    this.pintar();
    await this.esperar(60);
  }

  private async correrA(x: number): Promise<void> {
    const lejos = Math.abs(this.aguadora.x - x);
    this.tweens.add({ targets: this.aguadora, x, duration: lejos * 2.2 + 60, ease: 'Sine.inOut' });
    if (lejos > 10) {
      this.tweens.add({
        targets: this.aguadora,
        angle: { from: -5, to: 5 },
        duration: 90,
        yoyo: true,
        repeat: Math.ceil((lejos * 2.2) / 180),
        onComplete: () => this.aguadora.setAngle(0),
      });
    }
    await this.esperar(lejos * 2.2 + 80);
  }

  /** La Aguadora llena un cubo en una columna y lo vacía en otra. */
  private async llevarCubo(i: number): Promise<void> {
    this.afinador.mirarA(COLUMNA_X[i]!);
    await this.afinador.actuar();
    const antes = this.agua;
    const despues = moverColumnas(antes, { tipo: 'cubo', columna: i });
    if (!toca(this.partida, 'nivel') || despues === antes) {
      sonido.efecto(hecho(this.partida, 'fuga') ? 'agua' : 'golpeSeco');
      await this.esperar(260);
      if (!hecho(this.partida, 'fuga')) this.pensar(['tapon', 'cano'], 2200);
      return;
    }
    this.agua = despues;
    const saca = antes.cubo === null;
    if (saca) {
      const cubo = this.colgados.pop()!;
      await this.correrA(cubo.x + 40);
      this.lleno = cubo;
    }
    const cubo = this.lleno!;
    await this.correrA(COLUMNA_X[i]! - 24);
    const [desde, hasta] = [antes, despues].map(({ niveles }) => alturaTabla(niveles[i]!));
    this.soga.setPosition(COLUMNA_X[i]!, PASARELA).setVisible(true);
    const bajar = (de: number, a: number, ms: number): Promise<void> =>
      this.durante(
        ms,
        (t) => {
          const y = de + (a - de) * t;
          cubo.setPosition(COLUMNA_X[i]!, y);
          this.soga.setSize(4, Math.max(1, y - PASARELA));
        },
        'Sine.inOut',
      );
    // El asa queda por encima de la tabla.
    const fondo = Math.min(desde!, hasta!) - 34;
    sonido.efecto('valvula');
    await bajar(PASARELA + 6, fondo, 420);
    sonido.efecto('agua');
    if (saca) cubo.add(pieza(this, 0, 0, 'cubo_agua'));
    else cubo.removeAt(1, true);
    await this.durante(360, (t) => this.nivelar(i, desde! + (hasta! - desde!) * t), 'Sine.inOut');
    await bajar(fondo, PASARELA + 6, 380);
    this.soga.setVisible(false);
    if (!saca) await this.dejarCubo(cubo, antes.cubo === i);
    if (igualadas(this.agua)) await this.tenderPuente();
  }

  /** Vacío, vuelve a su sitio si no se ha gastado el viaje; si no, se le escurre de las manos. */
  private async dejarCubo(cubo: Phaser.GameObjects.Container, devuelto: boolean): Promise<void> {
    this.lleno = null;
    if (devuelto) {
      this.colgados.push(cubo);
      const x = CUBOS.x + (this.colgados.length - 1) * CUBOS.paso;
      this.tweens.add({ targets: cubo, x, y: CUBOS.y, duration: 420, ease: 'Sine.inOut' });
      await this.esperar(440);
      return;
    }
    this.tweens.add({
      targets: cubo,
      y: 700,
      angle: 130,
      alpha: 0,
      duration: 520,
      ease: 'Quad.in',
      onComplete: () => cubo.destroy(),
    });
    await this.esperar(420);
    sonido.efecto('agua');
  }

  private async darPalmada(): Promise<void> {
    this.afinador.mirarA(COSTADO.x);
    await this.afinador.actuar();
    sonido.efecto('palmada');
    this.onda(COSTADO.x - 40, 440);
    await this.esperar(240);
    if (!this.costado.visible) return;
    const inspira = this.agua.aliento === 'inspira';
    sonido.efecto(this.agua.aliento);
    this.tweens.add({
      targets: this.costado,
      scaleY: (inspira ? 1.12 : 0.9) / DENSIDAD,
      duration: 520,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    if (!toca(this.partida, 'nivel')) {
      await this.esperar(900);
      if (!hecho(this.partida, 'nivel')) this.pensar(['tapon', 'cano'], 2200);
      return;
    }
    const antes = this.agua;
    const pasan = corrientes(antes);
    this.agua = moverColumnas(antes, { tipo: 'respirar' });
    await this.esperar(300);
    if (pasan.length) sonido.efecto('agua');
    for (const [de, a] of pasan) {
      const gota = resplandor(this, COLUMNA_X[de]!, PASO_Y, 60, 0x9fe6e0).setAlpha(0.8);
      this.tweens.add({
        targets: gota,
        x: COLUMNA_X[a]!,
        alpha: 0,
        duration: 620,
        onComplete: () => gota.destroy(),
      });
    }
    await this.durante(
      620,
      (t) => {
        this.agua.niveles.forEach((nivel, i) => {
          const [desde, hasta] = [alturaTabla(antes.niveles[i]!), alturaTabla(nivel)];
          this.nivelar(i, desde + (hasta - desde) * t);
        });
      },
      'Sine.inOut',
    );
    this.pintar();
    if (igualadas(this.agua)) await this.tenderPuente();
  }

  /** Las cuatro tablas quedan en línea y se puede cruzar. */
  private async tenderPuente(): Promise<void> {
    this.progresar(completar(this.partida, 'nivel'));
    this.limites = [130, 1190];
    this.aviso.setVisible(false);
    for (const cubo of [...this.colgados, this.lleno]) {
      if (cubo) this.tweens.add({ targets: cubo, alpha: 0, duration: 400 });
    }
    for (const [i, x] of COLUMNA_X.entries()) {
      this.destellar(x, 606, 90, 900, 0x9fe6e0);
      sonido.efecto((['largo', 'mediano', 'corto', 'acierto'] as const)[i]!);
      await this.esperar(220);
    }
    sonido.efecto('victoria');
    this.tweens.add({ targets: this.aguadora, y: '-=26', duration: 170, yoyo: true, repeat: 2 });
    await this.esperar(1100);
  }
}
