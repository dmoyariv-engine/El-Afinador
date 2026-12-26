import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { CARCOMA } from '../datos/criaturas';
import { RESPUESTA_CORRECTA, type Respuesta } from '../datos/gestos';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { SUELO } from '../graficos/escenario';
import { Mano } from '../graficos/Mano';
import { Marcador } from '../graficos/Marcador';
import { COLOR, encuadrar, pieza } from '../graficos/piezas';
import { Pistas } from '../graficos/Pistas';
import { montarTaller, SITIO_CARCOMA } from '../graficos/taller';
import {
  ACCIONES_POR_TURNO,
  aplicarAccion,
  iniciarCombate,
  pistas,
  posicionActual,
  puedeEscuchar,
  TEMPLE_INICIAL,
  type Accion,
  type EstadoCombate,
  type Evento,
} from '../logica/combate';
import { sugerencia } from '../logica/guia';
import { completar, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';

const CENTRO = { x: SITIO_CARCOMA, y: SUELO - 130 };

/** Muestra un combate. Las reglas están en logica/combate; aquí solo se representan sus eventos. */
export class Combate extends Phaser.Scene {
  private partida!: Partida;
  private estado!: EstadoCombate;
  private criatura!: Criatura;
  private afinador!: Afinador;
  private marcadores!: Record<'temple' | 'cadena' | 'acciones' | 'escuchas', Marcador>;
  private pistas!: Pistas;
  private mano!: Mano;
  private respuestas!: ReadonlyMap<Respuesta, Boton>;
  private escuchar!: Boton;
  private alambre!: Phaser.GameObjects.Image;

  constructor() {
    super('Combate');
  }

  init({ partida }: { readonly partida: Partida }): void {
    this.partida = partida;
  }

  create(): void {
    this.estado = iniciarCombate(CARCOMA.patron);
    encuadrar(this);
    montarTaller(this, this.partida);
    this.criatura = new Criatura(this, CENTRO.x, SUELO);
    this.afinador = new Afinador(this, 330, SUELO).llevarDiapason();

    const { patron, escuchas } = this.estado;
    pieza(this, 144, 41, 'liston');
    pieza(this, CENTRO.x, 34, 'barra');
    this.alambre = pieza(this, 112, 550, 'alambre');
    this.marcadores = {
      temple: new Marcador(this, 144, 48, 'temple', TEMPLE_INICIAL),
      cadena: new Marcador(this, CENTRO.x, 40, 'cadena', patron.length),
      acciones: new Marcador(this, 330, 318, 'accion', ACCIONES_POR_TURNO),
      escuchas: new Marcador(this, 112, 554, 'escucha', escuchas),
    };
    this.marcadores.temple.poner(this.estado.temple);
    this.marcadores.cadena.poner(this.estado.cadena);

    this.escuchar = new Boton(this, 112, 636, {
      icono: 'escuchar',
      alPulsar: () => void this.jugar({ tipo: 'escuchar' }),
    });
    // Cada respuesta lleva el color del gesto que afina: así se aprende sin texto.
    this.respuestas = new Map(
      Object.values(RESPUESTA_CORRECTA).map((respuesta, i) => [
        respuesta,
        new Boton(this, 700 + i * 156, 636, {
          icono: respuesta,
          alPulsar: () => void this.jugar({ tipo: 'responder', respuesta }),
        }),
      ]),
    );
    this.pistas = new Pistas(this, 400, 618, patron.length);
    this.mano = new Mano(this);
    this.esperarJugador();
    this.cameras.main.fadeIn(250, 20, 16, 13);
  }

  override update(_tiempo: number, delta: number): void {
    this.criatura.actualizar(delta);
  }

  private esperarJugador(): void {
    this.marcadores.acciones.poner(this.estado.acciones);
    this.marcadores.escuchas.poner(this.estado.escuchas);
    for (const boton of this.respuestas.values()) boton.activar(true);
    this.escuchar.activar(puedeEscuchar(this.estado));
    this.pistas.situar(posicionActual(this.estado));
    this.guiar();
  }

  /** Este es el primer combate: la guía acompaña hasta ganarlo. */
  private guiar(): void {
    const accion = sugerencia(this.estado);
    if (!accion) this.mano.señalar(null);
    else if (accion.tipo === 'escuchar') this.mano.señalar(this.escuchar);
    else this.mano.señalar(this.respuestas.get(accion.respuesta) ?? null);
  }

  private async jugar(accion: Accion): Promise<void> {
    for (const boton of [...this.respuestas.values(), this.escuchar]) boton.activar(false);
    this.mano.señalar(null);
    this.marcadores.acciones.poner(this.estado.acciones - 1);
    if (accion.tipo === 'escuchar') sonido.efecto('escuchar');
    else this.afinador.actuar();

    const { estado, eventos } = aplicarAccion(this.estado, accion);
    this.estado = estado;
    this.marcadores.escuchas.poner(estado.escuchas);
    for (const evento of eventos) await this.representar(evento);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(evento: Evento): Promise<void> {
    switch (evento.tipo) {
      case 'gestoRevelado':
        this.criatura.mostrar(evento.gesto);
        sonido.gesto(evento.gesto);
        this.pistas.descubrir(pistas(this.estado));
        return this.esperar(650);
      case 'acierto':
        sonido.efecto(evento.sumaCadena ? 'acierto' : 'aciertoEscuchado');
        this.onda(evento.sumaCadena ? COLOR.luz : COLOR.crema);
        this.marcadores.cadena.poner(this.estado.cadena);
        return this.esperar(550);
      case 'fallo':
        sonido.efecto('fallo');
        this.cameras.main.shake(180, 0.006);
        return this.esperar(200);
      case 'cadenaRota':
        this.marcadores.cadena.poner(0);
        return;
      case 'templePerdido':
        this.afinador.recibirGolpe();
        this.marcadores.temple.poner(this.estado.temple);
        return this.esperar(450);
      case 'turnoTerminado':
        this.criatura.mostrar('oculto');
        return this.esperar(300);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perder();
    }
  }

  private async ganar(): Promise<void> {
    this.criatura.mostrar('afinada');
    sonido.efecto('victoria');
    for (let i = 0; i < 3; i++) {
      this.onda(COLOR.luz);
      await this.esperar(300);
    }
    for (const boton of [...this.respuestas.values(), this.escuchar]) boton.setVisible(false);
    this.marcadores.escuchas.ocultar();
    this.marcadores.acciones.ocultar();
    this.alambre.setVisible(false);
    this.pistas.ocultar();
    this.partida = completar(this.partida, 'carcoma');
    guardarPartida(this.partida);
    await this.esperar(900);
    await this.volver();
  }

  private async perder(): Promise<void> {
    this.afinador.caer();
    sonido.efecto('derrota');
    await this.esperar(700);
    await this.volver();
  }

  private async volver(): Promise<void> {
    this.cameras.main.fadeOut(600, 20, 16, 13);
    await this.esperar(650);
    this.scene.start('Taller', { partida: this.partida, por: 'dentro' });
  }

  /** Onda sonora que sale de la criatura. */
  private onda(color: number): void {
    const circulo = this.add.circle(CENTRO.x, CENTRO.y, 90).setStrokeStyle(10, color);
    this.tweens.add({
      targets: circulo,
      scale: 3.2,
      alpha: 0,
      duration: 650,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  private esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }
}
