import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { PATRON_CARCOMA } from '../datos/criaturas';
import { RESPUESTA_CORRECTA, type Respuesta } from '../datos/gestos';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { sacudir } from '../graficos/efectos';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { Marcador } from '../graficos/Marcador';
import { COLOR, pieza } from '../graficos/piezas';
import { Pistas } from '../graficos/Pistas';
import { montarTaller } from '../graficos/taller';
import {
  ACCIONES_POR_TURNO,
  aplicarAccion,
  iniciarCombate,
  pistas,
  posicion,
  puedeEscuchar,
  type Accion,
  type EstadoCombate,
  type Evento,
} from '../logica/combate';
import { sugerencia } from '../logica/guia';
import { Duelo } from './Duelo';

const CENTRO = { x: SITIO_RIVAL, y: SUELO - 130 };

/** Combate 1, de memoria: aprender el patrón de Carcoma y responder. Las reglas están en logica/combate. */
export class CombateCarcoma extends Duelo {
  private estado!: EstadoCombate;
  private carcoma!: Criatura;
  private cadena!: Marcador;
  private escuchas!: Marcador;
  private pistas!: Pistas;
  private respuestas!: ReadonlyMap<Respuesta, Boton>;
  private escuchar!: Boton;
  private alambre!: Phaser.GameObjects.Image;

  constructor() {
    super('carcoma', 'taller', 'fondo_taller');
  }

  protected override montar(): void {
    this.estado = iniciarCombate(PATRON_CARCOMA);
    montarTaller(this, this.partida);
    this.carcoma = new Criatura(this, CENTRO.x, SUELO);
    this.afinador = new Afinador(this, 330, SUELO).llevarDiapason();

    const { patron, escuchas, temple } = this.estado;
    this.ponerTemple(temple);
    pieza(this, CENTRO.x, 34, 'barra');
    this.alambre = pieza(this, 112, 550, 'alambre');
    this.cadena = new Marcador(this, CENTRO.x, 40, 'cadena', patron.length);
    this.cadena.poner(0);
    this.acciones = new Marcador(this, 330, 318, 'accion', ACCIONES_POR_TURNO);
    this.escuchas = new Marcador(this, 112, 554, 'escucha', escuchas);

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
    this.pistas = new Pistas(this, 400, 618, pistas(this.estado));
  }

  protected override empezar(): void {
    this.esperarJugador();
  }

  override update(_tiempo: number, delta: number): void {
    this.carcoma.actualizar(delta);
  }

  private esperarJugador(): void {
    this.ocupado = false;
    this.acciones.poner(this.estado.acciones);
    this.escuchas.poner(this.estado.escuchas);
    for (const boton of this.respuestas.values()) boton.activar(true);
    this.escuchar.activar(puedeEscuchar(this.estado));
    this.pistas.situar(posicion(this.estado));
    this.guiar();
  }

  private guiar(): void {
    const accion = sugerencia(this.estado);
    if (!accion) this.mano.señalar(null);
    else if (accion.tipo === 'escuchar') this.mano.señalar(this.escuchar);
    else this.mano.señalar(this.respuestas.get(accion.respuesta) ?? null);
  }

  private async jugar(accion: Accion): Promise<void> {
    this.ocupado = true;
    for (const boton of this.botones) boton.activar(false);
    this.mano.señalar(null);
    this.acciones.poner(this.estado.acciones - 1);
    if (accion.tipo === 'escuchar') {
      sonido.efecto('escuchar');
      void this.afinador.hacer('escucha');
    } else {
      this.afinador.atender(CENTRO);
      if (accion.respuesta === 'golpear') await this.afinador.golpear();
      else await this.afinador.actuar();
    }

    const { estado, eventos } = aplicarAccion(this.estado, accion);
    this.estado = estado;
    this.escuchas.poner(estado.escuchas);
    this.afina(estado.cadena / estado.patron.length);
    for (const evento of eventos) await this.representar(evento);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(evento: Evento): Promise<void> {
    switch (evento.tipo) {
      case 'gestoRevelado':
        this.carcoma.mostrar(evento.gesto);
        sonido.gesto(evento.gesto);
        this.pistas.descubrir(pistas(this.estado));
        return this.esperar(650);
      case 'acierto':
        sonido.efecto(evento.sumaCadena ? 'acierto' : 'aciertoEscuchado');
        this.onda(CENTRO.x, CENTRO.y, evento.sumaCadena ? COLOR.luz : COLOR.crema);
        this.cadena.poner(this.estado.cadena);
        return this.esperar(550);
      case 'fallo':
        sonido.efecto('fallo');
        sacudir(this, 180, 0.006);
        return this.esperar(200);
      case 'cadenaRota':
        this.cadena.poner(0);
        return;
      case 'templePerdido':
        this.afinador.recibirGolpe();
        this.temple.poner(this.estado.temple);
        return this.esperar(450);
      case 'turnoTerminado':
        this.carcoma.mostrar('oculto');
        return this.esperar(300);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perdido();
    }
  }

  private async ganar(): Promise<void> {
    this.carcoma.mostrar('afinada');
    sonido.efecto('victoria');
    for (let i = 0; i < 3; i++) {
      this.onda(CENTRO.x, CENTRO.y);
      await this.esperar(300);
    }
    for (const boton of this.botones) boton.setVisible(false);
    this.escuchas.ocultar();
    this.acciones.ocultar();
    this.alambre.setVisible(false);
    this.pistas.ocultar();
    await this.esperar(900);
    await this.ganado();
  }

  private get botones(): readonly Boton[] {
    return [...this.respuestas.values(), this.escuchar];
  }
}
