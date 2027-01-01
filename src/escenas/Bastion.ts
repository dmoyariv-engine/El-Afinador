import type * as Phaser from 'phaser';
import { APUNTE } from '../datos/textos';
import { sonido } from '../audio/sonido';
import type { Punto } from '../datos/criaturas';
import type { Habilidad } from '../datos/habilidades';
import { elegir } from '../graficos/Eleccion';
import { sacudir } from '../graficos/efectos';
import { DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Trompeton } from '../graficos/Trompeton';
import {
  iniciarPatio,
  moverPatio,
  PATIO,
  planPatio,
  PLATILLOS,
  type EstadoPatio,
  type PasoPatio,
} from '../logica/embestida';
import {
  completar,
  decidir,
  hecho,
  hayPaso,
  sabe,
  tiene,
  toca,
  tocaDecidir,
  viajan,
} from '../logica/partida';
import { mismo, type Direccion } from '../logica/rayo';
import { CAMINO, Exploracion, type Maestro } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;
type Sitio = { readonly x: number; readonly y: number };

const enX = (i: number): number => 388 + i * 84;
const enY = (j: number): number => 128 + j * 78;
const LOSA = { ancho: 84, alto: 78 };
/** Los pies de Trompetón, un poco por debajo del centro de su losa. */
const PIES = 30;
const DE_LEJOS = 0.4;
const DE_CERCA = 0.86;
/** El disco de cada platillo. Los de los lados y el de delante tienen pie; el de arriba cuelga. */
const DISCOS: Record<Direccion, Sitio> = {
  arriba: { x: 682, y: 60 },
  derecha: { x: 1124, y: 392 },
  abajo: { x: 682, y: 512 },
  izquierda: { x: 250, y: 392 },
};
const ALTO_PIE = 96;
const GRIETA = { x: 1030, y: 284 };
const ESCALA = { x: 1040, y: 338 };
/** Aquí sube a dar la cara cuando ya no le queda muro. */
const TROMPETON = { x: 900, y: 602 };
const ATAJO = { x: 78, y: 648, paso: 106 };
const ENTRE_GRITOS = 7600;
const SONIDO_DE: Record<Direccion, number> = { arriba: 6, derecha: 4, abajo: 0, izquierda: 2 };

/**
 * Bastión. Puzle: desde la muralla se ve el patio de abajo, donde Trompetón corre hacia el platillo que
 * suena y no para hasta chocar. Hay que llevarlo hasta la grieta con carrera suficiente para que la tire.
 * Carcoma puede sentarse en una losa para pararlo, y una chispa a sus pies lo frena en seco una vez.
 */
export class Bastion extends Exploracion {
  private patio: EstadoPatio = iniciarPatio();
  private heraldo: Trompeton | null = null;
  private cajones: readonly Imagen[] = [];
  private discos!: Readonly<Record<Direccion, Imagen>>;
  private grieta: Imagen | null = null;
  private luz: Imagen | null = null;
  private chispa: Imagen | null = null;
  private hastaGrito = 0;

  constructor() {
    super('Bastion', ['fondo_bastion']);
  }

  private get suelto(): boolean {
    return !hecho(this.partida, 'muro');
  }

  protected override montar(): void {
    const { partida } = this;
    this.entrada = 470;
    this.escala = 0.8;
    this.patio = iniciarPatio();
    this.hastaGrito = 3600;
    this.chispa = null;
    this.grieta = null;
    this.heraldo = null;
    // Todo lo del patio va por detrás de quien está en la muralla.
    pieza(this, 0, 0, 'fondo_bastion').setDepth(-1);
    if (this.suelto) {
      // Por la grieta se cuela la luz del otro lado.
      const luz = resplandor(this, GRIETA.x, GRIETA.y, 110).setAlpha(0.5);
      this.tweens.add({ targets: luz, alpha: 0.85, duration: 1300, yoyo: true, repeat: -1 });
      this.luz = luz;
      this.grieta = pieza(this, GRIETA.x, GRIETA.y, 'grieta_bastion').setScale(1.5 / DENSIDAD);
    } else this.abrirHueco();
    for (const [i, j] of PATIO.fijos) {
      pieza(this, enX(i), enY(j) + 14, 'estatua_patio')
        .setScale(0.62 / DENSIDAD)
        .setDepth(this.fila(j));
    }
    this.cajones = PATIO.cajones.map(([i, j]) =>
      pieza(this, enX(i), enY(j), 'cajon_patio')
        .setScale(0.86 / DENSIDAD)
        .setDepth(this.fila(j)),
    );
    this.discos = {
      arriba: this.montarPlatillo('arriba'),
      derecha: this.montarPlatillo('derecha'),
      abajo: this.montarPlatillo('abajo'),
      izquierda: this.montarPlatillo('izquierda'),
    };
    this.ponerHeraldo();

    this.arco('izquierda', 'torre');
    this.objeto({
      x: ESCALA.x,
      y: 390,
      ancho: 96,
      alto: 200,
      desde: ESCALA.x,
      alUsar: () => this.bajarAlPatio(),
      a: 'patio',
      pasa: hayPaso(partida, 'bastion', 'patio'),
    });
    if (this.suelto) {
      this.alFondo(
        this.objeto({
          x: enX(3.5),
          y: enY(2),
          ancho: LOSA.ancho * 8,
          alto: LOSA.alto * 5,
          desde: null,
          alUsar: () => this.tocarPatio(),
          con: {
            carcoma: () => this.sentarCarcoma(this.losaTocada()),
            chispa: () => this.echarChispa(this.losaTocada()),
          },
        }),
      );
    }
    for (const hacia of PLATILLOS) {
      const { x, y } = DISCOS[hacia];
      this.objeto({
        x,
        y,
        ancho: 120,
        alto: 92,
        desde: null,
        alUsar: () => this.tocarPlatillo(hacia),
      }).setDepth(0.5);
    }
    if (!this.suelto) {
      this.objeto({
        x: TROMPETON.x,
        y: TROMPETON.y - 90,
        ancho: 150,
        alto: 210,
        desde: TROMPETON.x - 170,
        alUsar: () => this.tratarConTrompeton(),
        con: { lengueta: () => this.tratarConTrompeton() },
      });
    }
    this.ponerAtajo('chispa', ATAJO.x, ATAJO.y, () => this.suelto && sabe(this.partida, 'chispa'));
    this.ponerAtajo(
      'carcoma',
      ATAJO.x + ATAJO.paso,
      ATAJO.y,
      () => this.suelto && viajan(this.partida).includes('carcoma'),
    );
  }

  private fila(j: number): number {
    return -0.4 + j * 0.02;
  }

  private montarPlatillo(hacia: Direccion): Imagen {
    const { x, y } = DISCOS[hacia];
    if (hacia === 'arriba') {
      this.add.rectangle(x, y - 40, 4, 80, 0x2a180c);
    } else pieza(this, x, y + ALTO_PIE, 'platillo_pie');
    return pieza(this, x, y, 'platillo_disco');
  }

  /** Dónde está ahora: abajo corriendo, arriba dando la cara, o ya no está. */
  private ponerHeraldo(): void {
    const { partida } = this;
    if (this.suelto) {
      const { x, y } = this.enLosa(this.patio.trompeton);
      this.heraldo = new Trompeton(this, x, y).setScale(DE_LEJOS);
      this.heraldo.setDepth(this.fila(this.patio.trompeton[1]));
      return;
    }
    // Si se va con él, ya es uno más de la fila.
    if (partida.trompeton === 'acompana' && hecho(partida, 'metales')) return;
    const animo = hecho(partida, 'trompeton') ? 'triste' : 'loca';
    this.heraldo = new Trompeton(this, TROMPETON.x, TROMPETON.y, animo).setScale(DE_CERCA);
    if (hecho(partida, 'metales')) this.heraldo.arreglar();
    else if (animo === 'triste') this.heraldo.mirar('abajo', 1);
  }

  private abrirHueco(): void {
    pieza(this, GRIETA.x + 10, GRIETA.y + 60, 'muro_boquete').setScale(0.52 / DENSIDAD);
    pieza(this, GRIETA.x - 50, GRIETA.y + 86, 'escombros').setScale(0.8 / DENSIDAD);
    pieza(this, ESCALA.x, ESCALA.y, 'escala_cuerda');
  }

  private enLosa([i, j]: Punto): Sitio {
    return { x: enX(i), y: enY(j) + PIES };
  }

  private losaTocada(): Punto {
    const { worldX, worldY } = this.input.activePointer;
    const acotar = (n: number, tope: number): number => Math.max(0, Math.min(tope, Math.round(n)));
    return [
      acotar((worldX - enX(0)) / LOSA.ancho, PATIO.columnas - 1),
      acotar((worldY - enY(0)) / LOSA.alto, PATIO.filas - 1),
    ];
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.heraldo?.actualizar(delta);
    if (!this.heraldo || hecho(this.partida, 'trompeton')) return;
    // Mientras nadie le haga caso, grita por gritar.
    this.hastaGrito -= delta;
    if (this.hastaGrito > 0 || this.enMano) return;
    this.hastaGrito = ENTRE_GRITOS;
    const { heraldo } = this;
    void heraldo.gritar(() => {
      sonido.efecto('trompetazo');
      const alto = this.suelto ? 60 : 130;
      this.onda(heraldo.x, heraldo.y - alto);
      if (!this.suelto) sacudir(this, 260, 0.004);
    });
  }

  protected override async alEntrar(): Promise<void> {
    const { partida } = this;
    if (tocaDecidir(partida, 'trompeton')) {
      if (this.vuelveA === null) await this.contar('heraldo', undefined, TROMPETON.x - 170);
      else await this.decidirTrompeton();
      return;
    }
    if (this.suelto) {
      this.sugerir(DISCOS.derecha);
      return;
    }
    if (toca(partida, 'trompeton') || toca(partida, 'metales')) {
      this.sugerir({ x: TROMPETON.x, y: TROMPETON.y - 80 });
    }
  }

  protected override maestro(habilidad: Habilidad): Maestro | null {
    const { heraldo } = this;
    if (habilidad !== 'voz' || !heraldo) return null;
    return {
      x: heraldo.x,
      y: heraldo.y - 150,
      gesto: () => {
        heraldo.hinchar(0.16, 260);
        sonido.corneta(3);
        this.time.delayedCall(700, () => heraldo.hinchar(0, 300));
      },
    };
  }

  protected override siguiente(): Sitio | null {
    if (this.suelto) {
      const accion = planPatio(this.patio)?.[0];
      return accion?.tipo === 'platillo' ? DISCOS[accion.hacia] : null;
    }
    const { partida } = this;
    if (toca(partida, 'trompeton') || (toca(partida, 'metales') && tiene(partida, 'lengueta'))) {
      return { x: TROMPETON.x, y: TROMPETON.y - 80 };
    }
    return null;
  }

  // --- El patio -------------------------------------------------------------

  private async tocarPlatillo(hacia: Direccion): Promise<void> {
    const disco = this.discos[hacia];
    await this.afinador.golpear();
    sonido.efecto('platillos');
    sonido.corneta(SONIDO_DE[hacia], 0.16);
    this.onda(disco.x, disco.y);
    this.tweens.add({ targets: disco, angle: 13, duration: 60, yoyo: true, repeat: 4 });
    if (!this.suelto) return this.esperar(260);
    await this.esperar(200);
    this.hastaGrito = ENTRE_GRITOS;
    await this.correr(hacia, moverPatio(this.patio, { tipo: 'platillo', hacia }));
  }

  /** Corre hacia el ruido hasta que algo lo para. */
  private async correr(hacia: Direccion, paso: PasoPatio): Promise<void> {
    const heraldo = this.heraldo!;
    this.patio = paso.estado;
    heraldo.mirar(hacia, 90);
    await this.esperar(130);
    const a = this.enLosa(paso.estado.trompeton);
    const ms = Math.max(1, paso.corre) * 105;
    if (paso.corre) {
      sonido.efecto('marchar');
      heraldo.setDepth(this.fila(paso.estado.trompeton[1]) + 0.01);
      this.tweens.add({ targets: heraldo, ...a, duration: ms, ease: 'Quad.in' });
      await this.esperar(ms);
      heraldo.setPosition(a.x, a.y);
    }
    if (paso.choca === 'grieta') return this.derribar();
    await this.chocar(hacia, paso);
    if (!planPatio(this.patio)) await this.recolocar();
  }

  private async chocar(hacia: Direccion, { choca, empujado, corre }: PasoPatio): Promise<void> {
    const heraldo = this.heraldo!;
    const [dx, dy] = { arriba: [0, -1], abajo: [0, 1], izquierda: [-1, 0], derecha: [1, 0] }[
      hacia
    ] as [number, number];
    this.tweens.add({
      targets: heraldo,
      x: heraldo.x + dx * 16,
      y: heraldo.y + dy * 14,
      duration: 70,
      yoyo: true,
    });
    if (choca === 'carcoma') {
      this.frenar();
      return this.esperar(420);
    }
    sonido.efecto(choca === 'cajon' ? 'planchazo' : 'golpeSeco');
    if (corre) sacudir(this, 140, 0.003);
    if (empujado !== null) {
      const [i, j] = this.patio.cajones[empujado]!;
      const cajon = this.cajones[empujado]!;
      cajon.setDepth(this.fila(j));
      this.tweens.add({ targets: cajon, x: enX(i), y: enY(j), duration: 220, ease: 'Quad.out' });
      this.polvareda(enX(i), enY(j) + 30, 0.7);
    }
    const { en, hacia: lado } = PATIO.grieta;
    if (choca === 'pared' && mismo(this.patio.trompeton, en) && hacia === lado && this.grieta) {
      // Cruje, pero sin carrera no cae.
      sonido.efecto('derrumbe');
      this.polvareda(GRIETA.x, GRIETA.y, 0.8);
      this.tweens.add({ targets: this.grieta, x: '+=5', duration: 40, yoyo: true, repeat: 5 });
      this.pensar(['trompeton', 'grieta'], 1700);
    }
    await this.esperar(300);
  }

  /** Contra Carcoma rebota en blando; una chispa solo sirve una vez. */
  private frenar(): void {
    if (this.chispa) {
      sonido.efecto('chispa');
      this.destellar(this.chispa.x, this.chispa.y, 90, 500);
      this.quitarEstorbo();
      return;
    }
    const carcoma = this.companero('carcoma');
    if (!carcoma) return;
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    this.time.delayedCall(420, () => carcoma.mostrar('afinada'));
  }

  private quitarEstorbo(): void {
    this.patio = moverPatio(this.patio, { tipo: 'carcoma', en: null }).estado;
    if (this.chispa) {
      this.tweens.killTweensOf(this.chispa);
      this.chispa.destroy();
    }
    this.chispa = null;
  }

  /** Ya no hay manera: los cajones vuelven a su sitio y él, al principio. */
  private async recolocar(): Promise<void> {
    this.quitarEstorbo();
    if (this.presentes().includes('carcoma')) this.recogerCarcoma();
    await this.esperar(500);
    this.patio = iniciarPatio();
    const heraldo = this.heraldo!;
    sonido.efecto('carraca');
    PATIO.cajones.forEach(([i, j], n) => {
      const cajon = this.cajones[n]!;
      cajon.setDepth(this.fila(j));
      this.tweens.add({ targets: cajon, x: enX(i), y: enY(j), duration: 700, ease: 'Sine.inOut' });
    });
    heraldo.mirar('izquierda');
    this.tweens.add({ targets: heraldo, ...this.enLosa(PATIO.sale), duration: 800 });
    await this.esperar(820);
    heraldo.setDepth(this.fila(PATIO.sale[1]));
  }

  private async tocarPatio(): Promise<void> {
    if (this.patio.carcoma) {
      this.quitarEstorbo();
      this.recogerCarcoma();
      return;
    }
    await this.afinador.hacer('mirar');
  }

  private recogerCarcoma(): void {
    const carcoma = this.companero('carcoma');
    if (!carcoma) return;
    carcoma.setScale(Math.sign(carcoma.scaleX) * 0.55, 0.55).setDepth(0);
    this.licenciar('carcoma');
  }

  private async sentarCarcoma(en: Punto): Promise<void> {
    this.quitarEstorbo();
    const { estado } = moverPatio(this.patio, { tipo: 'carcoma', en });
    if (!estado.carcoma) {
      this.recogerCarcoma();
      sonido.efecto('fallo');
      return;
    }
    const carcoma = this.mandar('carcoma');
    const { x, y } = this.enLosa(en);
    sonido.efecto('llamada');
    carcoma.setDepth(this.fila(en[1]));
    this.tweens.add({ targets: carcoma, scaleX: 0.26, scaleY: 0.26, duration: 560 });
    await this.adelantar(carcoma, x, y, 620);
    carcoma.setScale(0.26);
    this.patio = estado;
    await this.esperar(80);
  }

  private async echarChispa(en: Punto): Promise<void> {
    if (this.patio.carcoma && !this.chispa) this.recogerCarcoma();
    this.quitarEstorbo();
    void this.afinador.hacer('chispazo');
    await this.esperar(260);
    const { estado } = moverPatio(this.patio, { tipo: 'carcoma', en });
    const { x, y } = { x: enX(en[0]), y: enY(en[1]) };
    const chispa = pieza(this, this.afinador.x, this.afinador.y - 70, 'destello');
    chispa.setScale(0.35 / DENSIDAD);
    const desde = { x: chispa.x, y: chispa.y };
    await this.durante(360, (t) =>
      chispa.setPosition(
        desde.x + (x - desde.x) * t,
        desde.y + (y - desde.y) * t - 60 * Math.sin(Math.PI * t),
      ),
    );
    sonido.efecto('chispa');
    this.destellar(x, y, 80, 420);
    if (!estado.carcoma) {
      chispa.destroy();
      return;
    }
    // Se queda chisporroteando en la losa hasta que él la pise.
    this.patio = estado;
    this.chispa = chispa;
    this.tweens.add({
      targets: chispa,
      scale: 0.6 / DENSIDAD,
      alpha: 0.6,
      duration: 130,
      yoyo: true,
      repeat: -1,
    });
    this.empunar(null);
  }

  /** El muro se viene abajo, y con él se le acaba el sitio donde esconderse. */
  private async derribar(): Promise<void> {
    const heraldo = this.heraldo!;
    this.quitarEstorbo();
    if (this.companero('carcoma')) this.recogerCarcoma();
    sonido.efecto('derrumbe');
    sacudir(this, 900, 0.012);
    this.grieta?.destroy();
    this.luz?.destroy();
    this.grieta = null;
    this.luz = null;
    for (let i = 0; i < 6; i++) {
      this.polvareda(GRIETA.x + ((i * 47) % 90) - 45, GRIETA.y + i * 14 - 40, 1.3);
    }
    this.abrirHueco();
    this.children.bringToTop(heraldo);
    await this.esperar(900);
    this.progresar(completar(this.partida, 'muro'));
    // Se levanta aturdido, ve quién hacía sonar los platillos y sube a decírselo.
    this.tweens.add({ targets: heraldo, angle: 14, duration: 90, yoyo: true, repeat: 5 });
    await this.esperar(1000);
    heraldo.setAngle(0).mirar('abajo');
    await this.esperar(400);
    const desde = { x: heraldo.x, y: heraldo.y };
    heraldo.setDepth(0);
    sonido.efecto('zancada');
    await this.durante(760, (t) => {
      heraldo.setScale(DE_LEJOS + (DE_CERCA - DE_LEJOS) * t);
      heraldo.setPosition(
        desde.x + (TROMPETON.x - desde.x) * t,
        desde.y + (TROMPETON.y - desde.y) * t - 190 * Math.sin(Math.PI * t),
      );
    });
    sonido.efecto('golpeSeco');
    sacudir(this, 260, 0.007);
    this.polvareda(TROMPETON.x, CAMINO);
    this.afinador.mirarA(TROMPETON.x);
    heraldo.mirar(this.afinador.x < TROMPETON.x ? 'izquierda' : 'derecha');
    void this.afinador.hacer('susto');
    await heraldo.gritar(() => {
      sonido.efecto('trompetazo');
      this.onda(heraldo.x, heraldo.y - 130);
      sacudir(this, 420, 0.008);
    });
    await this.esperar(700);
    await this.combatir('trompeton');
  }

  // --- Trompetón ------------------------------------------------------------

  private async tratarConTrompeton(): Promise<void> {
    const { partida } = this;
    if (toca(partida, 'trompeton')) return this.combatir('trompeton');
    if (toca(partida, 'metales')) {
      return tiene(partida, 'lengueta') ? this.ponerLengueta() : this.ensenarBoca();
    }
    if (!this.heraldo) return;
    this.heraldo.hinchar(0.16, 220);
    for (const peldano of [0, 2, 4]) {
      sonido.corneta(peldano);
      await this.esperar(170);
    }
    this.heraldo.hinchar(0, 260);
  }

  /** Abre la bocina: dentro no hay nada. */
  private async ensenarBoca(): Promise<void> {
    const heraldo = this.heraldo!;
    heraldo.mirar('izquierda', 300);
    await this.esperar(350);
    heraldo.hinchar(0.1, 260);
    await this.esperar(300);
    sonido.efecto('soplido');
    heraldo.hinchar(-0.06, 200);
    this.pensar(['lengueta', 'trompeton'], 2400);
    this.rotulos.apuntar(APUNTE.boca);
    await this.esperar(700);
    heraldo.hinchar(0, 260);
    heraldo.mirar('abajo', 400);
  }

  private async decidirTrompeton(): Promise<void> {
    await this.esperar(400);
    const elegida = await elegir(this, 'trompeton');
    this.progresar(decidir(this.partida, 'trompeton', elegida));
    await this.esperar(400);
    // Lo que elija depende de volver a tener voz.
    if (tiene(this.partida, 'lengueta')) await this.ponerLengueta();
    else await this.ensenarBoca();
  }

  private async ponerLengueta(): Promise<void> {
    const heraldo = this.heraldo!;
    heraldo.mirar('izquierda', 300);
    this.empunar(null);
    const lengueta = pieza(this, this.afinador.x, this.afinador.y - 80, 'lengueta').setDepth(2);
    this.afinador.mirarA(heraldo.x);
    await this.afinador.actuar();
    const desde = { x: lengueta.x, y: lengueta.y };
    const boca = { x: heraldo.x - 66, y: heraldo.y - 118 };
    await this.durante(620, (t) => {
      lengueta.setPosition(
        desde.x + (boca.x - desde.x) * t,
        desde.y + (boca.y - desde.y) * t - 70 * Math.sin(Math.PI * t),
      );
      lengueta.setScale((1 - 0.6 * t) / DENSIDAD);
    });
    lengueta.destroy();
    sonido.efecto('corcho');
    heraldo.arreglar();
    this.destellar(boca.x, boca.y, 200, 900);
    await this.esperar(700);
    // La primera nota limpia en mucho tiempo.
    heraldo.hinchar(0.2, 700);
    await this.esperar(760);
    heraldo.hinchar(-0.04, 900);
    const luz = resplandor(this, heraldo.x, heraldo.y - 110, 260).setAlpha(0);
    this.tweens.add({ targets: luz, alpha: 0.7, duration: 500, yoyo: true, hold: 900 });
    for (const peldano of [0, 2, 4, 6]) {
      sonido.corneta(peldano);
      this.onda(boca.x, boca.y);
      await this.esperar(260);
    }
    heraldo.hinchar(0, 400);
    await this.afinador.hacer('asombro');
    this.progresar(completar(this.partida, 'metales'));
    const destino = `trompeton_${this.partida.trompeton ?? 'seQueda'}` as const;
    await this.contar([destino, 'puentes'], undefined, TROMPETON.x - 170);
  }

  private async bajarAlPatio(): Promise<void> {
    if (!hayPaso(this.partida, 'bastion', 'patio')) {
      await this.afinador.hacer('mirar');
      return;
    }
    const { x, y } = ESCALA;
    await this.trepar({ escala: x, pie: 524, travesano: y + 18, paso: 28 }, 'patio', 1370);
  }
}
