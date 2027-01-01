import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { ZANCUDA } from '../datos/criaturas';
import { Boton } from '../graficos/Boton';
import { sacudir } from '../graficos/efectos';
import { Marcador } from '../graficos/Marcador';
import { DENSIDAD, pieza } from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import { ZancudaAlta } from '../graficos/ZancudaAlta';
import type { Recurso } from '../datos/objetos';
import { ayudas } from '../logica/partida';
import {
  ACCIONES_POR_TURNO,
  iniciarZancos,
  moverZancos,
  pisadas,
  planZancos,
  puedeMover,
  puedePlantarEnZancos,
  puedeTocarPata,
  puedeUsarEnZancos,
  type AccionZancos,
  type EstadoZancos,
  type EventoZancos,
} from '../logica/zancos';
import { Duelo } from './Duelo';

const SUELO = 594;
const CENTRO = 640;
const lugar = (tabla: number): number => 190 + tabla * 150;
/** Jugadas que señala la mano al empezar, para enseñar a tensar y a apartarse. */
const LECCION = 3;
/** Donde espera Carcoma a que la llamen. */
const RINCON = { x: 66, y: 700 };
const NOTAS = ['largo', 'mediano', 'corto', 'acierto'] as const;

/** Combate 2: entre los zancos de Zancuda. Las reglas están en logica/zancos. */
export class CombateZancuda extends Duelo {
  private estado!: EstadoZancos;
  private zancuda!: ZancudaAlta;
  private sombras: readonly Phaser.GameObjects.Image[] = [];
  private sombrasLejos: readonly Phaser.GameObjects.Image[] = [];
  private sombrasMas: readonly Phaser.GameObjects.Image[] = [];
  /** Con la oreja pegada al suelo se oye un paso más, solo este turno. */
  private escuchando = false;
  private luces: readonly Phaser.GameObjects.Image[] = [];
  private pasar!: Boton;
  private ayuda!: Phaser.GameObjects.Zone;
  private jugadas = 0;

  constructor() {
    super('zancuda', 'puente', 'fondo_zancos');
  }

  protected override montar(): void {
    this.jugadas = 0;
    this.escuchando = false;
    this.estado = iniciarZancos(ZANCUDA, ayudas(this.partida, this.equipo));
    pieza(this, 0, 0, 'fondo_zancos');
    this.luces = Array.from({ length: ZANCUDA.tablas }, (_, i) =>
      pieza(this, lugar(i), 579, 'tabla_luz').setAlpha(0).setBlendMode(Phaser.BlendModes.ADD),
    );
    const marca = (escala: number): readonly Phaser.GameObjects.Image[] =>
      ZANCUDA.danza.map(() =>
        pieza(this, 0, SUELO - 4, 'pisada')
          .setScale(escala / DENSIDAD)
          .setVisible(false),
      );
    this.sombrasMas = marca(0.4);
    this.sombrasLejos = marca(0.62);
    this.sombras = marca(1);
    this.tweens.add({
      targets: this.sombras,
      alpha: 0.6,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    this.zancuda = new ZancudaAlta(
      this,
      CENTRO,
      218,
      SUELO - 6,
      this.estado.patas.map(({ tabla }) => lugar(tabla!)),
    );
    if (this.partida.carcoma === 'acompana') {
      this.plantada = this.vestirCarcoma(RINCON.x, RINCON.y);
      this.plantada.scaleX *= -1;
    }
    this.afinador = this.ponerAfinador(lugar(this.estado.sitio), SUELO + 12);
    this.ponerTemple(this.estado.temple);
    this.acciones = new Marcador(this, 640, 690, 'accion', ACCIONES_POR_TURNO);

    for (let i = 0; i < ZANCUDA.tablas; i++) {
      zonaTactil(this, lugar(i), 590, 150, 116).on(Phaser.Input.Events.POINTER_UP, () =>
        this.tocarTabla(i),
      );
      zonaTactil(this, lugar(i), 440, 150, 184).on(Phaser.Input.Events.POINTER_UP, () =>
        this.tocarPie(i),
      );
    }
    this.ayuda = this.ponerAyuda(74, 90, {
      peligro: () =>
        moverZancos(this.estado, { tipo: 'esperar' }).eventos.some(({ tipo }) => tipo === 'pisado')
          ? [{ x: lugar(this.estado.sitio), y: SUELO - 30 }]
          : [],
      meta: () => {
        const toca = planZancos(this.estado)?.find((accion) => accion.tipo === 'tocarPata');
        return toca ? this.zancuda.sitioMariposa(toca.pata) : null;
      },
      jugada: () => this.senalarPlan(),
    });
    this.pasar = new Boton(this, 1196, 660, {
      icono: 'esperar',
      lado: 112,
      escala: 0.7,
      alPulsar: () => void this.jugar({ tipo: 'esperar' }),
    });
    this.ponerRecursos(this.recursos(), 180, 668, (recurso) => this.usar(recurso), { paso: 106 });
  }

  private recursos(): readonly Recurso[] {
    const { herramientas, companeros } = this.estado;
    return [...(this.sabe('oreja') ? (['oreja'] as const) : []), ...herramientas, ...companeros];
  }

  private usar(recurso: Recurso): void {
    if (recurso === 'oreja') void this.escuchar();
    else if (recurso === 'carcoma') void this.jugar({ tipo: 'plantar' });
    else if (recurso === 'diapason' || recurso === 'fuelle') {
      void this.jugar({ tipo: 'usar', herramienta: recurso });
    }
  }

  /** No gasta nada: solo hay que acordarse de hacerlo. */
  private async escuchar(): Promise<void> {
    this.mano.señalar(null);
    void this.afinador.hacer('escucha');
    sonido.efecto('escuchar');
    this.escuchando = true;
    this.anunciar();
    this.activarRecursos(this.recursos(), (r) => this.puede(r));
  }

  private puede(recurso: Recurso): boolean {
    const { estado } = this;
    if (recurso === 'oreja') return !this.escuchando;
    if (recurso === 'carcoma') return puedePlantarEnZancos(estado);
    return (recurso === 'diapason' || recurso === 'fuelle') && puedeUsarEnZancos(estado, recurso);
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.zancuda.actualizar(delta);
    this.ayuda.setPosition(this.afinador.x, this.afinador.y - 50);
  }

  protected override async empezar(): Promise<void> {
    await this.esperar(400);
    this.zancuda.mostrar('inflarse');
    sonido.efecto('despertar');
    sacudir(this, 300, 0.004);
    await this.esperar(700);
    this.zancuda.mostrar('oculto');
    this.esperarJugador();
  }

  private esperarJugador(): void {
    const { estado } = this;
    this.ocupado = false;
    this.acciones.poner(estado.acciones);
    this.anunciar();
    this.luces.forEach((luz, i) => luz.setAlpha(puedeMover(estado, i) ? 0.4 : 0));
    this.zancuda.senalar(estado.patas.flatMap((_, i) => (puedeTocarPata(estado, i) ? [i] : [])));
    this.pasar.activar(true);
    this.activarRecursos(this.recursos(), (r) => this.puede(r));
    this.zancuda.detener(estado.sujeta);
    if (this.jugadas < LECCION) this.senalarPlan();
  }

  /** Sombras donde va a pisar. Si escucha, las del paso siguiente; con el diapasón, otras más. */
  private anunciar(): void {
    const { estado } = this;
    const poner = (
      sombras: readonly Phaser.GameObjects.Image[],
      dentroDe: number,
      ver: boolean,
    ): void => {
      const tablas = pisadas(estado, dentroDe);
      sombras.forEach((sombra, i) => {
        const tabla = tablas[i] ?? null;
        const visible = ver && tabla !== null && !estado.patas[i]!.tensada;
        sombra.setVisible(visible);
        if (visible) sombra.setX(lugar(tabla!));
      });
    };
    poner(this.sombras, 1, true);
    poner(this.sombrasLejos, 2, estado.previstos > 0 || this.escuchando);
    poner(this.sombrasMas, 3, estado.previstos > 0 && this.sabe('oreja'));
    for (const sombra of this.sombrasLejos) sombra.setAlpha(0.7).setY(SUELO + 22);
    for (const sombra of this.sombrasMas) sombra.setAlpha(0.5).setY(SUELO + 38);
  }

  private tocarTabla(tabla: number): void {
    const { sitio } = this.estado;
    if (tabla === sitio) return;
    const a = sitio + Math.sign(tabla - sitio);
    if (puedeMover(this.estado, a)) void this.jugar({ tipo: 'mover', a });
    else this.tocarPie(a);
  }

  private tocarPie(tabla: number): void {
    const pata = this.estado.patas.findIndex(
      (p, i) => p.tabla === tabla && puedeTocarPata(this.estado, i),
    );
    if (pata >= 0) void this.jugar({ tipo: 'tocarPata', pata });
  }

  private senalarPlan(): void {
    const accion = planZancos(this.estado)?.[0];
    if (!accion) return;
    if (accion.tipo === 'mover') {
      // Por el suelo, de su tabla a la otra: que no parezca que hay que tocar la pata que está encima.
      const y = SUELO + 40;
      this.mano.llevar({ x: this.afinador.x, y }, { x: lugar(accion.a), y });
    } else if (accion.tipo === 'tocarPata') {
      this.mano.señalar(this.zancuda.sitioMariposa(accion.pata));
    } else this.mano.señalar(this.pasar);
  }

  private async jugar(accion: AccionZancos): Promise<void> {
    if (this.ocupado) return;
    const { estado, eventos } = moverZancos(this.estado, accion);
    if (estado === this.estado) return;
    this.ocupado = true;
    this.jugadas++;
    this.mano.señalar(null);
    this.pasar.activar(false);
    this.activarRecursos(this.recursos(), () => false);
    this.zancuda.senalar([]);
    for (const luz of this.luces) luz.setAlpha(0);
    this.acciones.poner(accion.tipo === 'esperar' ? 0 : this.estado.acciones - 1);
    this.estado = estado;
    this.afina(estado.patas.filter(({ tensada }) => tensada).length / estado.patas.length);
    if (accion.tipo === 'tocarPata') {
      const mariposa = this.zancuda.sitioMariposa(accion.pata);
      await this.tocarDeCerca(mariposa, { x: mariposa.x, y: SUELO }, 44);
    }
    for (const evento of eventos) await this.representar(evento);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(evento: EventoZancos): Promise<void> {
    const { estado } = this;
    switch (evento.tipo) {
      case 'movido':
        return this.andar(evento.a);
      case 'tensada': {
        const { x, y } = this.zancuda.sitioMariposa(evento.pata);
        this.zancuda.tensar(evento.pata, true);
        sonido.efecto('valvula');
        await this.esperar(260);
        sonido.efecto(NOTAS[estado.orden.length - 1] ?? 'acierto');
        this.onda(x, y);
        await this.esperar(280);
        return this.devuelta;
      }
      case 'aflojada':
        this.zancuda.tensar(evento.pata, false);
        sonido.efecto('fallo');
        await this.esperar(420);
        return this.devuelta;
      case 'previsto':
        await this.tocarDiapason();
        this.anunciar();
        return;
      case 'sujeta':
        await this.usarFuelle({ x: CENTRO, y: 180 });
        this.zancuda.mostrar('aflojarse');
        this.zancuda.detener(true);
        this.anunciar();
        await this.esperar(500);
        this.zancuda.mostrar('oculto');
        return;
      case 'paso':
        this.zancuda.pisar(
          estado.patas.map(({ tabla }) => (tabla === null ? null : lugar(tabla))),
          460,
        );
        this.escuchando = false;
        for (const sombra of [...this.sombrasLejos, ...this.sombrasMas]) sombra.setVisible(false);
        await this.esperar(455);
        sonido.efecto('golpeSeco');
        sacudir(this, 110, 0.004);
        for (const sombra of this.sombras) sombra.setVisible(false);
        return this.esperar(140);
      case 'pisado':
        this.zancuda.mostrar('embestir');
        this.afinador.recibirGolpe();
        this.tweens.add({
          targets: this.afinador,
          x: lugar(evento.a),
          duration: 260,
          ease: 'Quad.out',
        });
        this.tweens.add({
          targets: this.afinador,
          y: this.afinador.y - 70,
          duration: 130,
          yoyo: true,
          ease: 'Quad.out',
        });
        await this.esperar(320);
        this.zancuda.mostrar('oculto');
        return;
      case 'templePerdido':
        sonido.efecto('fallo');
        this.temple.poner(estado.temple);
        return this.esperar(420);
      case 'plantada':
        sonido.efecto('llamada');
        await this.sentarCarcoma(lugar(evento.en), SUELO + 8);
        this.anunciar();
        return;
      case 'seLevanta':
        return this.levantarCarcoma(RINCON.x, RINCON.y);
      case 'turnoTerminado':
        return this.esperar(60);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perdido();
    }
  }

  private async andar(tabla: number): Promise<void> {
    await this.desplazar(lugar(tabla), 300);
  }

  private async ganar(): Promise<void> {
    this.pasar.setVisible(false);
    this.acciones.ocultar();
    for (const sombra of [...this.sombras, ...this.sombrasLejos, ...this.sombrasMas])
      sombra.setVisible(false);
    this.zancuda.mostrar('chirriar');
    await this.esperar(350);
    this.zancuda.mostrar('afinada');
    sonido.efecto('victoria');
    for (let i = 0; i < 4; i++) {
      const { x, y } = this.zancuda.sitioMariposa(i);
      this.onda(x, y);
      await this.esperar(240);
    }
    // Baja el cuerpo hasta quedar cara a cara con él.
    this.zancuda.bajar(410, 1100);
    await this.esperar(1700);
    await this.ganado();
  }
}
