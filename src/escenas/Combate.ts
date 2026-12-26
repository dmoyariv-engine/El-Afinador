import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { CARCOMA, GUARDIANA, ZANCUDA, type DatosCriatura, type IdCriatura } from '../datos/criaturas';
import type { Pantalla } from '../datos/aventura';
import { RESPUESTA_CORRECTA, type Respuesta } from '../datos/gestos';
import type { Herramienta } from '../datos/herramientas';
import { Afinador } from '../graficos/Afinador';
import { Boton } from '../graficos/Boton';
import { montarCamara } from '../graficos/camara';
import { Criatura } from '../graficos/Criatura';
import { SITIO_RIVAL, SUELO } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { Mano } from '../graficos/Mano';
import { Marcador } from '../graficos/Marcador';
import { COLOR, DENSIDAD, encuadrar, pieza } from '../graficos/piezas';
import { Pistas, type Retratos } from '../graficos/Pistas';
import { montarPuente } from '../graficos/puente';
import { montarTaller } from '../graficos/taller';
import { Zancuda } from '../graficos/Zancuda';
import {
  ACCIONES_POR_TURNO,
  aplicarAccion,
  iniciarCombate,
  pistas,
  puedeEscuchar,
  puedeUsar,
  TEMPLE_INICIAL,
  type Accion,
  type EstadoCombate,
  type Evento,
} from '../logica/combate';
import { sugerencia } from '../logica/guia';
import { afinacion, ayudas, completar, type Partida } from '../logica/partida';
import { guardarPartida } from '../movil/guardado';
import { ESCENA, type Companero } from './Exploracion';

interface Rival {
  readonly datos: DatosCriatura;
  readonly pantalla: Pantalla;
  readonly retratos: Retratos;
  readonly decorar: (scene: Phaser.Scene, partida: Partida) => unknown;
  readonly crear: (scene: Phaser.Scene) => Companero;
}

const RIVALES: Record<IdCriatura, Rival> = {
  carcoma: {
    datos: CARCOMA,
    pantalla: 'taller',
    retratos: 'pista',
    decorar: montarTaller,
    crear: (scene) => new Criatura(scene, CENTRO.x, SUELO),
  },
  zancuda: {
    datos: ZANCUDA,
    pantalla: 'puente',
    retratos: 'zpista',
    decorar: montarPuente,
    crear: (scene) => new Zancuda(scene, CENTRO.x, SUELO),
  },
  guardiana: {
    datos: GUARDIANA,
    pantalla: 'camara',
    retratos: 'gpista',
    decorar: montarCamara,
    crear: (scene) => new Guardiana(scene, CENTRO.x, SUELO),
  },
};

const CENTRO = { x: SITIO_RIVAL, y: SUELO - 130 };

/** Muestra un combate. Las reglas están en logica/combate; aquí solo se representan sus eventos. */
export class Combate extends Phaser.Scene {
  private partida!: Partida;
  private estado!: EstadoCombate;
  private rival!: Rival;
  private criatura!: Companero;
  private carcoma: Criatura | null = null;
  private zancuda: Zancuda | null = null;
  private utiles!: ReadonlyMap<Herramienta, Boton>;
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

  init({ partida, criatura }: { readonly partida: Partida; readonly criatura: IdCriatura }): void {
    this.partida = partida;
    this.rival = RIVALES[criatura];
    this.carcoma = null;
    this.zancuda = null;
  }

  create(): void {
    const { datos, retratos, decorar, crear } = this.rival;
    const { herramientas, invierteEn } = datos;
    this.estado = iniciarCombate(datos.patron, {
      ...ayudas(this.partida),
      herramientas,
      invierteEn,
    });
    encuadrar(this);
    decorar(this, this.partida);
    this.criatura = crear(this);
    if (this.partida.zancuda === 'acompana') {
      this.zancuda = new Zancuda(this, 214, SUELO - 10, 'afinada').setScale(-0.46, 0.46);
    }
    if (this.partida.carcoma === 'acompana') {
      this.carcoma = new Criatura(this, 180, SUELO - 6, 'afinada').setScale(-0.42, 0.42);
    }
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
    this.utiles = new Map(
      datos.herramientas.map((herramienta, i) => [
        herramienta,
        new Boton(this, 66, 318 + i * 124, {
          icono: herramienta,
          lado: 116,
          escala: 0.8,
          alPulsar: () => void this.jugar({ tipo: 'usar', herramienta }),
        }),
      ]),
    );
    this.pistas = new Pistas(this, 400, 618, retratos, pistas(this.estado));
    this.mano = new Mano(this);
    this.esperarJugador();
    // Cuanto más afinado está el barrio, menos rota suena la música de fondo.
    sonido.musica(afinacion(this.partida));
    this.cameras.main.fadeIn(250, 20, 16, 13);
  }

  override update(_tiempo: number, delta: number): void {
    this.criatura.actualizar(delta);
    this.carcoma?.actualizar(delta);
    this.zancuda?.actualizar(delta);
  }

  private esperarJugador(): void {
    this.marcadores.acciones.poner(this.estado.acciones);
    this.marcadores.escuchas.poner(this.estado.escuchas);
    for (const boton of this.respuestas.values()) boton.activar(true);
    this.escuchar.activar(puedeEscuchar(this.estado));
    for (const [util, boton] of this.utiles) boton.activar(puedeUsar(this.estado, util));
    this.pistas.situar(this.estado.posicion);
    this.guiar();
  }

  /** La guía solo acompaña en el primer combate. */
  private guiar(): void {
    const accion = this.rival.datos === CARCOMA ? sugerencia(this.estado) : null;
    if (!accion) this.mano.señalar(null);
    else if (accion.tipo === 'escuchar') this.mano.señalar(this.escuchar);
    else this.mano.señalar(this.respuestas.get(accion.respuesta) ?? null);
  }

  private async jugar(accion: Accion): Promise<void> {
    for (const boton of this.botones) boton.activar(false);
    this.mano.señalar(null);
    const turnoEntero = accion.tipo === 'usar' && accion.herramienta === 'fuelle';
    this.marcadores.acciones.poner(turnoEntero ? 0 : this.estado.acciones - 1);
    if (accion.tipo === 'escuchar') sonido.efecto('escuchar');
    else if (accion.tipo === 'usar') await this.animarUtil(accion.herramienta);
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
      case 'siguienteRevelado':
        // Su medallón ya se ha destapado junto al del gesto actual.
        sonido.efecto('escuchar');
        return this.esperar(450);
      case 'gestoAplazado':
        this.tweens.add({
          targets: this.criatura,
          x: CENTRO.x + 70,
          duration: 260,
          yoyo: true,
          ease: 'Quad.out',
        });
        return this.esperar(560);
      case 'acierto':
        if (evento.gesto === 'embestir') await this.soltarSaco();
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
      case 'golpeParado':
        return this.pararGolpe();
      case 'patronInvertido':
        return this.darLaVuelta();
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
    for (const boton of this.botones) boton.setVisible(false);
    this.marcadores.escuchas.ocultar();
    this.marcadores.acciones.ocultar();
    this.alambre.setVisible(false);
    this.pistas.ocultar();
    this.partida = completar(this.partida, this.rival.datos.id);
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
    this.scene.start(ESCENA[this.rival.pantalla], { partida: this.partida, por: 'dentro' });
  }

  private get botones(): readonly Boton[] {
    return [...this.respuestas.values(), ...this.utiles.values(), this.escuchar];
  }

  private async animarUtil(herramienta: Herramienta): Promise<void> {
    const util = pieza(this, 370, SUELO - 90, herramienta).setScale(0);
    this.tweens.add({ targets: util, scale: 1.5 / DENSIDAD, duration: 240, ease: 'Back.out' });
    await this.esperar(260);
    sonido.efecto(herramienta === 'diapason' ? 'diapason' : 'soplido');
    if (herramienta === 'diapason') {
      this.tweens.add({ targets: util, x: 374, duration: 30, yoyo: true, repeat: 12 });
    } else {
      this.tweens.add({ targets: util, scaleY: 0.7 / DENSIDAD, duration: 150, yoyo: true });
      for (let i = 0; i < 4; i++) {
        const aire = pieza(this, 460, SUELO - 90, 'vapor');
        this.tweens.add({
          targets: aire,
          x: CENTRO.x - 40,
          y: SUELO - 130 + i * 14,
          scale: 2 / DENSIDAD,
          alpha: 0,
          delay: i * 60,
          duration: 480,
          onComplete: () => aire.destroy(),
        });
      }
    }
    await this.esperar(420);
    this.tweens.add({ targets: util, alpha: 0, duration: 250, onComplete: () => util.destroy() });
  }

  /** Zancuda se cruza de un salto y se lleva el golpe. */
  private async pararGolpe(): Promise<void> {
    const { zancuda } = this;
    if (!zancuda) return;
    const { x } = zancuda;
    this.tweens.add({ targets: zancuda, x: 440, duration: 180, ease: 'Quad.out' });
    await this.esperar(190);
    zancuda.mostrar('inflarse');
    sonido.efecto('golpeSeco');
    this.onda(COLOR.crema);
    await this.esperar(520);
    zancuda.mostrar('afinada');
    this.tweens.add({ targets: zancuda, x, duration: 420, ease: 'Sine.inOut' });
    await this.esperar(440);
  }

  /** Señal clara de que el patrón sigue al revés: gira la rueda de la pared y las flechas. */
  private async darLaVuelta(): Promise<void> {
    const rueda = pieza(this, CENTRO.x, 210, 'rueda1').setScale(0).setDepth(1);
    this.tweens.chain({
      targets: rueda,
      tweens: [
        { scale: 3.4 / DENSIDAD, duration: 280, ease: 'Back.out' },
        { angle: -540, duration: 900, ease: 'Cubic.inOut' },
        { scale: 0, duration: 220, onComplete: () => rueda.destroy() },
      ],
    });
    sonido.efecto('vuelta');
    this.cameras.main.shake(300, 0.004);
    this.pistas.invertir();
    await this.esperar(1450);
  }

  /** Usar el escenario: un contrapeso cae delante de quien embiste. */
  private async soltarSaco(): Promise<void> {
    const saco = pieza(this, CENTRO.x - 150, -120, 'saco');
    this.tweens.add({ targets: saco, y: SUELO - 90, duration: 300, ease: 'Quad.in' });
    await this.esperar(300);
    sonido.efecto('golpeSeco');
    this.cameras.main.shake(160, 0.006);
    this.tweens.add({
      targets: saco,
      y: -120,
      delay: 500,
      duration: 700,
      ease: 'Quad.in',
      onComplete: () => saco.destroy(),
    });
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
