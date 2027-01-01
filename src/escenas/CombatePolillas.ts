import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { POLILLAS, type Punto } from '../datos/criaturas';
import type { Recurso } from '../datos/objetos';
import { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { Marcador } from '../graficos/Marcador';
import { cambiarPieza, COLOR, DENSIDAD, pieza, resplandor } from '../graficos/piezas';
import { Polillas } from '../graficos/Polillas';
import { zonaTactil } from '../graficos/zona';
import {
  ACCIONES_POR_TURNO,
  iniciarEnjambre,
  lamparaEn,
  moverEnjambre,
  planEnjambre,
  puedeAlumbrar,
  puedeCadena,
  puedeLlevarA,
  puedeMoverseEntre,
  puedeTaparCuero,
  puedeUsarEnEnjambre,
  vuelo,
  type AccionEnjambre,
  type EstadoEnjambre,
  type EventoEnjambre,
} from '../logica/enjambre';
import { ayudas } from '../logica/partida';
import { puedeQuieto } from '../logica/preparacion';
import { dondeActua, Duelo } from './Duelo';

type Imagen = Phaser.GameObjects.Image;

const SUELO = 626;
const VIGA = 72;
const ANILLA_Y = 500;
/** La cadena de cada lámpara cae al lado de su columna. */
const ANILLA_DX = 46;
const lugar = (columna: number): number => 160 + columna * 160;
const altura = (fila: number): number => 176 + fila * 122;
const sitioDe = ([columna, fila]: Punto): { readonly x: number; readonly y: number } => ({
  x: lugar(columna),
  y: altura(fila),
});
/** Largo del dibujo del rastro. */
const RASTRO = 112;
const VUELO_MS = 620;
/** Jugadas que señala la mano al empezar. */
const LECCION = 3;
/** Eslabones que se ven al final de la cadena, en píxeles de la imagen. */
const ESLABONES = 118;

/** Combate 4: llevar tres nubes de polillas al farol grande, de luz en luz. Las reglas están en logica/enjambre. */
export class CombatePolillas extends Duelo {
  private estado!: EstadoEnjambre;
  private lamparas!: readonly Imagen[];
  private anillas!: readonly Imagen[];
  private cueros!: readonly Imagen[];
  private avisos!: readonly Imagen[];
  private rastros!: readonly Imagen[];
  /** Un vuelo más, si se pone a escuchar. */
  private rastrosLejos!: readonly Imagen[];
  private escuchando = false;
  private farolera: { readonly quien: Guardiana; readonly luz: Imagen } | null = null;
  private nubes!: readonly Polillas[];
  private marcas!: readonly Imagen[];
  private penumbra!: Phaser.GameObjects.Rectangle;
  private pasar!: Boton;
  private ayuda!: Phaser.GameObjects.Zone;
  private jugadas = 0;

  constructor() {
    super('polillas', 'mina', 'fondo_enjambre');
  }

  protected override montar(): void {
    this.jugadas = 0;
    this.escuchando = false;
    this.farolera = null;
    this.estado = iniciarEnjambre(POLILLAS, ayudas(this.partida, this.equipo));
    const { datos } = this.estado;
    pieza(this, 0, 0, 'fondo_enjambre');
    polvo(this);
    this.marcas = Array.from({ length: datos.columnas }, (_, i) =>
      pieza(this, lugar(i), SUELO + 4, 'tabla_luz')
        .setScale(0.68 / DENSIDAD)
        .setAlpha(0),
    );
    this.cueros = datos.cueros.map((punto) => {
      const { x, y } = sitioDe(punto);
      this.cuerda(x - 18, y - 60);
      this.cuerda(x + 18, y - 60);
      return pieza(this, x, y, 'cuero_tendido').setScale(0.92 / DENSIDAD);
    });
    this.anillas = datos.lamparas.map(([columna]) => {
      const x = lugar(columna) + ANILLA_DX;
      this.cuerda(x, ANILLA_Y - 40);
      const anilla = pieza(this, x, ANILLA_Y, 'cadena');
      return anilla.setCrop(0, anilla.height - ESLABONES, anilla.width, ESLABONES);
    });
    this.lamparas = datos.lamparas.map((punto, i) => {
      const { x, y } = sitioDe(punto);
      if (punto[1] > 0) this.cuerda(x, y - 60);
      const lampara = pieza(this, x, y, 'candil_no');
      this.pintarLampara(lampara, i, this.estado.encendidas.includes(i));
      return lampara;
    });
    this.penumbra = this.add.rectangle(640, 360, 1280, 720, 0x0a0604).setAlpha(0);
    this.rastros = datos.nubes.map(() => pieza(this, 0, 0, 'rastro').setVisible(false));
    this.rastrosLejos = datos.nubes.map(() =>
      pieza(this, 0, 0, 'rastro').setAlpha(0.5).setVisible(false),
    );
    this.avisos = datos.cueros.map((punto) =>
      pieza(this, sitioDe(punto).x, sitioDe(punto).y, 'peligro').setVisible(false),
    );
    this.nubes = datos.nubes.map((punto, i) => {
      const { x, y } = this.sitioNube(punto, i);
      return new Polillas(this, x, y, 10, 42, 0.4);
    });
    this.afinador = this.ponerAfinador(lugar(this.estado.sitio), SUELO);

    this.ponerTemple(this.estado.temple);
    this.acciones = new Marcador(this, 640, 700, 'accion', ACCIONES_POR_TURNO);
    for (let i = 0; i < datos.columnas; i++) {
      zonaTactil(this, lugar(i), 400, 158, 560).on(Phaser.Input.Events.POINTER_UP, () =>
        this.tocarColumna(i),
      );
    }
    this.ayuda = this.ponerAyuda(80, 110, {
      peligro: () =>
        moverEnjambre(this.estado, { tipo: 'esperar' }).eventos.flatMap((evento) =>
          evento.tipo === 'muerden' ? [sitioDe(evento.en)] : [],
        ),
      meta: () => {
        const columna = dondeActua(planEnjambre(this.estado), this.estado.sitio);
        const lampara = columna === null ? -1 : lamparaEn(this.estado, columna);
        return lampara < 0 ? null : sitioDe(this.estado.datos.lamparas[lampara]!);
      },
      jugada: () => this.senalarPlan(),
    });
    this.pasar = new Boton(this, 1220, 420, {
      icono: 'esperar',
      lado: 104,
      escala: 0.66,
      alPulsar: () => void this.jugar({ tipo: 'esperar' }),
    });
    const utiles = this.utiles();
    const distintos = new Set(utiles).size;
    this.ponerRecursos(utiles, 1222 - distintos * 118, 58, (recurso) => this.usar(recurso));
    this.ponerRecursos(this.estado.companeros, 70, 672, (quien) => this.usar(quien), { paso: 106 });
  }

  private utiles(): readonly Recurso[] {
    return [...(this.sabe('oreja') ? (['oreja'] as const) : []), ...this.estado.herramientas];
  }

  private activar(puede: (recurso: Recurso) => boolean): void {
    this.activarRecursos([...this.utiles(), ...this.estado.companeros], puede);
  }

  private puede(recurso: Recurso): boolean {
    const { estado } = this;
    switch (recurso) {
      case 'oreja':
        return !this.escuchando;
      case 'carcoma':
        return puedeTaparCuero(estado);
      case 'zancuda':
        return this.marcas.some((_, columna) => puedeLlevarA(estado, columna));
      case 'guardiana':
        return puedeAlumbrar(estado);
      case 'diapason':
      case 'fuelle':
        return puedeUsarEnEnjambre(estado, recurso);
      default:
        return false;
    }
  }

  private usar(recurso: Recurso): void {
    if (recurso === 'oreja') this.escuchar();
    else if (recurso === 'carcoma') void this.jugar({ tipo: 'plantar' });
    else if (recurso === 'guardiana') void this.jugar({ tipo: 'alumbrar' });
    else if (recurso === 'zancuda') {
      this.elegirDestino(
        recurso,
        this.marcas.flatMap((_, valor) =>
          puedeLlevarA(this.estado, valor)
            ? [{ x: lugar(valor), y: 560, ancho: 156, alto: 300, valor }]
            : [],
        ),
        (a) => void this.jugar({ tipo: 'llevar', a }),
      );
    } else if (recurso === 'diapason' || recurso === 'fuelle') {
      void this.jugar({ tipo: 'usar', herramienta: recurso });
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

  private cuerda(x: number, hasta: number): void {
    this.add.rectangle(x, VIGA, 3, Math.max(0, hasta - VIGA), 0x2a1b0e).setOrigin(0.5, 0);
  }

  /** Dos nubes pueden coincidir: cada una se aparta un poco. */
  private sitioNube(punto: Punto, i: number): { readonly x: number; readonly y: number } {
    const { x, y } = sitioDe(punto);
    return { x: x + (i - 1) * 18, y: y + (i % 2 ? 10 : -6) };
  }

  private pintarLampara(lampara: Imagen, i: number, encendida: boolean): void {
    if (i === POLILLAS.farol) {
      cambiarPieza(lampara, encendida ? 'farol_grande_si' : 'farol_grande_no');
      lampara.setScale(0.8 / DENSIDAD);
      return;
    }
    // El candil está dibujado desde el gancho del que cuelga.
    const { y } = sitioDe(POLILLAS.lamparas[i]!);
    cambiarPieza(lampara, encendida ? 'candil_si' : 'candil_no').setY(y - 88);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    for (const nube of this.nubes) nube.actualizar(delta);
    this.ayuda.setPosition(this.afinador.x, this.afinador.y - 55);
  }

  protected override async empezar(): Promise<void> {
    await this.esperar(400);
    sonido.efecto('aleteo');
    for (const nube of this.nubes) {
      nube.ensanchar(90, 300);
      this.time.delayedCall(420, () => nube.ensanchar(40, 420));
    }
    sacudir(this, 260, 0.003);
    await this.esperar(900);
    this.esperarJugador();
  }

  private esperarJugador(): void {
    const { estado } = this;
    this.ocupado = false;
    this.acciones.poner(estado.acciones);
    this.marcas.forEach((marca, i) => marca.setAlpha(puedeMoverseEntre(estado, i) ? 0.4 : 0));
    const aqui = lamparaEn(estado, estado.sitio);
    this.anillas.forEach((anilla, i) => {
      this.tweens.killTweensOf(anilla);
      anilla
        .setScale(1 / DENSIDAD)
        .setY(ANILLA_Y)
        .clearTint();
      if (i !== aqui || !puedeCadena(estado)) return;
      this.tweens.add({
        targets: anilla,
        scale: 1.25 / DENSIDAD,
        duration: 420,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
    this.penumbra.setAlpha(estado.encendidas.length ? 0 : 0.36);
    this.anunciar();
    this.pasar.activar(true);
    this.activar((recurso) => this.puede(recurso));
    // Sin gastar nada, esperar es hacer de estatua.
    const quieto = puedeQuieto(estado);
    this.pasar.cambiarIcono(quieto ? 'quieto' : 'esperar');
    if (this.jugadas < LECCION) this.senalarPlan();
  }

  /** Un rastro enseña adónde volará cada nube al terminar el turno. */
  private anunciar(): void {
    const { estado } = this;
    const { datos } = estado;
    const destinos = datos.nubes.map((_, i) => vuelo(estado, i));
    this.trazar(this.rastros, estado.nubes, destinos);
    const luego = moverEnjambre(estado, { tipo: 'esperar' }).estado;
    const lejos = this.escuchando ? datos.nubes.map((_, i) => vuelo(luego, i)) : [];
    this.trazar(this.rastrosLejos, luego.nubes, lejos);
    this.avisos.forEach((aviso, i) => {
      const [columna, fila] = datos.cueros[i]!;
      const pasan = destinos.some((a) => a?.[0] === columna && a[1] === fila);
      this.tweens.killTweensOf(aviso);
      aviso.setVisible(pasan).setScale(1 / DENSIDAD);
      if (!pasan) return;
      this.tweens.add({
        targets: aviso,
        scale: 1.25 / DENSIDAD,
        duration: 300,
        yoyo: true,
        repeat: -1,
      });
    });
  }

  private trazar(
    rastros: readonly Imagen[],
    desdes: readonly (Punto | null)[],
    destinos: readonly (Punto | null)[],
  ): void {
    rastros.forEach((rastro, i) => {
      const de = desdes[i];
      const a = destinos[i];
      rastro.setVisible(false);
      if (!de || !a || (de[0] === a[0] && de[1] === a[1])) return;
      const desde = this.sitioNube(de, i);
      const hasta = this.sitioNube(a, i);
      const angulo = Math.atan2(hasta.y - desde.y, hasta.x - desde.x);
      const largo = Math.hypot(hasta.x - desde.x, hasta.y - desde.y);
      rastro
        .setVisible(true)
        .setPosition(desde.x + Math.cos(angulo) * 26, desde.y + Math.sin(angulo) * 26)
        .setRotation(angulo)
        .setScale(Math.max(0.6, (largo - 52) / RASTRO) / DENSIDAD, 1 / DENSIDAD);
    });
  }

  private callar(): void {
    for (const rastro of [...this.rastros, ...this.rastrosLejos]) rastro.setVisible(false);
    for (const aviso of this.avisos) aviso.setVisible(false);
    for (const marca of this.marcas) marca.setAlpha(0);
  }

  private tocarColumna(columna: number): void {
    const { estado } = this;
    if (columna === estado.sitio) {
      if (puedeCadena(estado)) void this.jugar({ tipo: 'cadena' });
      return;
    }
    // Con la zancada, de una vez hasta donde llegue.
    const a = puedeMoverseEntre(estado, columna)
      ? columna
      : estado.sitio + Math.sign(columna - estado.sitio);
    void this.jugar({ tipo: 'mover', a });
  }

  private senalarPlan(): void {
    const accion = planEnjambre(this.estado)?.[0];
    if (!accion) return;
    if (accion.tipo === 'mover') this.mano.señalar({ x: lugar(accion.a), y: SUELO - 40 });
    else if (accion.tipo === 'cadena') {
      this.mano.señalar({ x: lugar(this.estado.sitio) + ANILLA_DX, y: ANILLA_Y });
    } else this.mano.señalar(this.pasar);
  }

  private async jugar(accion: AccionEnjambre): Promise<void> {
    if (this.ocupado) return;
    const { estado, eventos } = moverEnjambre(this.estado, accion);
    if (estado === this.estado) return;
    this.ocupado = true;
    this.jugadas++;
    this.mano.señalar(null);
    this.pasar.activar(false);
    this.activar(() => false);
    this.cerrarDestinos();
    this.escuchando = false;
    for (const marca of this.marcas) marca.setAlpha(0);
    this.acciones.poner(accion.tipo === 'esperar' ? 0 : this.estado.acciones - 1);
    const antes = this.estado;
    this.estado = estado;
    this.afina(estado.nubes.filter((nube) => !nube).length / estado.nubes.length);
    for (const evento of eventos) await this.representar(evento, antes, eventos);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(
    evento: EventoEnjambre,
    antes: EstadoEnjambre,
    eventos: readonly EventoEnjambre[],
  ): Promise<void> {
    const { estado } = this;
    switch (evento.tipo) {
      case 'movido':
        return this.andar(evento.a, antes);
      case 'encendida':
      case 'apagada':
        return this.tirar(evento.lampara, evento.tipo === 'encendida');
      case 'tiembla':
        await this.animarUtil('diapason', this.afinador.x, this.afinador.y - 150);
        for (const cuero of this.cueros) {
          this.tweens.add({ targets: cuero, x: '+=5', duration: 45, yoyo: true, repeat: 14 });
          this.onda(cuero.x, cuero.y, COLOR.crema);
        }
        return this.esperar(450);
      case 'sujetas':
        await this.animarUtil('fuelle', this.afinador.x, this.afinador.y - 150);
        for (const nube of this.nubes) {
          this.soplar({ x: this.afinador.x, y: this.afinador.y - 150 }, nube);
          nube.ensanchar(20, 300);
        }
        return this.esperar(480);
      case 'vuelan':
        return this.volar(antes, eventos);
      case 'tapada':
        return this.tapar(evento.lampara);
      case 'dentro':
        return this.meter(evento.nube);
      case 'muerden':
        return this.morder(evento.nube, evento.en);
      case 'templePerdido':
        sonido.efecto('fallo');
        this.temple.poner(estado.temple);
        return this.esperar(400);
      case 'plantada':
        return this.taparCuero(evento.en);
      case 'seLevanta':
        return this.levantarCarcoma(undefined, SUELO);
      case 'llevado':
        sonido.efecto('llamada');
        return this.llevarEnZancos(lugar(evento.a));
      case 'alumbra':
        return this.posar(evento.en);
      case 'cierraFarol':
        return this.despedirGuardiana();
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

  private async andar(columna: number, antes: EstadoEnjambre): Promise<void> {
    const lejos = Math.abs(columna - antes.sitio) > 1;
    await this.desplazar(lugar(columna), lejos ? 420 : 300, lejos);
  }

  /** La Guardiana baja aleteando y abre su farol: es la luz que más les tira. */
  private async posar(en: Punto): Promise<void> {
    const { x, y } = sitioDe(en);
    const quien = new Guardiana(this, x < 640 ? -120 : 1400, y - 120, 'afinada').setScale(0.42);
    this.invitados.add(quien);
    sonido.efecto('llamada');
    this.tweens.add({ targets: quien, x, y: y + 44, duration: 620, ease: 'Sine.out' });
    await this.esperar(630);
    const luz = resplandor(this, x, y, 170).setAlpha(0);
    this.tweens.add({ targets: luz, alpha: 0.95, duration: 220 });
    sonido.efecto('farol');
    quien.mostrar('inflarse');
    this.farolera = { quien, luz };
    this.anunciar();
    await this.esperar(420);
  }

  private async despedirGuardiana(): Promise<void> {
    if (!this.farolera) return;
    const { quien, luz } = this.farolera;
    this.farolera = null;
    quien.mostrar('afinada');
    this.tweens.add({ targets: luz, alpha: 0, duration: 200, onComplete: () => luz.destroy() });
    this.tweens.add({
      targets: quien,
      x: quien.x < 640 ? -140 : 1420,
      y: 60,
      duration: 620,
      ease: 'Sine.in',
      onComplete: () => {
        this.invitados.delete(quien);
        quien.destroy();
      },
    });
    await this.esperar(260);
  }

  /** Carcoma trepa hasta el cuero y se sienta delante. */
  private async taparCuero(columna: number): Promise<void> {
    const cuero = POLILLAS.cueros.find(([c]) => c === columna)!;
    const { x, y } = sitioDe(cuero);
    sonido.efecto('llamada');
    await this.sentarCarcoma(x, SUELO);
    const { plantada } = this;
    if (!plantada) return;
    this.children.bringToTop(plantada);
    this.tweens.add({ targets: plantada, y: y + 44, duration: 420, ease: 'Back.out' });
    await this.esperar(430);
    this.anunciar();
  }

  /** Un tirón de la cadena enciende o apaga. */
  private async tirar(i: number, encendida: boolean): Promise<void> {
    const anilla = this.anillas[i]!;
    this.tweens.killTweensOf(anilla);
    anilla.setScale(1 / DENSIDAD);
    this.afinador.mirarA(anilla.x);
    this.afinador.actuar();
    this.tweens.add({ targets: anilla, y: ANILLA_Y + 22, duration: 110, yoyo: true });
    await this.esperar(130);
    const lampara = this.lamparas[i]!;
    this.pintarLampara(lampara, i, encendida);
    sonido.efecto(encendida ? 'farol' : 'apagon');
    if (encendida) this.fogonazo(sitioDe(POLILLAS.lamparas[i]!), 150);
    this.penumbra.setAlpha(this.estado.encendidas.length ? 0 : 0.36);
    await this.esperar(230);
  }

  private fogonazo({ x, y }: { x: number; y: number }, radio: number): void {
    const luz = resplandor(this, x, y, radio);
    this.tweens.add({ targets: luz, alpha: 0, duration: 600, onComplete: () => luz.destroy() });
  }

  /** Vuelan todas a la vez, cada una hacia su luz. */
  private async volar(antes: EstadoEnjambre, eventos: readonly EventoEnjambre[]): Promise<void> {
    this.callar();
    sonido.efecto('aleteo');
    await Promise.all(
      this.nubes.map((nube, i) => {
        if (!antes.nubes[i]) return undefined;
        const mordisco = eventos.find((e) => e.tipo === 'muerden' && e.nube === i);
        const destino =
          mordisco?.tipo === 'muerden'
            ? mordisco.en
            : (this.estado.nubes[i] ?? POLILLAS.lamparas[POLILLAS.farol]!);
        const { x, y } = this.sitioNube(destino, i);
        nube.ensanchar(40, 200);
        return nube.volar(x, y, VUELO_MS);
      }),
    );
  }

  private async tapar(i: number): Promise<void> {
    const punto = POLILLAS.lamparas[i]!;
    await this.esperar(160);
    this.pintarLampara(this.lamparas[i]!, i, false);
    sonido.efecto('apagon');
    this.nubes.forEach((nube, n) => {
      const en = this.estado.nubes[n];
      if (en?.[0] !== punto[0] || en[1] !== punto[1]) return;
      nube.ensanchar(24, 160);
      this.time.delayedCall(420, () => nube.ensanchar(40, 300));
    });
    await this.esperar(260);
  }

  /** Entran por la trampilla y ya no salen. */
  private async meter(i: number): Promise<void> {
    const nube = this.nubes[i]!;
    const { x, y } = sitioDe(POLILLAS.lamparas[POLILLAS.farol]!);
    nube.ensanchar(22, 300);
    this.tweens.add({
      targets: nube,
      x: x + (i - 1) * 8,
      y: y + (i - 1) * 6,
      scale: 0.8,
      duration: 300,
    });
    sonido.efecto('acierto');
    this.onda(x, y);
    await this.esperar(420);
  }

  private async morder(i: number, en: Punto): Promise<void> {
    const cuero = this.cueros[POLILLAS.cueros.findIndex(([c, f]) => c === en[0] && f === en[1])]!;
    const { x, y } = cuero;
    sonido.efecto('tijera');
    this.tweens.add({
      targets: cuero,
      angle: { from: -9, to: 9 },
      duration: 70,
      yoyo: true,
      repeat: 4,
    });
    for (let n = 0; n < 5; n++) {
      const trozo = pieza(this, x + (n - 2) * 14, y, 'nube')
        .setTint(0xc97f52)
        .setScale(0.3 / DENSIDAD);
      this.tweens.add({
        targets: trozo,
        x: `+=${(n - 2) * 22}`,
        y: SUELO,
        angle: 300,
        alpha: 0,
        duration: 700,
        ease: 'Quad.in',
        onComplete: () => trozo.destroy(),
      });
    }
    this.afinador.recibirGolpe();
    sacudir(this, 200, 0.004);
    await this.esperar(420);
    cuero.setAngle(0);
    // Con la barriga llena vuelven a donde estaban al principio.
    const casa = this.sitioNube(POLILLAS.nubes[i]!, i);
    await this.nubes[i]!.volar(casa.x, casa.y, 480);
  }

  /** Con todas dentro, el farol vuelve a alumbrar la mina entera. */
  private async ganar(): Promise<void> {
    this.pasar.setVisible(false);
    this.acciones.ocultar();
    this.penumbra.setAlpha(0);
    const punto = sitioDe(POLILLAS.lamparas[POLILLAS.farol]!);
    await this.esperar(300);
    this.pintarLampara(this.lamparas[POLILLAS.farol]!, POLILLAS.farol, true);
    sonido.efecto('victoria');
    for (const luz of [resplandor(this, punto.x, punto.y, 420), resplandor(this, 640, 400, 620)]) {
      luz.setAlpha(0);
      this.tweens.add({ targets: luz, alpha: 0.7, duration: 1100 });
    }
    this.nubes.forEach((nube, i) => nube.ensanchar(60 + i * 26, 1200));
    for (let i = 0; i < 4; i++) {
      this.onda(punto.x, punto.y);
      sonido.efecto('aleteo');
      await this.esperar(430);
    }
    await this.esperar(600);
    await this.ganado();
  }
}
