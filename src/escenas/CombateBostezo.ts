import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { BOSTEZO, type AlientoBostezo } from '../datos/criaturas';
import type { Recurso } from '../datos/objetos';
import { Boton } from '../graficos/Boton';
import { Cadena } from '../graficos/Cadena';
import { sacudir } from '../graficos/efectos';
import { Guardiana } from '../graficos/Guardiana';
import { Marcador } from '../graficos/Marcador';
import { cambiarPieza, DENSIDAD, pieza, resplandor, type NombrePieza } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { zonaTactil } from '../graficos/zona';
import { ayudas } from '../logica/partida';
import {
  ACCIONES_POR_TURNO,
  alientos,
  iniciarPulmones,
  moverPulmones,
  planPulmones,
  puedeChispa,
  puedeIrACompuerta,
  puedeLlamarEnPulmones,
  puedeUsarEnPulmones,
  type AccionPulmones,
  type EstadoPulmones,
  type EventoPulmones,
} from '../logica/pulmones';
import { puedeQuieto } from '../logica/preparacion';
import { dondeActua, Duelo } from './Duelo';

type Imagen = Phaser.GameObjects.Image;

const SUELO = 626;
/** Cada compuerta está entre dos pulmones; la primera da a la calle. */
const COMPUERTA_X = [200, 520, 840] as const;
const COMPUERTA_Y = 344;
const PULMON_X = [360, 680, 1000] as const;
const PULMON_Y = 62;
const CALLE_X = 30;
/** Tamaño del pulmón según las bocanadas que tenga. */
const TAMANO_PULMON = [0.52, 0.8, 1.08] as const;
const MARCA_Y = 404;
/** Las próximas respiraciones asoman por la boca, la siguiente más grande. */
const COLA = [
  { x: 66, y: 330, tamano: 1.02 },
  { x: 60, y: 238, tamano: 0.68 },
  { x: 52, y: 172, tamano: 0.5 },
  // Esta solo la oye quien pega la oreja.
  { x: 46, y: 122, tamano: 0.38 },
] as const;
const BOCANADA_MS = 620;
const LECCION = 4;

/** Combate 5: llenarle los tres pulmones a Bostezo al compás de su respiración. Las reglas están en logica/pulmones. */
export class CombateBostezo extends Duelo {
  private estado!: EstadoPulmones;
  /** Bocanadas que se ven ahora mismo en cada pulmón, mientras se representa el turno. */
  private aire: number[] = [];
  private pulmones!: readonly Imagen[];
  private cuentas!: readonly (readonly Phaser.GameObjects.Arc[])[];
  private valvas!: readonly Imagen[];
  /** De cada compuerta cuelga una cadena para abrirla desde el suelo. */
  private cadenas!: readonly Cadena[];
  private rastros!: readonly Imagen[];
  private marcas!: readonly Imagen[];
  private cola!: readonly Imagen[];
  private toses!: readonly Imagen[];
  private aviso!: Imagen;
  private pasar!: Boton;
  private ayuda!: Phaser.GameObjects.Zone;
  private jugadas = 0;
  private escuchando = false;

  constructor() {
    super('bostezo', 'garganta', 'fondo_pulmones');
  }

  protected override montar(): void {
    this.jugadas = 0;
    this.escuchando = false;
    this.estado = iniciarPulmones(BOSTEZO, ayudas(this.partida, this.equipo));
    this.aire = [...this.estado.pulmones];
    pieza(this, 0, 0, 'fondo_pulmones');
    this.marcas = COMPUERTA_X.map((x) =>
      pieza(this, x, SUELO + 4, 'tabla_luz')
        .setScale(0.72 / DENSIDAD)
        .setAlpha(0),
    );
    this.pulmones = PULMON_X.map((x, i) => {
      const pulmon = pieza(this, x, PULMON_Y, 'pulmon').setScale(this.tamano(i));
      this.tweens.add({
        targets: pulmon,
        angle: { from: -1.4, to: 1.4 },
        duration: 1500 + i * 170,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
      return pulmon;
    });
    this.cuentas = PULMON_X.map((x) =>
      Array.from({ length: BOSTEZO.lleno }, (_, n) =>
        this.add
          .circle(x + (n - (BOSTEZO.lleno - 1) / 2) * 34, MARCA_Y, 11, 0xffe2a0)
          .setStrokeStyle(4, 0x2a120a),
      ),
    );
    this.cadenas = COMPUERTA_X.map((x) => new Cadena(this, x, SUELO, COMPUERTA_Y));
    this.valvas = COMPUERTA_X.map((x, i) =>
      pieza(this, x, COMPUERTA_Y, this.estado.abiertas[i] ? 'valva_si' : 'valva_no'),
    );
    this.rastros = COMPUERTA_X.map((x) =>
      pieza(this, x, COMPUERTA_Y, 'rastro')
        .setScale(1.2 / DENSIDAD)
        .setVisible(false),
    );
    this.toses = PULMON_X.map((x) => pieza(this, x, 210, 'peligro').setVisible(false));
    this.cola = COLA.map(({ x, y, tamano }) =>
      pieza(this, x, y, 'aliento_inspira').setScale(tamano / DENSIDAD),
    );
    this.afinador = this.ponerAfinador(COMPUERTA_X[this.estado.sitio]!, SUELO);
    this.aviso = pieza(this, 0, SUELO - 158, 'peligro').setVisible(false);
    this.contar();

    this.ponerTemple(this.estado.temple);
    this.acciones = new Marcador(this, 640, 700, 'accion', ACCIONES_POR_TURNO);
    COMPUERTA_X.forEach((x, i) => {
      zonaTactil(this, x, 400, 300, 560).on(Phaser.Input.Events.POINTER_UP, () =>
        this.tocarCompuerta(i),
      );
    });
    this.ayuda = this.ponerAyuda(80, 110, {
      peligro: () =>
        moverPulmones(this.estado, { tipo: 'esperar' }).eventos.flatMap(
          (evento): { x: number; y: number }[] => {
            if (evento.tipo === 'tose') return [{ x: PULMON_X[evento.pulmon]!, y: 200 }];
            if (evento.tipo !== 'arrastrado') return [];
            return [{ x: COMPUERTA_X[this.estado.sitio]!, y: SUELO - 90 }];
          },
        ),
      meta: () => {
        const cual = dondeActua(planPulmones(this.estado), this.estado.sitio);
        return cual === null ? null : { x: COMPUERTA_X[cual]!, y: COMPUERTA_Y };
      },
      jugada: () => this.senalarPlan(),
    });
    this.pasar = new Boton(this, 1216, 420, {
      icono: 'esperar',
      lado: 112,
      escala: 0.7,
      alPulsar: () => void this.jugar({ tipo: 'esperar' }),
    });
    // Abajo a la derecha y en dos filas: en otro sitio taparían el tercer pulmón o la última tabla.
    this.ponerRecursos(this.utiles(), 1104, 548, (recurso) => this.usar(recurso), { porFila: 2 });
    this.ponerRecursos(this.estado.companeros, 70, 672, (quien) => this.usar(quien), { paso: 106 });
  }

  private utiles(): readonly Recurso[] {
    return [
      ...(this.sabe('oreja') ? (['oreja'] as const) : []),
      ...this.estado.herramientas,
      ...(this.estado.chispa ? (['chispa'] as const) : []),
    ];
  }

  private activar(puede: (recurso: Recurso) => boolean): void {
    this.activarRecursos([...this.utiles(), ...this.estado.companeros], puede);
  }

  private puede(recurso: Recurso): boolean {
    const { estado } = this;
    switch (recurso) {
      case 'oreja':
        return !this.escuchando;
      case 'chispa':
        return puedeChispa(estado);
      case 'carcoma':
      case 'zancuda':
      case 'guardiana':
      case 'polillas':
        return puedeLlamarEnPulmones(estado, recurso);
      case 'diapason':
      case 'fuelle':
        return puedeUsarEnPulmones(estado, recurso);
      default:
        return false;
    }
  }

  private usar(recurso: Recurso): void {
    const lejos = COMPUERTA_X.flatMap((x, valor) =>
      valor === this.estado.sitio ? [] : [{ x, ancho: 300, valor }],
    );
    switch (recurso) {
      case 'oreja':
        return this.escuchar();
      case 'chispa':
        return void this.jugar({ tipo: 'chispa' });
      case 'carcoma':
        return void this.jugar({ tipo: 'plantar' });
      case 'zancuda':
        return this.elegirDestino(
          recurso,
          lejos.map((sitio) => ({ ...sitio, y: 560, alto: 230 })),
          (a) => void this.jugar({ tipo: 'llevar', a }),
        );
      case 'polillas':
        return this.elegirDestino(
          recurso,
          lejos.map((sitio) => ({ ...sitio, y: COMPUERTA_Y, alto: 260 })),
          (cual) => void this.jugar({ tipo: 'enviar', cual }),
        );
      case 'guardiana':
        return this.elegirDestino(
          recurso,
          PULMON_X.flatMap((x, valor) =>
            this.estado.pulmones[valor]! < BOSTEZO.lleno
              ? [{ x, y: 200, ancho: 300, alto: 280, valor }]
              : [],
          ),
          (pulmon) => void this.jugar({ tipo: 'aletear', pulmon }),
        );
      case 'diapason':
      case 'fuelle':
        return void this.jugar({ tipo: 'usar', herramienta: recurso });
    }
  }

  private escuchar(): void {
    this.mano.señalar(null);
    void this.afinador.hacer('escucha');
    sonido.efecto('escuchar');
    this.escuchando = true;
    this.anunciar();
    this.activar((recurso) => this.puede(recurso));
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.ayuda.setPosition(this.afinador.x, this.afinador.y - 55);
    this.aviso.x = this.afinador.x;
  }

  private tamano(i: number): number {
    return TAMANO_PULMON[Math.min(this.aire[i]!, BOSTEZO.lleno)]! / DENSIDAD;
  }

  /** Un punto lleno por bocanada, debajo de cada pulmón. */
  private contar(): void {
    this.cuentas.forEach((puntos, i) => {
      puntos.forEach((punto, n) => {
        const hay = n < this.aire[i]!;
        punto.setFillStyle(hay ? 0xffe2a0 : 0x3a1a10, hay ? 1 : 0.6);
      });
    });
  }

  protected override async empezar(): Promise<void> {
    await this.esperar(400);
    sonido.efecto('granBostezo');
    sacudir(this, 700, 0.005);
    for (const pulmon of this.pulmones) {
      this.tweens.add({ targets: pulmon, scaleX: '*=1.08', duration: 420, yoyo: true });
    }
    await this.esperar(1100);
    this.esperarJugador();
  }

  private esperarJugador(): void {
    const { estado } = this;
    this.ocupado = false;
    this.acciones.poner(estado.acciones);
    this.marcas.forEach((marca, i) => marca.setAlpha(puedeIrACompuerta(estado, i) ? 0.45 : 0));
    this.valvas.forEach((valva, i) => {
      this.tweens.killTweensOf(valva);
      valva.setScale(1 / DENSIDAD);
      if (i !== estado.sitio) return;
      this.tweens.add({
        targets: valva,
        scale: 1.12 / DENSIDAD,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
    this.anunciar();
    this.pasar.activar(true);
    this.activar((recurso) => this.puede(recurso));
    // Sin gastar nada, esperar es hacer de estatua.
    const quieto = puedeQuieto(estado);
    this.pasar.cambiarIcono(quieto ? 'quieto' : 'esperar');
    if (this.jugadas < LECCION) this.senalarPlan();
  }

  /** Enseña por qué compuertas correrá el aire al terminar el turno, y qué saldrá mal. */
  private anunciar(): void {
    const { estado } = this;
    const proximos = alientos(estado, COLA.length);
    this.cola.forEach((dibujo, i) => {
      const contenido = i === 0 && estado.contenido;
      dibujo.setVisible(i < COLA.length - 1 || this.escuchando);
      cambiarPieza(
        dibujo,
        (contenido ? 'aliento_contenido' : `aliento_${proximos[i]!}`) as NombrePieza,
      );
    });
    const { eventos } = moverPulmones(estado, { tipo: 'esperar' });
    const respira = eventos.find((evento) => evento.tipo === 'respira');
    const dentro = respira?.tipo === 'respira' && respira.aliento === 'inspira';
    this.rastros.forEach((rastro, i) => {
      const pasa = respira?.tipo === 'respira' && respira.pasan.includes(i);
      this.tweens.killTweensOf(rastro);
      const x = COMPUERTA_X[i]! + (dentro ? -70 : 70);
      rastro
        .setVisible(pasa)
        .setAngle(dentro ? 0 : 180)
        .setPosition(x, COMPUERTA_Y + 96);
      if (!pasa) return;
      this.tweens.add({
        targets: rastro,
        x: x + (dentro ? 14 : -14),
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
    this.toses.forEach((tos, i) =>
      tos.setVisible(eventos.some((evento) => evento.tipo === 'tose' && evento.pulmon === i)),
    );
    this.aviso.setVisible(eventos.some((evento) => evento.tipo === 'arrastrado'));
  }

  private callar(): void {
    for (const dibujo of [...this.rastros, ...this.toses, this.aviso]) dibujo.setVisible(false);
    for (const marca of this.marcas) marca.setAlpha(0);
  }

  private tocarCompuerta(cual: number): void {
    const { sitio } = this.estado;
    if (cual === sitio) void this.jugar({ tipo: 'compuerta' });
    else {
      // Con la zancada, de una vez hasta donde llegue.
      const a = puedeIrACompuerta(this.estado, cual) ? cual : sitio + Math.sign(cual - sitio);
      void this.jugar({ tipo: 'mover', a });
    }
  }

  private senalarPlan(): void {
    const accion = planPulmones(this.estado)?.[0];
    if (!accion) return;
    if (accion.tipo === 'mover') {
      this.mano.señalar({ x: COMPUERTA_X[accion.a]!, y: SUELO - 40 });
    } else if (accion.tipo === 'compuerta') {
      this.mano.señalar({ x: COMPUERTA_X[this.estado.sitio]!, y: COMPUERTA_Y });
    } else this.mano.señalar(this.pasar);
  }

  private async jugar(accion: AccionPulmones): Promise<void> {
    if (this.ocupado) return;
    const { estado, eventos } = moverPulmones(this.estado, accion);
    if (estado === this.estado) return;
    this.ocupado = true;
    this.jugadas++;
    this.mano.señalar(null);
    this.pasar.activar(false);
    this.activar(() => false);
    this.cerrarDestinos();
    this.escuchando = false;
    this.callar();
    this.acciones.poner(accion.tipo === 'esperar' ? 0 : this.estado.acciones - 1);
    const antes = this.estado;
    this.estado = estado;
    const aire = estado.pulmones.reduce((suma, lleno) => suma + lleno, 0);
    this.afina(aire / (estado.pulmones.length * estado.datos.lleno));
    for (const evento of eventos) await this.representar(evento, accion, antes);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(
    evento: EventoPulmones,
    accion: AccionPulmones,
    antes: EstadoPulmones,
  ): Promise<void> {
    const { estado } = this;
    switch (evento.tipo) {
      case 'movido':
        return this.andar(evento.a, Math.abs(evento.a - antes.sitio) > 1);
      case 'compuerta':
        if (accion.tipo === 'enviar') await this.enviarPolillas(evento.cual);
        return this.girar(evento.cual, evento.abierta);
      case 'soplado': {
        if (accion.tipo === 'aletear') {
          await this.aletear(evento.pulmon);
          this.aire[evento.pulmon]!++;
          return this.inflar();
        }
        await this.usarFuelle({ x: PULMON_X[evento.pulmon]!, y: 200 });
        this.aire[evento.pulmon]!++;
        return this.inflar();
      }
      case 'contiene':
        if (accion.tipo === 'chispa') await this.cosquillear();
        else await this.tocarDiapason();
        cambiarPieza(this.cola[0]!, 'aliento_contenido');
        for (const pulmon of this.pulmones) {
          this.tweens.add({ targets: pulmon, x: '+=4', duration: 40, yoyo: true, repeat: 10 });
        }
        return this.esperar(450);
      case 'respira':
        return this.respirar(evento.aliento, evento.pasan);
      case 'tose':
        return this.toser(evento.pulmon);
      case 'arrastrado':
        return this.arrastrar(evento.a);
      case 'templePerdido':
        sonido.efecto('fallo');
        this.temple.poner(estado.temple);
        return this.esperar(400);
      case 'plantada':
        sonido.efecto('llamada');
        await this.sentarCarcoma(COMPUERTA_X[evento.en]! + 74, SUELO);
        this.anunciar();
        return;
      case 'seLevanta':
        return this.levantarCarcoma();
      case 'llevado':
        sonido.efecto('llamada');
        return this.llevarEnZancos(COMPUERTA_X[evento.a]!);
      case 'quieto':
        return this.hacerEstatua();
      case 'turnoTerminado':
        return this.esperar(60);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perdido();
    }
  }

  private async andar(a: number, lejos = false): Promise<void> {
    await this.desplazar(COMPUERTA_X[a]!, lejos ? 620 : 460, lejos);
  }

  /** Una chispa en el paladar: le hace cosquillas y se le olvida respirar. */
  private async cosquillear(): Promise<void> {
    const { x, y } = this.afinador;
    void this.afinador.hacer('chispazo');
    await this.esperar(170);
    const chispa = pieza(this, x, y - 120, 'destello')
      .setScale(0.4 / DENSIDAD)
      .setDepth(5);
    chispa.setBlendMode(Phaser.BlendModes.ADD);
    this.tweens.add({
      targets: chispa,
      x: COLA[0].x,
      y: COLA[0].y,
      duration: 380,
      ease: 'Sine.in',
      onComplete: () => chispa.destroy(),
    });
    await this.esperar(400);
    sonido.efecto('chispa');
    this.onda(COLA[0].x, COLA[0].y);
  }

  /** La Guardiana baja hasta un pulmón y lo llena de un aletazo. */
  private async aletear(pulmon: number): Promise<void> {
    const x = PULMON_X[pulmon]!;
    const quien = new Guardiana(this, -120, 360, 'afinada').setScale(0.46);
    this.invitados.add(quien);
    sonido.efecto('llamada');
    this.tweens.add({ targets: quien, x: x - 40, y: 440, duration: 700, ease: 'Sine.out' });
    await this.esperar(710);
    quien.mostrar('inflarse');
    sonido.efecto('aleteo');
    this.soplar({ x, y: 380 }, { x, y: 200 });
    await this.esperar(300);
    quien.mostrar('afinada');
    this.tweens.add({
      targets: quien,
      x: 1420,
      y: 300,
      duration: 700,
      ease: 'Sine.in',
      onComplete: () => {
        this.invitados.delete(quien);
        quien.destroy();
      },
    });
  }

  /** Las polillas van en nube hasta una compuerta y la giran entre todas. */
  private async enviarPolillas(cual: number): Promise<void> {
    const nube = new Polillas(this, this.afinador.x, this.afinador.y - 150, 9, 30, 0.36);
    this.invitados.add(nube);
    sonido.efecto('aleteo');
    await nube.volar(COMPUERTA_X[cual]!, COMPUERTA_Y, 560);
    this.time.delayedCall(420, () => {
      void nube.volar(1420, 120, 700).then(() => {
        this.invitados.delete(nube);
        nube.destroy();
      });
    });
  }

  private async girar(cual: number, abierta: boolean): Promise<void> {
    const valva = this.valvas[cual]!;
    this.tweens.killTweensOf(valva);
    valva.setScale(1 / DENSIDAD);
    if (cual === this.estado.sitio) await this.tirarDe(this.cadenas[cual]!);
    sonido.efecto('valvula');
    this.tweens.add({
      targets: valva,
      scaleX: 0.1 / DENSIDAD,
      duration: 130,
      yoyo: true,
      onYoyo: () => cambiarPieza(valva, abierta ? 'valva_si' : 'valva_no'),
    });
    await this.esperar(330);
    sonido.efecto('golpeSeco');
  }

  /** Lleva cada pulmón al tamaño que le toca. */
  private async inflar(): Promise<void> {
    this.pulmones.forEach((pulmon, i) => {
      const tamano = this.tamano(i);
      this.tweens.add({
        targets: pulmon,
        scaleX: tamano,
        scaleY: tamano,
        duration: 380,
        ease: 'Back.out',
      });
    });
    this.contar();
    const llenos = this.aire.filter((aire) => aire === BOSTEZO.lleno).length;
    if (llenos) sonido.efecto('aciertoEscuchado');
    await this.esperar(400);
  }

  private async respirar(aliento: AlientoBostezo, pasan: readonly number[]): Promise<void> {
    const dentro = aliento === 'inspira';
    const primero = this.cola[0]!;
    this.tweens.add({ targets: primero, scale: 1.35 / DENSIDAD, duration: 200, yoyo: true });
    sonido.efecto(aliento);
    // Todo el aire se mueve a la vez, y arrastra lo que pilla.
    for (let i = 0; i < 6; i++) {
      const x = dentro ? -30 : 1130;
      const brisa = pieza(this, x, 460 + i * 26, 'vapor').setAlpha(0.45);
      this.tweens.add({
        targets: brisa,
        x: x + (dentro ? 420 : -420),
        alpha: 0,
        delay: i * 50,
        duration: 700,
        onComplete: () => brisa.destroy(),
      });
    }
    await Promise.all(pasan.map((i) => this.pasarAire(i, dentro)));
    if (!pasan.length) await this.esperar(420);
    for (const i of pasan) {
      const [de, a] = dentro ? [i - 1, i] : [i, i - 1];
      if (de >= 0) this.aire[de]!--;
      if (a >= 0) this.aire[a]!++;
    }
    await this.inflar();
  }

  /** Una bocanada cruza la compuerta. */
  private async pasarAire(i: number, dentro: boolean): Promise<void> {
    const izquierda = i ? PULMON_X[i - 1]! : CALLE_X;
    const derecha = PULMON_X[i]!;
    const [desde, hasta] = dentro ? [izquierda, derecha] : [derecha, izquierda];
    const enCalle = (x: number): number => (x === CALLE_X ? COMPUERTA_Y : 220);
    const bola = pieza(this, desde, enCalle(desde), 'bocanada').setScale(1.3 / DENSIDAD);
    this.tweens.chain({
      targets: bola,
      tweens: [
        { x: COMPUERTA_X[i]!, y: COMPUERTA_Y, duration: BOCANADA_MS / 2, ease: 'Sine.in' },
        { x: hasta, y: enCalle(hasta), duration: BOCANADA_MS / 2, ease: 'Sine.out' },
      ],
    });
    await this.esperar(BOCANADA_MS + 20);
    bola.destroy();
  }

  /** No le cabe más: tose y lo suelta todo. */
  private async toser(i: number): Promise<void> {
    const pulmon = this.pulmones[i]!;
    sonido.efecto('soplido');
    sonido.efecto('despertar');
    sacudir(this, 420, 0.009);
    this.tweens.add({
      targets: pulmon,
      scaleX: 1.24 / DENSIDAD,
      duration: 90,
      yoyo: true,
      repeat: 1,
    });
    await this.esperar(260);
    this.soplar({ x: pulmon.x, y: 210 }, { x: pulmon.x, y: 420 });
    this.aire[i] = 0;
    await this.inflar();
  }

  private async arrastrar(a: number): Promise<void> {
    const x = COMPUERTA_X[a]!;
    const desde = this.afinador.x;
    const contra = x === desde;
    this.afinador.salirVolando();
    sonido.efecto('soplido');
    const tope = contra ? desde + (desde < 640 ? -70 : 90) : x;
    const vuelta = Math.sign(tope - desde) * 360;
    this.tweens.add({ targets: this.afinador, x: tope, duration: 420, ease: 'Quad.out' });
    this.tweens.add({ targets: this.afinador, y: SUELO - 90, duration: 210, yoyo: true });
    this.tweens.add({ targets: this.afinador, angle: contra ? 0 : vuelta, duration: 420 });
    await this.esperar(440);
    this.afinador.setAngle(0);
    this.afinador.recibirGolpe();
    sonido.efecto('golpeSeco');
    if (contra) await this.esperar(260);
    if (contra) await this.andar(a);
  }

  /** Con los tres llenos, por fin bosteza a gusto. */
  private async ganar(): Promise<void> {
    this.callar();
    this.pasar.setVisible(false);
    this.acciones.ocultar();
    for (const dibujo of this.cola) dibujo.setVisible(false);
    for (const [i, x] of PULMON_X.entries()) {
      const luz = resplandor(this, x, 200, 230).setAlpha(0);
      this.tweens.add({ targets: luz, alpha: 0.75, duration: 500 });
      this.onda(x, 200);
      sonido.efecto((['largo', 'mediano', 'corto'] as const)[i]!);
      await this.esperar(330);
    }
    sonido.efecto('granBostezo');
    sacudir(this, 1300, 0.006);
    await this.esperar(1200);
    sonido.efecto('victoria');
    for (let i = 0; i < 5; i++) {
      this.soplar({ x: 900 - i * 90, y: 300 }, { x: -60, y: 340 });
      await this.esperar(200);
    }
    this.afinador.salirVolando();
    this.tweens.add({ targets: this.afinador, x: -80, y: SUELO - 60, angle: -380, duration: 900 });
    await this.esperar(1000);
    await this.ganado();
  }
}
