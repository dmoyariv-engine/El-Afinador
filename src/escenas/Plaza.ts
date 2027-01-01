import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { sacudir } from '../graficos/efectos';
import { pasearVecinos, polvo } from '../graficos/escenario';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import {
  cunasLibres,
  iniciarCarros,
  juntas,
  moverCarros,
  pisadas,
  PLAZA,
  planCarros,
  type EstadoCarros,
} from '../logica/carros';
import { completar, hayPaso, hecho, tiene, toca } from '../logica/partida';
import { Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;

const ANCHO_PLAZA = 2200;
const LEJANIA = 0.5;
const POZO = { x: 330, suelo: 556 };
const MINA = { x: 590, y: 550 };
/** La vía cruza la barriga de lado a lado. */
const VIA = { x: 1230, y: 508, paso: 120 };
/** Donde se toca una grieta: de la punta de la cuña hacia abajo. */
const ZONA_GRIETA = { y: 24, alto: 144 };
const NARIZ = { x: 1764, y: 566 };
const BALCON = { x: 1150, y: 212 };
const PALANCA = { x: 1990, y: 562 };
const PUERTA = { x: 2124, y: 262 };
const CUNAS = { x: 768, y: 588, paso: 62 };
const INCLINA = 2.6;
const RODAR_MS = 210;
/** Dónde queda cada uno respecto al centro de la vía. */
const enVia = (sitio: number): number => (sitio - (PLAZA.sitios - 1) / 2) * VIA.paso;
const enGrieta = (grieta: number): number => enVia(grieta) + VIA.paso / 2;

/**
 * Plaza de los Fuelles. El suelo es la barriga de Bostezo. Puzle: hacerle respirar a palmadas para que
 * los carros rueden de un lado a otro, y frenarlos con cuñas encima de las dos losas. Carcoma puede sujetar
 * uno, y la cuña de hierro entra en cualquier junta.
 */
export class Plaza extends Exploracion {
  private carros: EstadoCarros = iniciarCarros();
  private barriga!: Phaser.GameObjects.Container;
  private panza!: Imagen;
  private vagones!: readonly Phaser.GameObjects.Container[];
  private zonasVagones!: readonly Phaser.GameObjects.Zone[];
  private zonasGrietas: readonly Phaser.GameObjects.Zone[] = [];
  private losas!: readonly Imagen[];
  private puestas!: readonly Imagen[];
  private hierro!: Imagen;
  /** Juntas sin grieta: solo entra la cuña de hierro. */
  private zonasJuntas: readonly {
    readonly junta: number;
    readonly zona: Phaser.GameObjects.Zone;
  }[] = [];
  private libres!: readonly Imagen[];
  private nariz: Imagen | null = null;
  private aviso: Imagen | null = null;
  private corcho!: Imagen;
  private regidor!: Imagen;
  private palanca!: Imagen;
  private solapa!: Imagen;
  private cesta!: Imagen;
  private nube: Polillas | null = null;
  private calma: Phaser.Tweens.Tween | null = null;

  constructor() {
    super(
      'Plaza',
      [
        'fondo_fuelles_lejos',
        'fondo_fuelles',
        'fuelles_luces',
        'panza',
        'bostezo_alzado',
        'hueco_plaza',
      ],
      ANCHO_PLAZA,
    );
  }

  /** Con el aire de vuelta, el suelo ya no es suelo. */
  private get despierta(): boolean {
    return hecho(this.partida, 'aliento');
  }

  protected override montar(): void {
    const { partida, despierta } = this;
    this.entrada = 420;
    this.limites = [130, 2120];
    this.carros = hecho(partida, 'carros')
      ? planCarros(iniciarCarros())!.reduce(moverCarros, iniciarCarros())
      : iniciarCarros({
          carcoma: partida.carcoma === 'acompana',
          hierro: tiene(partida, 'hierro'),
        });
    this.zonasJuntas = [];
    pieza(this, 320 * (1 - LEJANIA), 0, 'fondo_fuelles_lejos').setScrollFactor(LEJANIA, 1);
    pieza(this, 0, 0, 'fondo_fuelles');
    if (despierta) {
      pieza(this, 0, 0, 'fuelles_luces');
      pasearVecinos(this, 1960, 760, 494);
    }
    this.montarPozo();
    this.regidor = pieza(this, BALCON.x, BALCON.y, 'regidor').setScale(0.62 / DENSIDAD);
    this.regidor.setVisible(!despierta || partida.bostezo === 'pulmon');
    this.montarBarriga();
    this.palanca = pieza(this, PALANCA.x, PALANCA.y, 'palancon').setAngle(despierta ? 26 : -26);
    this.solapa = pieza(this, PUERTA.x, PUERTA.y, 'solapa').setScale(
      1.06 / DENSIDAD,
      (hecho(partida, 'carros') ? 0.16 : 1.06) / DENSIDAD,
    );
    this.nube =
      hecho(partida, 'cortina') && partida.polillas === null
        ? new Polillas(this, MINA.x, MINA.y - 76, 11, 66, 0.36)
        : null;
    if (partida.polillas === 'seQueda') {
      // La luz del faro sube por la boca de la mina.
      resplandor(this, MINA.x, MINA.y, 170).setAlpha(0.55);
    }
    polvo(this, 100, 2100);

    this.arco('izquierda', 'curtiduria');
    this.objeto({
      x: POZO.x,
      y: 430,
      ancho: 180,
      alto: 260,
      desde: POZO.x + 90,
      alUsar: () => this.subirAlPozo(),
      a: 'pozo',
    });
    this.objeto({
      ...MINA,
      ancho: 190,
      alto: 110,
      desde: MINA.x,
      alUsar: () =>
        this.trepar({ hueco: MINA.x, pie: MINA.y + 8, borde: MINA.y + 16 }, 'mina', MINA.x),
      a: 'mina',
      pasa: true,
    });
    this.objeto({
      x: BALCON.x,
      y: 130,
      ancho: 200,
      alto: 200,
      desde: null,
      alUsar: () => this.mirarRegidor(),
    });
    this.objeto({
      x: PALANCA.x,
      y: 460,
      ancho: 110,
      alto: 230,
      desde: PALANCA.x - 90,
      alUsar: () => this.tirarPalanca(),
    });
    this.objeto({
      x: PUERTA.x,
      y: 390,
      ancho: 150,
      alto: 260,
      desde: PUERTA.x - 40,
      alUsar: () => this.cruzarPuerta(),
      a: 'entonadores',
    });
  }

  private montarPozo(): void {
    this.add.rectangle(POZO.x, -10, 7, POZO.suelo - 146, 0x9a7a48).setOrigin(0.5, 0);
    this.cesta = pieza(this, POZO.x, POZO.suelo, 'cesta').setScale(0.8 / DENSIDAD);
  }

  private montarBarriga(): void {
    const { partida } = this;
    if (this.despierta) {
      this.montarDespierto();
      return;
    }
    this.panza = pieza(this, 0, 52, 'panza');
    const dibujos = {
      losas: PLAZA.losas.map((i) => pieza(this, enVia(i), 22, 'losa_no')),
      grietas: PLAZA.grietas.map((g) => pieza(this, enGrieta(g), 20, 'grieta')),
      via: pieza(this, 0, 0, 'via'),
    };
    this.losas = dibujos.losas;
    this.corcho = pieza(this, 0, -34, 'corcho').setVisible(false);
    this.vagones = this.carros.carros.map((sitio, i) =>
      this.add.container(enVia(sitio), -4, [
        ...(i === 1 ? [this.corcho] : []),
        pieza(this, 0, 0, 'carro'),
      ]),
    );
    this.puestas = PLAZA.grietas.map((g) => pieza(this, enGrieta(g), 16, 'cuna'));
    this.hierro = pieza(this, 0, 16, 'hierro').setVisible(false);
    this.barriga = this.add.container(VIA.x, VIA.y, [
      this.panza,
      ...dibujos.losas,
      dibujos.via,
      ...dibujos.grietas,
      ...this.vagones,
      ...this.puestas,
      this.hierro,
    ]);
    this.libres = Array.from({ length: PLAZA.cunas }, (_, i) =>
      pieza(this, CUNAS.x + i * CUNAS.paso, CUNAS.y, 'cuna').setScale(0.8 / DENSIDAD),
    );
    this.nariz = pieza(this, NARIZ.x, NARIZ.y, 'nariz');
    // Aquí la flecha enseña hacia dónde se va a inclinar el suelo.
    this.aviso = pieza(this, NARIZ.x, 404, 'aliento_inspira')
      .setScale(0.72 / DENSIDAD)
      .setFlipX(true);
    this.aviso.setVisible(toca(partida, 'carros'));
    this.dormir();
    this.pintar();

    // Por delante del afinador, que anda siempre encima de la vía.
    this.zonasGrietas = PLAZA.grietas.map((grieta, i) => {
      const x = VIA.x + enGrieta(grieta);
      return this.objeto({
        x,
        y: VIA.y + ZONA_GRIETA.y,
        ancho: 104,
        alto: ZONA_GRIETA.alto,
        desde: () => (Math.abs(this.afinador.x - x) < 150 ? null : x - 60),
        alUsar: () => this.acunar(grieta, i),
        con: { hierro: () => this.clavarHierro(grieta) },
      }).setDepth(hecho(partida, 'carros') ? 0 : 0.5);
    });
    if (this.carros.ayudas.hierro) {
      this.zonasJuntas = juntas(PLAZA)
        .filter((junta) => !PLAZA.grietas.includes(junta))
        .map((junta) => {
          const x = VIA.x + enGrieta(junta);
          const zona = this.objeto({
            x,
            y: VIA.y + ZONA_GRIETA.y,
            ancho: 104,
            alto: ZONA_GRIETA.alto,
            desde: () => (Math.abs(this.afinador.x - x) < 150 ? null : x - 60),
            alUsar: () => this.clavarHierro(junta),
          }).setDepth(0.5);
          return { junta, zona };
        });
    }
    this.zonasVagones = this.vagones.map((vagon, i) =>
      this.objeto({
        x: VIA.x + vagon.x,
        y: VIA.y - 72,
        ancho: 112,
        alto: 100,
        desde: () => this.vagones[i]!.x + VIA.x - 90,
        alUsar: () => this.tocarVagon(i),
        con: { carcoma: () => this.frenar(i) },
      }).setDepth(0.5),
    );
    this.interesa(
      'carcoma',
      VIA.x,
      () => toca(this.partida, 'carros') && this.carros.frenado === null,
    );
    this.interesa('quieto', VIA.x, () => toca(this.partida, 'tapon'));
    this.objeto({
      x: NARIZ.x,
      y: 480,
      ancho: 250,
      alto: 220,
      // Las palmadas se oyen desde toda la barriga.
      desde: () => (Math.abs(this.afinador.x - NARIZ.x) < 800 ? null : NARIZ.x - 700),
      alUsar: () => this.darPalmada(),
    }).setDepth(0.5);
  }

  /** Despierto, o es el pulmón del órgano con las casas a la espalda, o ya no está. */
  private montarDespierto(): void {
    if (this.partida.bostezo === 'libre') {
      pieza(this, VIA.x, 540, 'hueco_plaza');
      return;
    }
    const alzado = pieza(this, VIA.x, 588, 'bostezo_alzado');
    this.tweens.add({
      targets: alzado,
      scaleY: 1.03 / DENSIDAD,
      duration: 2600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  /** Mientras nadie lo toca respira despacio, sin mover nada. */
  private dormir(): void {
    this.calma?.stop();
    this.panza.setScale(1 / DENSIDAD);
    this.calma = this.tweens.add({
      targets: this.panza,
      scaleY: 1.07 / DENSIDAD,
      duration: 2300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  private pintar(): void {
    const { carros, puestas, aliento, hierro } = this.carros;
    this.losas.forEach((losa, i) => {
      cambiarPieza(losa, carros.includes(PLAZA.losas[i]!) ? 'losa_si' : 'losa_no');
    });
    this.puestas.forEach((cuna, i) => cuna.setVisible(puestas.includes(PLAZA.grietas[i]!)));
    this.libres.forEach((cuna, i) => cuna.setVisible(i < cunasLibres(this.carros)));
    this.hierro.setVisible(hierro !== null).setX(enGrieta(hierro ?? 0));
    if (this.aviso) cambiarPieza(this.aviso, `aliento_${aliento}`);
  }

  protected override async alEntrar(): Promise<void> {
    if (toca(this.partida, 'aliento')) return this.ensenarPalanca();
    if (!toca(this.partida, 'carros') || !toca(this.partida, 'cortina') || this.por !== 'dentro')
      return;
    // Lo primero es ver que el suelo ronca.
    this.foco = 1230;
    await this.esperar(1400);
    sonido.efecto('inspira');
    await this.callar();
    this.foco = NARIZ.x;
    await this.esperar(1100);
    this.resoplar();
    sonido.efecto('espira');
    await this.esperar(1300);
    this.foco = null;
    await this.esperar(1100);
  }

  /** La palanca queda lejos de por donde se entra: se ve que tira de ella el aire. */
  private async ensenarPalanca(): Promise<void> {
    this.foco = PALANCA.x;
    await this.esperar(900);
    sonido.efecto('valvula');
    const { angle } = this.palanca;
    this.tweens.add({
      targets: this.palanca,
      angle: angle + 8,
      duration: 110,
      yoyo: true,
      repeat: 3,
    });
    this.destellar(PALANCA.x, PALANCA.y - 160, 90, 900);
    await this.esperar(1000);
    this.foco = null;
    await this.esperar(700);
  }

  protected override siguiente(): { x: number; y: number } | null {
    if (toca(this.partida, 'carros')) {
      const accion = planCarros(this.carros)?.[0];
      switch (accion?.tipo) {
        case undefined:
          return null;
        case 'respirar':
          return { x: NARIZ.x, y: NARIZ.y - 60 };
        case 'cuna':
          return { x: VIA.x + enGrieta(accion.grieta), y: VIA.y + 40 };
        case 'hierro':
          if (this.enMano !== 'hierro' && this.carros.hierro !== accion.junta) {
            return this.afinador.sitioCaja;
          }
          return { x: VIA.x + enGrieta(accion.junta), y: VIA.y + 40 };
        case 'frenar': {
          const carcoma = this.companero('carcoma');
          if (this.enMano !== 'carcoma' && carcoma) return { x: carcoma.x, y: carcoma.y - 60 };
          return { x: VIA.x + this.vagones[accion.carro]!.x, y: VIA.y - 66 };
        }
      }
    }
    if (toca(this.partida, 'tapon')) {
      return { x: VIA.x + this.vagones[1]!.x, y: VIA.y - 70 };
    }
    return toca(this.partida, 'aliento') ? { x: PALANCA.x, y: PALANCA.y - 160 } : null;
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.nube?.actualizar(delta);
    for (const { junta, zona } of this.zonasJuntas) {
      const sirve = this.enMano === 'hierro' || this.carros.hierro === junta;
      if (zona.input) zona.input.enabled = sirve && toca(this.partida, 'carros');
    }
  }

  /** El Regidor se lleva el dedo a los labios: él sabe qué hay debajo. */
  private async callar(): Promise<void> {
    if (!this.regidor.visible) return;
    for (let i = 0; i < 2; i++) {
      this.tweens.add({
        targets: this.regidor,
        angle: { from: -6, to: 6 },
        duration: 130,
        yoyo: true,
        repeat: 1,
      });
      sonido.efecto('vapor');
      await this.esperar(560);
    }
    this.regidor.setAngle(0);
  }

  private async mirarRegidor(): Promise<void> {
    this.afinador.mirarA(BALCON.x);
    await this.callar();
    if (!this.partida.bostezo) this.pensar(['bostezo'], 2200);
  }

  private resoplar(): void {
    for (const dx of [-34, 40]) this.bocanada(NARIZ.x + dx, NARIZ.y - 34, 130, 2.2);
  }

  /** Una palmada en la barriga y respira hondo: el suelo se inclina y todo rueda. */
  private async darPalmada(): Promise<void> {
    await this.afinador.actuar();
    sonido.efecto('palmada');
    this.onda(this.afinador.x + 40, this.afinador.y - 30);
    await this.esperar(260);
    if (hecho(this.partida, 'carros')) {
      sonido.efecto('ronquido');
      this.resoplar();
      await this.esperar(500);
      return;
    }
    const antes = this.carros;
    this.carros = moverCarros(antes, { tipo: 'respirar' });
    const inspira = antes.aliento === 'inspira';
    sonido.efecto(antes.aliento);
    this.calma?.stop();
    this.tweens.add({
      targets: this.panza,
      scaleY: (inspira ? 1.34 : 0.72) / DENSIDAD,
      duration: 700,
      ease: 'Sine.inOut',
    });
    this.tweens.add({
      targets: this.nariz,
      scaleX: (inspira ? 0.9 : 1.1) / DENSIDAD,
      duration: 420,
      yoyo: true,
    });
    if (!inspira) this.resoplar();
    if (antes.frenado !== null) this.companero('carcoma')?.mostrar('inflarse');
    void this.callar();
    this.tweens.add({
      targets: this.barriga,
      angle: inspira ? -INCLINA : INCLINA,
      duration: 520,
      ease: 'Sine.inOut',
    });
    await this.esperar(380);
    await this.rodar(antes);
    this.tweens.add({ targets: this.barriga, angle: 0, duration: 480, ease: 'Sine.inOut' });
    if (antes.frenado !== null) this.companero('carcoma')?.mostrar('afinada');
    this.pintar();
    if (this.carros.carros.some((c) => PLAZA.losas.includes(c))) sonido.efecto('aciertoEscuchado');
    await this.esperar(500);
    this.dormir();
    if (pisadas(this.carros)) await this.abrirPuerta();
  }

  private async rodar(antes: EstadoCarros): Promise<void> {
    let mas = 0;
    this.carros.carros.forEach((hasta, i) => {
      const tramos = Math.abs(hasta - antes.carros[i]!);
      if (!tramos) return;
      mas = Math.max(mas, tramos);
      sonido.efecto('valvula');
      this.tweens.add({
        targets: this.vagones[i]!,
        x: enVia(hasta),
        duration: tramos * RODAR_MS,
        ease: 'Quad.in',
        onComplete: () => {
          sonido.efecto('golpeSeco');
          this.polvareda(VIA.x + enVia(hasta), VIA.y, 0.5);
        },
      });
      this.zonasVagones[i]!.setX(VIA.x + enVia(hasta));
    });
    await this.esperar(mas * RODAR_MS + 80);
  }

  /** Carcoma se planta delante de un carro y no lo deja rodar. */
  private async frenar(i: number): Promise<void> {
    if (!toca(this.partida, 'carros')) return this.tocarVagon(i);
    this.carros = moverCarros(this.carros, { tipo: 'frenar', carro: i });
    const carcoma = this.mandar('carcoma');
    if (this.carros.frenado === null) {
      this.licenciar('carcoma');
      this.brincar(carcoma);
      await this.esperar(260);
      return;
    }
    this.children.moveAbove(carcoma, this.barriga);
    await this.adelantar(carcoma, VIA.x + this.vagones[i]!.x, VIA.y + 34, 620);
    sonido.efecto('golpeSeco');
    this.polvareda(carcoma.x, carcoma.y, 0.6);
    this.tweens.add({ targets: this.vagones[i]!, angle: 2, duration: 70, yoyo: true, repeat: 1 });
    await this.esperar(200);
  }

  private async clavarHierro(junta: number): Promise<void> {
    await this.afinador.golpear();
    const antes = this.carros;
    this.carros = moverCarros(antes, { tipo: 'hierro', junta });
    if (this.carros === antes) {
      sonido.efecto('fallo');
      await this.esperar(300);
      return;
    }
    await this.esperar(130);
    this.pintar();
    if (this.carros.hierro === null) {
      sonido.efecto('corcho');
    } else {
      this.tweens.add({
        targets: this.hierro,
        y: { from: -40, to: 16 },
        duration: 180,
        ease: 'Quad.in',
      });
      await this.esperar(170);
      sonido.efecto('fragua');
      this.destellar(VIA.x + enGrieta(junta), VIA.y + 6, 60, 260);
      sacudir(this, 90, 0.002);
      this.empunar(null);
    }
    await this.esperar(200);
  }

  private async acunar(grieta: number, i: number): Promise<void> {
    if (this.carros.hierro === grieta && !hecho(this.partida, 'carros'))
      return this.clavarHierro(grieta);
    await this.afinador.golpear();
    if (hecho(this.partida, 'carros')) {
      sonido.efecto('golpeSeco');
      return;
    }
    const antes = this.carros;
    this.carros = moverCarros(antes, { tipo: 'cuna', grieta });
    if (this.carros === antes) {
      // No le quedan: hay que quitar otra.
      sonido.efecto('fallo');
      for (const cuna of this.puestas) {
        this.tweens.add({ targets: cuna, angle: 8, duration: 70, yoyo: true, repeat: 2 });
      }
      await this.esperar(320);
      return;
    }
    await this.esperar(130);
    this.pintar();
    const puesta = this.carros.puestas.includes(grieta);
    sonido.efecto(puesta ? 'golpeSeco' : 'corcho');
    if (puesta) {
      const cuna = this.puestas[i]!;
      this.tweens.add({ targets: cuna, y: { from: -40, to: 16 }, duration: 180, ease: 'Quad.in' });
    }
    await this.esperar(200);
  }

  /** Las dos losas tiran de las cuerdas y la solapa de la puerta se recoge. */
  private async abrirPuerta(): Promise<void> {
    this.progresar(completar(this.partida, 'carros'));
    this.licenciar('carcoma');
    for (const zona of this.zonasGrietas) zona.setDepth(0);
    for (const losa of PLAZA.losas) {
      this.destellar(VIA.x + enVia(losa), VIA.y + 20, 120);
      this.onda(VIA.x + enVia(losa), VIA.y + 10);
      sonido.efecto('acierto');
      await this.esperar(330);
    }
    this.aviso?.setVisible(false);
    this.foco = PUERTA.x;
    await this.esperar(900);
    sonido.efecto('tela');
    sonido.efecto('porton');
    this.tweens.add({
      targets: this.solapa,
      scaleY: 0.16 / DENSIDAD,
      duration: 900,
      ease: 'Bounce.out',
    });
    await this.esperar(1200);
    this.foco = VIA.x + this.vagones[1]!.x;
    await this.esperar(1000);
    await this.asomarCorcho();
    this.foco = null;
    await this.esperar(600);
  }

  /** Corcho viajaba en uno de los carros. */
  private async asomarCorcho(): Promise<void> {
    this.corcho.setVisible(true).setY(-34);
    sonido.efecto('polluelo');
    this.tweens.add({ targets: this.corcho, y: -74, duration: 260, ease: 'Back.out' });
    await this.esperar(900);
    this.tweens.add({ targets: this.corcho, y: -34, duration: 160 });
    await this.esperar(260);
  }

  private async tocarVagon(i: number): Promise<void> {
    await this.afinador.actuar();
    sonido.efecto('golpeSeco');
    this.tweens.add({ targets: this.vagones[i]!, angle: 3, duration: 70, yoyo: true, repeat: 2 });
    await this.esperar(260);
    if (i !== 1 || !hecho(this.partida, 'carros')) return;
    await this.asomarCorcho();
    if (!toca(this.partida, 'tapon')) return;
    this.progresar(completar(this.partida, 'tapon'));
    sonido.efecto('corcho');
    await this.recoger('tapon', VIA.x + this.vagones[1]!.x, VIA.y - 96);
  }

  /** Con alguien tan quieto, Corcho se atreve a salir del carro. */
  protected override async alQuedarse(): Promise<void> {
    if (!toca(this.partida, 'tapon')) return;
    const vagon = VIA.x + this.vagones[1]!.x;
    const hasta = this.afinador.x + (vagon > this.afinador.x ? 96 : -96);
    await this.esperar(500);
    await this.asomarCorcho();
    const corcho = pieza(this, vagon, VIA.y - 38, 'corcho');
    const saltos = Math.max(2, Math.round(Math.abs(hasta - vagon) / 90));
    for (let i = 0; i < saltos; i++) {
      const desde = { x: corcho.x, y: corcho.y };
      const x = vagon + ((hasta - vagon) * (i + 1)) / saltos;
      sonido.efecto('polluelo');
      await this.durante(230, (t) =>
        corcho.setPosition(
          desde.x + (x - desde.x) * t,
          desde.y + (this.afinador.y - desde.y) * t - 46 * Math.sin(Math.PI * t),
        ),
      );
    }
    this.afinador.mirarA(hasta);
    this.tweens.add({
      targets: corcho,
      angle: { from: -9, to: 9 },
      duration: 150,
      yoyo: true,
      repeat: 2,
    });
    await this.esperar(620);
    corcho.setAngle(0);
    this.progresar(completar(this.partida, 'tapon'));
    sonido.efecto('corcho');
    await this.recoger('tapon', corcho.x, corcho.y - 40);
    this.tweens.add({
      targets: corcho,
      x: vagon,
      y: VIA.y - 38,
      alpha: 0,
      duration: 700,
      onComplete: () => corcho.destroy(),
    });
    await this.esperar(300);
  }

  private async subirAlPozo(): Promise<void> {
    this.companerosAlPaso = false;
    await this.saltar(POZO.x, POZO.suelo - 10, 70);
    this.children.moveAbove(this.cesta, this.afinador);
    this.afinador.llevado = true;
    sonido.efecto('valvula');
    this.tweens.add({ targets: this.cesta, y: 120, duration: 900, ease: 'Sine.in' });
    this.tweens.add({ targets: this.afinador, y: 110, duration: 900, ease: 'Sine.in' });
    await this.esperar(420);
    await this.viajar('pozo', 'derecha');
  }

  private async cruzarPuerta(): Promise<void> {
    if (hayPaso(this.partida, 'plaza', 'entonadores')) {
      await this.salir('derecha', 'entonadores');
      return;
    }
    // Pesa demasiado para levantarla a mano.
    await this.afinador.actuar();
    sonido.efecto('tela');
    this.tweens.add({
      targets: this.solapa,
      scaleY: 1 / DENSIDAD,
      duration: 130,
      yoyo: true,
      repeat: 1,
    });
    await this.esperar(500);
    this.pensar(['carro'], 2200);
  }

  private async tirarPalanca(): Promise<void> {
    await this.afinador.actuar();
    if (!toca(this.partida, 'aliento')) {
      sonido.efecto('golpeSeco');
      const { angle } = this.palanca;
      this.tweens.add({
        targets: this.palanca,
        angle: angle + 5,
        duration: 80,
        yoyo: true,
        repeat: 1,
      });
      await this.esperar(360);
      if (!this.despierta) this.pensar(['bostezo'], 2200);
      return;
    }
    this.progresar(completar(this.partida, 'aliento'));
    sonido.efecto('valvula');
    this.tweens.add({ targets: this.palanca, angle: 26, duration: 420, ease: 'Back.out' });
    await this.esperar(500);
    this.foco = VIA.x;
    sacudir(this, 1800, 0.006);
    sonido.efecto('inspira');
    await this.esperar(900);
    // El aire vuelve a pasar por todos los fuelles.
    for (const [i, x] of [860, 1430, 1650, 2010].entries()) {
      this.destellar(x, 320, 220, 1200);
      this.bocanada(x, 170, 120, 2.6);
      sonido.efecto((['largo', 'mediano', 'corto', 'victoria'] as const)[i]!);
      await this.esperar(330);
    }
    await this.esperar(500);
    await this.contar('suelo');
  }
}
