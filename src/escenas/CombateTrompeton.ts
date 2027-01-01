import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { TROMPETON, type Punto } from '../datos/criaturas';
import type { Recurso } from '../datos/objetos';
import { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { Guardiana } from '../graficos/Guardiana';
import { Marcador } from '../graficos/Marcador';
import { cambiarPieza, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { Trompeton } from '../graficos/Trompeton';
import { zonaTactil } from '../graficos/zona';
import { ayudas } from '../logica/partida';
import { DIRECCIONES, mismo } from '../logica/rayo';
import {
  ACCIONES_POR_TURNO,
  casillasLibres,
  esSuelo,
  gritoDesde,
  iniciarRebote,
  moverRebote,
  planRebote,
  puedeChispaEnRebote,
  puedeGirar,
  puedeIr,
  puedeLlamarEnRebote,
  puedeUsarEnRebote,
  tarima,
  type AccionRebote,
  type EstadoRebote,
  type EventoRebote,
  type Grito,
} from '../logica/rebote';
import { puedeQuieto } from '../logica/preparacion';
import { Duelo } from './Duelo';

type Imagen = Phaser.GameObjects.Image;
type Sitio = { readonly x: number; readonly y: number };

const enX = (i: number): number => 340 + i * 120;
const enY = (j: number): number => 198 + j * 104;
const enCasilla = ([i, j]: Punto): Sitio => ({ x: enX(i), y: enY(j) });
/** Los pies van en el borde de abajo de la casilla. */
const PIES = 36;
const ALTO_TARIMA = 10;
const TAMANO = { afinador: 0.6, trompeton: 0.56, companero: 0.3 };
const VIDRIERA = { x: 417, paso: 89.3, y: 69 };
const TINTES = [0xe08a7a, 0xe8c070, 0x8fc0a0, 0x86a8d8, 0xc79ad0, 0xe8a060];
const COLOR = { bueno: 0xffd24a, malo: 0xff5a3a, flojo: 0xe8e0d0, luego: 0x7fc4ff };
/** Separación entre los puntos que enseñan por dónde irá el grito, y lo que tarda en cruzar una casilla. */
const PUNTOS = 24;
const VELOCIDAD = 62;
const LECCION = 5;

/**
 * Combate 6: devolverle a Trompetón su propio grito, a base de girar planchas. Las reglas están en
 * logica/rebote.
 */
export class CombateTrompeton extends Duelo {
  private estado!: EstadoRebote;
  private trompeton!: Trompeton;
  private planchas!: readonly Imagen[];
  private cristales!: readonly Imagen[];
  private oidos!: readonly Phaser.GameObjects.Arc[];
  private marcas!: Phaser.GameObjects.Graphics;
  private trazo!: Phaser.GameObjects.Graphics;
  private rutas: readonly { readonly puntos: readonly Sitio[]; readonly color: number }[] = [];
  private luz!: Imagen;
  private sordina!: Imagen;
  private aviso!: Imagen;
  private pasar!: Boton;
  private ayuda!: Phaser.GameObjects.Zone;
  private jugadas = 0;
  private escuchando = false;
  private reloj = 0;

  constructor() {
    super('trompeton', 'bastion', 'fondo_rebote');
  }

  protected override montar(): void {
    this.jugadas = 0;
    this.reloj = 0;
    this.escuchando = false;
    this.rutas = [];
    this.estado = iniciarRebote(TROMPETON, ayudas(this.partida, this.equipo));
    pieza(this, 0, 0, 'fondo_rebote');
    // Los colores tiñen la luz que entra por el ventanal.
    this.cristales = Array.from({ length: TROMPETON.cristales }, (_, i) =>
      pieza(this, VIDRIERA.x + i * VIDRIERA.paso, VIDRIERA.y, 'cristal')
        .setTint(TINTES[i]!)
        .setBlendMode(Phaser.BlendModes.MULTIPLY),
    );
    this.marcas = this.add.graphics();
    this.luz = resplandor(this, 0, 0, 74, COLOR.luego).setAlpha(0.6);
    for (const { en } of TROMPETON.ronda) {
      const { x, y } = enCasilla(en);
      pieza(this, x, y + PIES - ALTO_TARIMA, 'tarima');
    }
    this.trazo = this.add.graphics().setDepth(2);
    this.planchas = TROMPETON.planchas.map(({ en, giro }) => {
      const { x, y } = enCasilla(en);
      return pieza(this, x, y, 'plancha')
        .setFlipX(giro === 'baja')
        .setDepth(this.fondoDe(en[1]));
    });
    const sale = this.sobreTarima(tarima(this.estado).en);
    this.trompeton = new Trompeton(this, sale.x, sale.y).setScale(TAMANO.trompeton);
    this.trompeton.setDepth(this.fondoDe(tarima(this.estado).en[1]) + 0.02);
    this.invitados.add(this.trompeton);
    this.oidos = Array.from({ length: TROMPETON.golpes }, () =>
      this.add.circle(0, 0, 8, 0x3a1a10).setStrokeStyle(3, 0x2a120a).setDepth(2.2),
    );
    this.sordina = pieza(this, 0, 0, 'sordina_tapon')
      .setScale(0.6 / DENSIDAD)
      .setDepth(2.2)
      .setVisible(false);
    const { x, y } = enCasilla(this.estado.sitio);
    this.afinador = this.ponerAfinador(x, y + PIES).setScale(TAMANO.afinador);
    this.afinador.setDepth(this.fondoDe(this.estado.sitio[1]) + 0.03);
    this.aviso = pieza(this, 0, 0, 'peligro')
      .setScale(0.8 / DENSIDAD)
      .setDepth(2.3)
      .setVisible(false);

    this.ponerTemple(this.estado.temple);
    this.acciones = new Marcador(this, 640, 700, 'accion', ACCIONES_POR_TURNO);
    for (let i = 0; i < TROMPETON.columnas; i++) {
      for (let j = 0; j < TROMPETON.filas; j++) {
        zonaTactil(this, enX(i), enY(j), 120, 104).on(Phaser.Input.Events.POINTER_UP, () =>
          this.tocarCasilla([i, j]),
        );
      }
    }
    this.ayuda = this.ponerAyuda(100, 96, {
      peligro: () =>
        moverRebote(this.estado, { tipo: 'esperar' }).eventos.flatMap(
          (evento, _, todos): Sitio[] => {
            if (evento.tipo === 'cristalRoto') return [this.cristales[evento.quedan]!];
            if (evento.tipo !== 'templePerdido' && evento.tipo !== 'aguantado') return [];
            const grita = todos.find((otro) => otro.tipo === 'grita');
            return grita ? [enCasilla(this.estado.sitio)] : [];
          },
        ),
      meta: () => {
        const accion = planRebote(this.estado)?.find(({ tipo }) => tipo === 'girar');
        return accion?.tipo === 'girar' ? this.planchas[accion.plancha]! : null;
      },
      jugada: () => this.senalarPlan(),
    });
    this.pasar = new Boton(this, 1216, 420, {
      icono: 'esperar',
      lado: 112,
      escala: 0.7,
      alPulsar: () => void this.jugar({ tipo: 'esperar' }),
    });
    this.ponerRecursos(this.utiles(), 1104, 548, (recurso) => this.usar(recurso), { porFila: 2 });
    this.ponerRecursos(this.estado.companeros, 70, 672, (quien) => this.usar(quien), { paso: 106 });
  }

  /** Cada fila tapa a la de detrás. */
  private fondoDe(fila: number): number {
    return 0.1 + fila * 0.1;
  }

  private sobreTarima(en: Punto): Sitio {
    const { x, y } = enCasilla(en);
    return { x, y: y + PIES - ALTO_TARIMA - 12 };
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
        return puedeChispaEnRebote(estado);
      case 'carcoma':
      case 'zancuda':
      case 'guardiana':
      case 'polillas':
        return puedeLlamarEnRebote(estado, recurso);
      case 'diapason':
      case 'fuelle':
        return puedeUsarEnRebote(estado, recurso);
      default:
        return false;
    }
  }

  private usar(recurso: Recurso): void {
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
          casillasLibres(this.estado).map((valor) => ({
            ...enCasilla(valor),
            ancho: 116,
            alto: 100,
            valor,
          })),
          (a) => void this.jugar({ tipo: 'llevar', a }),
        );
      case 'guardiana':
      case 'polillas':
        return this.elegirDestino(
          recurso,
          TROMPETON.planchas.map(({ en }, valor) => ({
            ...enCasilla(en),
            ancho: 116,
            alto: 100,
            valor,
          })),
          (plancha) => void this.jugar({ tipo: 'enviar', quien: recurso, plancha }),
        );
      case 'diapason':
      case 'fuelle':
        return void this.jugar({ tipo: 'usar', herramienta: recurso });
    }
  }

  /** Con la oreja pegada al suelo se adivina también el grito siguiente. */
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
    this.reloj += delta / 1000;
    const { x, y } = this.afinador;
    this.ayuda.setPosition(x, y - 40);
    this.aviso.setPosition(x, y - 118);
    const cabeza = this.trompeton.y - 148;
    this.oidos.forEach((punto, i) =>
      punto.setPosition(this.trompeton.x + (i - (TROMPETON.golpes - 1) / 2) * 22, cabeza),
    );
    this.sordina.setPosition(this.trompeton.x, this.trompeton.y - 76);
    this.pintarRutas();
  }

  /** Puntos que corren por donde irá el grito. */
  private pintarRutas(): void {
    const { trazo } = this;
    trazo.clear();
    const corre = (this.reloj * 70) % PUNTOS;
    for (const { puntos, color } of this.rutas) {
      let falta = corre;
      for (let i = 1; i < puntos.length; i++) {
        const [a, b] = [puntos[i - 1]!, puntos[i]!];
        const largo = Math.hypot(b.x - a.x, b.y - a.y);
        trazo.lineStyle(4, color, 0.4).lineBetween(a.x, a.y, b.x, b.y);
        for (; falta < largo; falta += PUNTOS) {
          const t = falta / largo;
          const [x, y] = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
          trazo.fillStyle(0x1a0f07, 0.8).fillCircle(x, y, 7.5);
          trazo.fillStyle(color, 1).fillCircle(x, y, 5.5);
        }
        falta -= largo;
      }
    }
  }

  protected override async empezar(): Promise<void> {
    await this.esperar(500);
    this.trompeton.mirar(tarima(this.estado).hacia);
    await this.trompeton.gritar(() => {
      sonido.efecto('trompetazo');
      sacudir(this, 500, 0.007);
      this.onda(this.trompeton.x, this.trompeton.y - 70);
      for (const cristal of this.cristales) {
        this.tweens.add({ targets: cristal, y: '+=5', duration: 45, yoyo: true, repeat: 5 });
      }
    });
    await this.esperar(700);
    this.esperarJugador();
  }

  private esperarJugador(): void {
    const { estado } = this;
    this.ocupado = false;
    this.acciones.poner(estado.acciones);
    this.anunciar();
    this.marcar();
    this.pasar.activar(true);
    this.activar((recurso) => this.puede(recurso));
    // Sin gastar nada, esperar es hacer de estatua.
    const quieto = puedeQuieto(estado);
    this.pasar.cambiarIcono(quieto ? 'quieto' : 'esperar');
    if (this.jugadas < LECCION) this.senalarPlan();
  }

  /** Las casillas a las que se llega y las planchas que se alcanzan desde aquí. */
  private marcar(): void {
    const { marcas, estado } = this;
    marcas.clear();
    for (let i = 0; i < TROMPETON.columnas; i++) {
      for (let j = 0; j < TROMPETON.filas; j++) {
        if (!puedeIr(estado, [i, j])) continue;
        marcas.fillStyle(0xffe2a0, 0.16).fillRoundedRect(enX(i) - 50, enY(j) - 42, 100, 84, 14);
        marcas.lineStyle(3, 0xffe2a0, 0.5).strokeRoundedRect(enX(i) - 50, enY(j) - 42, 100, 84, 14);
      }
    }
    this.planchas.forEach((plancha, i) => {
      this.tweens.killTweensOf(plancha);
      plancha.setScale(1 / DENSIDAD);
      if (!puedeGirar(estado, i)) return;
      this.tweens.add({
        targets: plancha,
        scale: 1.12 / DENSIDAD,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
  }

  private ruta(estado: EstadoRebote, grito: Grito): readonly Sitio[] {
    const puntos = [tarima(estado).en, ...grito.camino].map(enCasilla);
    if (grito.alcanza !== 'fuera') return puntos;
    const [dx, dy] = DIRECCIONES[grito.rumbo];
    const ultimo = puntos.at(-1)!;
    return [...puntos, { x: ultimo.x + dx * 74, y: ultimo.y + dy * 64 }];
  }

  /** Enseña por dónde irá el grito, a quién le llega y a qué tarima salta después. */
  private anunciar(): void {
    const { estado } = this;
    const { hacia } = tarima(estado);
    this.trompeton.mirar(hacia);
    this.sordina.setVisible(estado.callado);
    const grito = gritoDesde(estado);
    const color = {
      trompeton: COLOR.bueno,
      afinador: COLOR.malo,
      fuera: estado.cristales > 0 ? COLOR.flojo : COLOR.malo,
      carcoma: COLOR.flojo,
    }[grito.alcanza];
    const despues = moverRebote(estado, { tipo: 'esperar' }).estado;
    this.rutas = [
      ...(estado.callado ? [] : [{ puntos: this.ruta(estado, grito), color }]),
      ...(this.escuchando && despues.resultado === 'enCurso'
        ? [{ puntos: this.ruta(despues, gritoDesde(despues)), color: COLOR.luego }]
        : []),
    ];
    const { x, y } = enCasilla(tarima(estado, 1).en);
    this.luz.setPosition(x, y + 20).setVisible(true);
    this.aviso.setVisible(
      moverRebote(estado, { tipo: 'esperar' }).eventos.some(
        ({ tipo }) => tipo === 'templePerdido' || tipo === 'aguantado',
      ),
    );
    this.oidos.forEach((punto, i) => punto.setFillStyle(i < estado.oidos ? 0xffe2a0 : 0x3a1a10));
  }

  private callar(): void {
    this.rutas = [];
    this.marcas.clear();
    this.aviso.setVisible(false);
    for (const plancha of this.planchas) {
      this.tweens.killTweensOf(plancha);
      plancha.setScale(1 / DENSIDAD);
    }
  }

  private tocarCasilla(en: Punto): void {
    if (this.ocupado) return;
    const plancha = TROMPETON.planchas.findIndex((cual) => mismo(cual.en, en));
    if (plancha >= 0 && puedeGirar(this.estado, plancha)) {
      void this.jugar({ tipo: 'girar', plancha });
      return;
    }
    if (puedeIr(this.estado, en)) {
      void this.jugar({ tipo: 'mover', a: en });
      return;
    }
    const a = this.haciaAlli(en);
    if (a) void this.jugar({ tipo: 'mover', a });
    else sonido.efecto('fallo');
  }

  /** Si no llega de una vez, da el paso que más lo acerca. */
  private haciaAlli([x, y]: Punto): Punto | null {
    const lejos = ([a, b]: Punto): number => Math.hypot(a - x, b - y);
    let mejor: Punto | null = null;
    for (let i = 0; i < TROMPETON.columnas; i++) {
      for (let j = 0; j < TROMPETON.filas; j++) {
        const en: Punto = [i, j];
        if (!esSuelo(TROMPETON, en) || !puedeIr(this.estado, en)) continue;
        if (lejos(en) < lejos(mejor ?? this.estado.sitio)) mejor = en;
      }
    }
    return mejor;
  }

  private senalarPlan(): void {
    const accion = planRebote(this.estado)?.[0];
    if (!accion) return;
    if (accion.tipo === 'mover') this.mano.señalar(enCasilla(accion.a));
    else if (accion.tipo === 'girar') this.mano.señalar(this.planchas[accion.plancha]!);
    else this.mano.señalar(this.pasar);
  }

  private async jugar(accion: AccionRebote): Promise<void> {
    if (this.ocupado) return;
    const { estado, eventos } = moverRebote(this.estado, accion);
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
    this.afina(estado.oidos / TROMPETON.golpes);
    for (const evento of eventos) await this.representar(evento, accion, antes, eventos);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(
    evento: EventoRebote,
    accion: AccionRebote,
    antes: EstadoRebote,
    eventos: readonly EventoRebote[],
  ): Promise<void> {
    switch (evento.tipo) {
      case 'movido': {
        const [dx, dy] = [evento.a[0] - antes.sitio[0], evento.a[1] - antes.sitio[1]];
        return this.andar(evento.a, Math.abs(dx + dy) > 1);
      }
      case 'girada':
        // La primera es la que se ha pedido; las del grito giran solas.
        if (eventos.indexOf(evento) === 0) await this.empujar(accion, evento.planchas);
        return this.girar(evento.planchas);
      case 'callado':
        return this.hacerCallar(accion.tipo === 'chispa');
      case 'plantada':
        return this.plantarCarcoma(evento.en);
      case 'seLevanta':
        return this.levantarCarcoma();
      case 'llevado': {
        sonido.efecto('llamada');
        const { x, y } = enCasilla(evento.a);
        await this.llevarEnZancos(x, y + PIES);
        this.afinador.setDepth(this.fondoDe(evento.a[1]) + 0.03);
        return;
      }
      case 'quieto':
        return this.hacerEstatua();
      case 'grita':
        return this.gritar(antes, evento.grito);
      case 'oido':
        return this.oirse(evento.cuantos);
      case 'empujado':
        return this.empujado(evento.a);
      case 'cristalRoto':
        return this.romper(evento.quedan);
      case 'aguantado':
        sonido.efecto('golpeSeco');
        this.afinador.recibirGolpe();
        void this.afinador.hacer('aguanta');
        return this.esperar(500);
      case 'templePerdido':
        this.afinador.recibirGolpe();
        sonido.efecto('fallo');
        this.temple.poner(this.estado.temple);
        return this.esperar(420);
      case 'salta':
        return this.saltar(evento.a);
      case 'turnoTerminado':
        return this.esperar(60);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perdido();
    }
  }

  private async andar(a: Punto, lejos: boolean): Promise<void> {
    const { afinador } = this;
    const { x, y } = enCasilla(a);
    const desde = { x: afinador.x, y: afinador.y };
    const ms = lejos ? 520 : 360;
    if (x !== desde.x) afinador.mirarA(x);
    if (lejos) {
      sonido.efecto('zancada');
      afinador.setDepth(2.4);
    } else afinador.andar();
    const salto = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: ms,
      onUpdate: (cuenta) => {
        const t = cuenta.getValue() ?? 1;
        const alto = lejos ? 70 * Math.sin(Math.PI * t) : 0;
        afinador.setPosition(
          desde.x + (x - desde.x) * t,
          desde.y + (y + PIES - desde.y) * t - alto,
        );
      },
    });
    await this.esperar(ms + 20);
    salto.stop();
    afinador.setPosition(x, y + PIES).setDepth(this.fondoDe(a[1]) + 0.03);
    afinador.parar();
  }

  /** De dónde viene el empujón: una mano, el fuelle o quien haya venido a ayudar. */
  private async empujar(accion: AccionRebote, planchas: readonly number[]): Promise<void> {
    const { afinador } = this;
    if (accion.tipo === 'usar') {
      await this.animarUtil('fuelle', afinador.x, afinador.y - 110);
      for (const cual of planchas) {
        this.soplar({ x: afinador.x, y: afinador.y - 60 }, this.planchas[cual]!);
      }
      return;
    }
    if (accion.tipo === 'enviar') {
      const { x, y } = this.planchas[accion.plancha]!;
      sonido.efecto(accion.quien === 'guardiana' ? 'llamada' : 'aleteo');
      if (accion.quien === 'guardiana') await this.volarGuardiana(x, y);
      else await this.volarPolillas(x, y);
      return;
    }
    const plancha = this.planchas[planchas[0]!]!;
    if (Math.abs(plancha.x - afinador.x) > 4) afinador.mirarA(plancha.x);
    afinador.actuar();
    await this.esperar(120);
  }

  private async girar(planchas: readonly number[]): Promise<void> {
    if (!planchas.length) return;
    sonido.efecto('planchazo');
    for (const cual of planchas) {
      const plancha = this.planchas[cual]!;
      const baja = !plancha.flipX;
      this.tweens.add({
        targets: plancha,
        scaleX: 0.12 / DENSIDAD,
        duration: 110,
        yoyo: true,
        onYoyo: () => plancha.setFlipX(baja),
      });
    }
    await this.esperar(260);
  }

  private async volarGuardiana(x: number, y: number): Promise<void> {
    const quien = new Guardiana(this, -100, 300, 'afinada').setScale(TAMANO.companero);
    quien.setDepth(2.4);
    this.invitados.add(quien);
    this.tweens.add({ targets: quien, x: x - 30, y: y + 20, duration: 620, ease: 'Sine.out' });
    await this.esperar(640);
    quien.mostrar('inflarse');
    sonido.efecto('aleteo');
    this.time.delayedCall(320, () => {
      quien.mostrar('afinada');
      this.tweens.add({
        targets: quien,
        x: 1400,
        y: 160,
        duration: 700,
        ease: 'Sine.in',
        onComplete: () => {
          this.invitados.delete(quien);
          quien.destroy();
        },
      });
    });
  }

  private async volarPolillas(x: number, y: number): Promise<void> {
    const nube = new Polillas(this, this.afinador.x, this.afinador.y - 110, 9, 26, 0.32);
    this.invitados.add(nube);
    await nube.volar(x, y, 520);
    this.time.delayedCall(320, () => {
      void nube.volar(1400, 120, 700).then(() => {
        this.invitados.delete(nube);
        nube.destroy();
      });
    });
  }

  /** El diapasón lo distrae y una chispa le salta en la boca: este turno no grita. */
  private async hacerCallar(chispa: boolean): Promise<void> {
    const boca = { x: this.trompeton.x, y: this.trompeton.y - 76 };
    if (chispa) {
      void this.afinador.hacer('chispazo');
      await this.esperar(170);
      const destello = pieza(this, this.afinador.x, this.afinador.y - 80, 'destello')
        .setScale(0.4 / DENSIDAD)
        .setDepth(5)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({ targets: destello, ...boca, duration: 360, ease: 'Sine.in' });
      await this.esperar(380);
      destello.destroy();
      sonido.efecto('chispa');
    } else await this.animarUtil('diapason', this.afinador.x, this.afinador.y - 110);
    this.onda(boca.x, boca.y);
    this.trompeton.hinchar(0.2, 200);
    this.sordina.setVisible(true);
    await this.esperar(380);
    this.trompeton.hinchar(0, 300);
  }

  private async plantarCarcoma(en: Punto): Promise<void> {
    sonido.efecto('llamada');
    const { x, y } = enCasilla(en);
    await this.sentarCarcoma(x + 30, y + PIES);
    this.plantada?.setScale(Math.sign(this.plantada.scaleX) * TAMANO.companero, TAMANO.companero);
    this.plantada?.setDepth(this.fondoDe(en[1]) + 0.01);
  }

  /** El grito recorre su camino casilla a casilla. */
  private async gritar(antes: EstadoRebote, grito: Grito): Promise<void> {
    this.sordina.setVisible(false);
    const puntos = this.ruta(antes, grito);
    this.trompeton.mirar(tarima(antes).hacia, 80);
    await this.trompeton.gritar(() => {
      sonido.efecto('trompetazo');
      sacudir(this, 260, 0.004);
    });
    const golpes = [...grito.planchas];
    for (let i = 1; i < puntos.length; i++) {
      const { x, y } = puntos[i]!;
      const aro = this.add.circle(x, y, 26).setStrokeStyle(7, 0xffe2a0).setDepth(2);
      this.tweens.add({
        targets: aro,
        scale: 2,
        alpha: 0,
        duration: 420,
        onComplete: () => aro.destroy(),
      });
      const plancha = this.planchas[golpes[0] ?? -1];
      if (plancha && plancha.x === x && plancha.y === y) {
        golpes.shift();
        sonido.efecto('golpeSeco');
        this.tweens.add({ targets: plancha, angle: 9, duration: 50, yoyo: true, repeat: 1 });
      }
      await this.esperar(VELOCIDAD);
    }
    if (grito.alcanza === 'carcoma') {
      this.onda(this.plantada?.x ?? 0, (this.plantada?.y ?? 0) - 30);
      this.plantada?.mostrar('inflarse');
      sonido.gesto('inflarse');
      await this.esperar(260);
    } else await this.esperar(90);
  }

  /** Se oye a sí mismo. No le gusta. */
  private async oirse(cuantos: number): Promise<void> {
    const { x, y } = this.trompeton;
    this.onda(x, y - 70);
    sonido.efecto(cuantos === TROMPETON.golpes ? 'acierto' : 'aciertoEscuchado');
    this.oidos[cuantos - 1]?.setFillStyle(0xffe2a0);
    this.tweens.add({ targets: this.oidos[cuantos - 1], scale: 2, duration: 180, yoyo: true });
    this.tweens.add({ targets: this.trompeton, angle: 10, duration: 60, yoyo: true, repeat: 4 });
    await this.esperar(620);
    this.trompeton.setAngle(0);
  }

  private async empujado(a: Punto): Promise<void> {
    const { x, y } = enCasilla(a);
    this.afinador.recibirGolpe();
    sonido.efecto('soplido');
    this.tweens.add({ targets: this.afinador, x, y: y + PIES, duration: 260, ease: 'Quad.out' });
    await this.esperar(280);
    this.afinador.setDepth(this.fondoDe(a[1]) + 0.03);
  }

  private async romper(cual: number): Promise<void> {
    const cristal = this.cristales[cual]!;
    sonido.efecto('vidrio');
    cambiarPieza(cristal, 'cristal_roto');
    sacudir(this, 160, 0.003);
    for (let i = 0; i < 6; i++) {
      const trozo = this.add
        .triangle(cristal.x + (i - 2.5) * 12, cristal.y + 20, 0, 18, 9, 0, 20, 14, TINTES[cual])
        .setStrokeStyle(2, 0x2a120a)
        .setDepth(3)
        .setAngle(i * 60);
      this.tweens.add({
        targets: trozo,
        x: `+=${(i - 2.5) * 16}`,
        y: 150 + ((i * 37) % 60),
        angle: '+=220',
        alpha: 0,
        duration: 620 + i * 40,
        ease: 'Quad.in',
        onComplete: () => trozo.destroy(),
      });
    }
    await this.esperar(420);
  }

  private async saltar(a: Punto): Promise<void> {
    const { trompeton } = this;
    const { x, y } = this.sobreTarima(a);
    const desde = { x: trompeton.x, y: trompeton.y };
    this.luz.setVisible(false);
    trompeton.setDepth(2.1);
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 420,
      onUpdate: (cuenta) => {
        const t = cuenta.getValue() ?? 1;
        trompeton.setPosition(
          desde.x + (x - desde.x) * t,
          desde.y + (y - desde.y) * t - 90 * Math.sin(Math.PI * t),
        );
      },
    });
    await this.esperar(440);
    trompeton.setPosition(x, y).setDepth(this.fondoDe(a[1]) + 0.02);
    sonido.efecto('golpeSeco');
    sacudir(this, 120, 0.003);
  }

  /** A la tercera entiende que ese chillido es suyo, y se calla. */
  private async ganar(): Promise<void> {
    this.callar();
    this.luz.setVisible(false);
    this.pasar.setVisible(false);
    this.acciones.ocultar();
    const { trompeton } = this;
    trompeton.estar('triste');
    trompeton.mirar('abajo', 700);
    await this.esperar(900);
    for (const punto of this.oidos) punto.setVisible(false);
    this.afinador.mirarA(trompeton.x);
    sonido.efecto('victoria');
    const luz = resplandor(this, trompeton.x, trompeton.y - 60, 190).setAlpha(0);
    this.tweens.add({ targets: luz, alpha: 0.7, duration: 700 });
    // Los cristales que quedan devuelven la luz, uno a uno.
    for (const [i, cristal] of this.cristales.entries()) {
      if (i >= this.estado.cristales) continue;
      this.tweens.add({ targets: cristal, alpha: 0.55, duration: 160, yoyo: true });
      sonido.corneta(i, 0.25);
      await this.esperar(150);
    }
    await this.afinador.hacer('saludo');
    await this.esperar(700);
    await this.ganado();
  }
}
