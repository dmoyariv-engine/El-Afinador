import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { DECISIONES, type Decision, type Dibujo, type Pantalla } from '../datos/aventura';
import { AYUDA_DE, BARRIO, NOMBRE, ROTULO, SABER } from '../datos/textos';
import { COMPANEROS, esCompanero, type IdCompanero } from '../datos/companeros';
import type { IdCriatura } from '../datos/criaturas';
import { esHabilidad, type Habilidad } from '../datos/habilidades';
import type { Recurso, Util } from '../datos/objetos';
import { elegirAdeman, GESTO_DE, type Ademan } from '../graficos/ademanes';
import { Afinador } from '../graficos/Afinador';
import { Ambiente } from '../graficos/Ambiente';
import { Boton } from '../graficos/Boton';
import { Criatura } from '../graficos/Criatura';
import { formarEquipo } from '../graficos/Equipo';
import { Mano } from '../graficos/Mano';
import { abrirMapa } from '../graficos/Mapa';
import { Pensamiento } from '../graficos/Pensamiento';
import { Polillas } from '../graficos/Polillas';
import {
  ALTO,
  ANCHO,
  borde,
  cambiarPieza,
  cargarFondos,
  cargarGrupos,
  COLOR,
  DENSIDAD,
  encuadrar,
  pieza,
  resplandor,
  traerGrupo,
  type NombreFondo,
} from '../graficos/piezas';
import { Guardiana } from '../graficos/Guardiana';
import { Rotulos } from '../graficos/Rotulos';
import { Trompeton } from '../graficos/Trompeton';
import { Zancuda } from '../graficos/Zancuda';
import { zonaTactil } from '../graficos/zona';
import { metas } from '../logica/historia';
import {
  candidatos,
  afinacion,
  aprender,
  barrio,
  completar,
  hecho,
  herramientas,
  irA,
  objetos,
  pista,
  porAprender,
  toca,
  tocaDecidir,
  viajan,
  type Partida,
  type Pista,
} from '../logica/partida';
import { anotarEnLaCaja, guardarPartida, vistoEnLaCaja } from '../movil/guardado';
import { verCine, type Historia } from './Cine';
import { DUELO, type DatosDuelo } from './Duelo';
import { abrirLibreta } from './Libreta';
import { ESCENA, grupoDe } from './nombres';
import { ponerPausa } from './Pausa';

/** Línea por la que camina el afinador, por delante de los objetos. */
export const CAMINO = 606;
const ESCALA = 1.3;
const VELOCIDAD = 0.4;
/** Para dar cuatro pasos no corre. En píxeles y píxeles por milisegundo. */
const PASEO = { distancia: 90, velocidad: 0.3, carrera: 420 };
/** Lo que tarda en echar a andar, y en pararse. */
const ARRANQUE = 130;
/** Lo que se le ve subir o bajar por una escala antes de cambiar de pantalla, y lo que tarda en alcanzarla. */
const TREPA = { tramo: 150, ms: 950, salto: 285 };
const FUNDIDO = 450;
const COLA = 170;
/** Hueco entre un compañero y el siguiente. */
const FILA = 130;
const TAMANO_COMPANERO = 0.5;
/** Parado tanto rato, piensa en blanco: recuerda que se le puede pedir una pista. */
const ESPERA_AYUDA = 26000;
/** Rato de exploración libre antes de que la mano señale nada, y cuánto hay que llevar sin tocar. */
const ESPERA_MANO = 22000;
const SOSIEGO = 5000;
/** Parado, primero mira lo que tiene cerca y luego se entretiene con lo suyo. */
const CURIOSEA_TRAS = 1300;
const SE_ENTRETIENE_TRAS = 5000;
const ENTRE_ADEMANES = { min: 3000, max: 6000 };
const PASO_UTIL = 134;
/** Los botones de la caja, sobre la cabeza del afinador y sin tapar el mapa. */
const CAJA_ABIERTA = { alto: 250, minimo: 74, fila: 132 };
/** Botones que caben en una fila. */
const CABEN = 9;
/** Cada cuánto avisa un compañero de que puede echar una mano, y desde cuánta distancia. */
const AVISO = { cada: 3600, radio: 340 };
/** Cuánto tarda en brillar lo que se puede tocar, y cada cuánto lo hace. */
const RELUCE = { tras: 4200, cada: 2600 };
/** Con tantas pistas pedidas en el mismo sitio, la mano ya señala qué tocar, o por dónde se va. */
const PISTAS_ANTES_DE_LA_MANO = { aqui: 3, lejos: 2 };
/** Cada cuánto se remueve la caja si guarda algo que aún no se ha visto. */
const CAJA_LLAMA = 2700;
/** Lo que tarda en volver a contestar a un toque que llega mientras está ocurriendo algo. */
const ENTRE_TOQUES_EN_VANO = 260;
const SUAVIDAD_CAMARA = 260;
/** Al cambiar lo que se busca, deja ver primero lo que acaba de pasar. */
const ANTES_DE_LA_META = 2600;
/** Barrios cuyo nombre ya ha salido: una vez cada vez que se juega. */
const BARRIOS_VISTOS = new Set<number>();

const enLaCaja = (partida: Partida): readonly Util[] => [
  ...herramientas(partida),
  ...objetos(partida),
];
/** Cómo se llama y para qué vale lo que se elige en la caja. */
const comoSeLlama = (cual: Recurso): string =>
  esCompanero(cual) ? AYUDA_DE[cual] : esHabilidad(cual) ? SABER[cual] : NOMBRE[cual];

export type Puerta = 'izquierda' | 'derecha' | 'dentro';

/** Por dónde se sube o se baja a otra pantalla. */
export type Via =
  /** Una escala: dónde está, dónde se apoya, la altura de un travesaño y lo que hay de uno a otro. */
  | {
      readonly escala: number;
      readonly pie: number;
      readonly travesano: number;
      readonly paso?: number;
    }
  /** Un hueco del suelo: dónde está, a qué altura se mete en él y dónde acaba por el lado de acá. */
  | { readonly hueco: number; readonly pie: number; readonly borde: number }
  /** Algo que lo sube, con él encima. */
  | { readonly sube: readonly Phaser.GameObjects.Components.Transform[] };

export type Companero = Criatura | Zancuda | Guardiana | Trompeton;

type Accion = () => Promise<void> | void;

interface Objeto {
  readonly x: number;
  readonly y: number;
  readonly ancho: number;
  readonly alto: number;
  /** Dónde se coloca el afinador para usarlo; null si no hace falta que se mueva. */
  readonly desde: number | null | (() => number | null);
  readonly alUsar: Accion;
  /**
   * Lo que ocurre al tocarlo con algo elegido en la caja. Con lo que no esté aquí no hay nada que hacer:
   * lo prueba, dice que no y lo guarda.
   */
  readonly con?: { readonly [R in Recurso]?: Accion };
  /** Es una salida, o por ahí solo se anda: da igual lo que se tenga elegido. */
  readonly pasa?: boolean;
  /** Pantalla a la que lleva: la mano la señala si por ahí se va a lo que falta. */
  readonly a?: Pantalla;
}

/** Algo de la pantalla en lo que puede ayudar un compañero o una habilidad. */
interface Interes {
  readonly quien: IdCompanero | Habilidad;
  readonly x: number;
  readonly cuando: () => boolean;
}

interface Lugar {
  readonly x: number;
  readonly y: number;
}

/** Quien enseña una habilidad: desde dónde y con qué gesto. */
export interface Maestro {
  readonly x: number;
  readonly y: number;
  readonly gesto: () => void;
}

export interface Llegada {
  readonly partida: Partida;
  /** Puerta por la que entra el afinador. */
  readonly por?: Puerta;
  /** Sitio en el que estaba, si vuelve de una cinemática. */
  readonly x?: number;
  /** Ha venido por una escala. */
  readonly trepando?: boolean;
}

/** Lo que lleva recorrido si tarda esa parte del tiempo en arrancar, y otra tanta en pararse. */
function alPaso(t: number, arranque: number): number {
  const largo = 1 - arranque;
  if (t < arranque) return (t * t) / (2 * arranque * largo);
  if (t > largo) return 1 - ((1 - t) * (1 - t)) / (2 * arranque * largo);
  return (t - arranque / 2) / largo;
}

/** Lo común a las pantallas de la aventura: caminar, tocar objetos y pedir pistas. */
export abstract class Exploracion extends Phaser.Scene {
  protected partida!: Partida;
  protected afinador!: Afinador;
  protected mano!: Mano;
  /** Si es falso, los compañeros no suben ni bajan con el afinador. */
  protected companerosAlPaso = true;
  protected companeros: Companero[] = [];
  /** Las polillas no andan detrás: revolotean encima. */
  protected enjambre: Polillas | null = null;
  /** Si es verdadero, los compañeros esperan fuera: por aquí no caben. */
  protected aSolas = false;
  /** Tamaño del afinador. En los sitios enormes se le ve de lejos. */
  protected escala = ESCALA;
  /** Lo que se elige en la caja: un objeto, algo que sabe hacer o un compañero que espera una orden. */
  protected enMano: Recurso | null = null;
  /** Dónde aparece quien no entra por los lados. */
  protected entrada = 480;
  /** Hasta dónde se puede caminar. */
  protected limites: readonly [number, number] = [130, 1190];
  /** Punto que enfoca la cámara; null si sigue al afinador. */
  protected foco: number | null = null;
  protected por: Puerta = 'izquierda';
  /** Sitio en el que estaba antes de una cinemática. */
  protected vuelveA: number | null = null;
  private trepando = false;
  private pensamiento!: Pensamiento;
  private zonaAfinador!: Phaser.GameObjects.Zone;
  private zonaCaja!: Phaser.GameObjects.Zone;
  /** Altura a la que empieza la zona de tocarlo a él. */
  private cintura = 0;
  private utiles: Boton[] = [];
  /** Lo que se puede tocar en esta pantalla, salvo las salidas. */
  private mecanismos: Phaser.GameObjects.Zone[] = [];
  /** Por dónde se va a cada pantalla de al lado. */
  private readonly salidas = new Map<Pantalla, Phaser.GameObjects.Zone>();
  /** Lo que ya se ha visto dentro de la caja. */
  private vistos: readonly Recurso[] = [];
  private hastaCaja = 0;
  private ultimoEnVano = 0;
  /** Brillos dados desde que está quieto. */
  private reluce = 0;
  private turnoDeBrillo = 0;
  /** Compañeros que están cumpliendo una orden: no siguen al afinador. */
  private readonly mandados = new Set<Companero>();
  private readonly zonasCompanero = new Map<IdCompanero, Phaser.GameObjects.Zone>();
  /** Lo que se levantan del suelo al dar saltitos. */
  private readonly brincos = new Map<Companero, number>();
  private intereses: Interes[] = [];
  private atajos: { readonly boton: Boton; readonly cuando: () => boolean }[] = [];
  private hastaAviso = 0;
  /** Lo que las polillas van a mirar cuando algo les interesa. */
  private antojo: number | null = null;
  /** Dibujo de la habilidad o el compañero elegidos, sobre quien va a obedecer. */
  private distintivo!: Phaser.GameObjects.Image;
  protected rotulos!: Rotulos;
  /** Lo último que se ha dicho que se busca. */
  private metaDicha = '';
  /** Donde no tape nada de la pantalla. */
  protected readonly sitioMapa: Phaser.Types.Math.Vector2Like = { x: 1002, y: 58 };
  private ocupado = false;
  private paseo = 0;
  private pistasPedidas = 0;
  /** Tiempo parado y sin tocar nada. */
  private quieto = 0;
  private hastaAyuda = 0;
  private proximoAdeman = 0;
  private ultimoAdeman: Ademan | null = null;
  private ambiente!: Ambiente;
  /** Lo que señalará la mano si pasa el rato y no se avanza. */
  private sugerencia: { readonly x: number; readonly y: number } | null = null;
  private explorado = 0;

  constructor(
    clave: string,
    private readonly fondos: readonly NombreFondo[],
    /** Las pantallas más anchas que el móvil se recorren con la cámara. */
    protected readonly ancho = ANCHO,
  ) {
    super(clave);
  }

  init({ partida, por, x, trepando }: Llegada): void {
    this.partida = partida;
    this.por = por ?? 'izquierda';
    this.vuelveA = x ?? null;
    this.trepando = trepando ?? false;
    this.companeros = [];
    this.companerosAlPaso = true;
    this.enjambre = null;
    this.aSolas = false;
    this.escala = ESCALA;
    this.enMano = null;
    this.entrada = 480;
    this.utiles = [];
    this.mecanismos = [];
    this.salidas.clear();
    this.hastaCaja = CAJA_LLAMA;
    this.reluce = 0;
    this.mandados.clear();
    this.zonasCompanero.clear();
    this.brincos.clear();
    this.intereses = [];
    this.atajos = [];
    this.hastaAviso = AVISO.cada;
    this.antojo = null;
    this.limites = [130, this.ancho - 90];
    this.foco = null;
    this.ocupado = false;
    this.metaDicha = '';
    this.pistasPedidas = 0;
    this.quieto = 0;
    this.hastaAyuda = ESPERA_AYUDA;
    this.proximoAdeman = SE_ENTRETIENE_TRAS;
    this.ultimoAdeman = null;
    this.sugerencia = null;
    this.explorado = 0;
  }

  preload(): void {
    // Las viñetas de una decisión tienen que estar listas en cuanto toque decidir.
    const decide = (Object.keys(DECISIONES) as Decision[]).some((d) =>
      tocaDecidir(this.partida, d),
    );
    cargarGrupos(this, [grupoDe(this.partida), ...(decide ? (['decisiones'] as const) : [])]);
    cargarFondos(this, this.fondos);
  }

  create(): void {
    encuadrar(this);
    this.add
      .zone(this.ancho / 2, ALTO / 2, this.ancho, ALTO)
      .setInteractive()
      .on(Phaser.Input.Events.POINTER_UP, (dedo: Phaser.Input.Pointer) => {
        if (!this.atender()) return;
        this.marcarToque(dedo.worldX, dedo.worldY);
        void this.caminar(dedo.worldX);
      });
    this.montar();
    this.ambiente = new Ambiente(this, this.partida.pantalla, this.partida, this.ancho, (x, y) => {
      if (!this.atender()) return false;
      this.marcarToque(x, y);
      void this.caminar(x);
      return true;
    });

    const entrada = { izquierda: 0, derecha: this.ancho, dentro: this.vuelveA ?? this.entrada }[
      this.por
    ];
    this.afinador = new Afinador(this, entrada, CAMINO)
      .setScale(this.escala)
      .prender(this.partida.habilidades);
    if (herramientas(this.partida).includes('diapason')) this.afinador.llevarDiapason();
    const { carcoma, zancuda, nido, polillas } = this.partida;
    const viaja = nido === 'viaje' && hecho(this.partida, 'registro');
    if (viaja) this.afinador.llevarNido();
    if (!this.aSolas) {
      if (carcoma === 'acompana') {
        const criatura = new Criatura(this, entrada, CAMINO, 'afinada');
        this.acompanar(hecho(this.partida, 'remiendo') ? criatura.remendar() : criatura);
      }
      if (zancuda === 'acompana') {
        const criatura = new Zancuda(this, entrada, CAMINO, 'afinada');
        this.acompanar(hecho(this.partida, 'compas') ? criatura.aplomar() : criatura);
      }
      if (viaja) this.acompanar(new Guardiana(this, entrada, CAMINO, 'afinada'));
      if (viajan(this.partida).includes('trompeton')) {
        this.acompanar(new Trompeton(this, entrada, CAMINO).arreglar());
      }
      if (this.por === 'dentro') this.esparcir();
    }
    if (polillas === 'acompana') {
      this.enjambre = new Polillas(this, entrada, CAMINO - 190);
      if (hecho(this.partida, 'cobijo')) this.enjambre.cobijar();
    }
    // El maletín lo lleva pegado a las piernas: de cintura para abajo se toca la caja, y de ahí arriba, a él.
    this.zonaCaja = zonaTactil(this, entrada, CAMINO - 32, 112, 96).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.tocarCaja(),
    );
    // De lejos, la caja es tan pequeña que solo estorbaría al dedo.
    const conCaja = this.escala >= 0.7;
    if (!conCaja) this.zonaCaja.disableInteractive();
    this.cintura = conCaja ? 80 * Math.min(1, this.escala) : 5;
    // No más arriba: detrás de él puede haber algo que tocar.
    const alto = 96;
    this.zonaAfinador = zonaTactil(this, entrada, CAMINO - this.cintura - alto / 2, 104, alto).on(
      Phaser.Input.Events.POINTER_UP,
      () => this.pedirPista(),
    );
    if (this.enjambre) this.ponerZonaCompanero('polillas');
    this.distintivo = pieza(this, 0, 0, 'boton_oreja').setVisible(false).setDepth(2);
    this.pensamiento = new Pensamiento(this);
    this.mano = new Mano(this);
    const dentro = this.loQueHay();
    this.vistos = vistoEnLaCaja().filter((cual) => dentro.includes(cual));
    ponerPausa(this);
    this.ponerLibreta();
    if (carcoma) this.ponerMapa();
    this.rotulos = new Rotulos(this);
    this.enfocar(1);
    sonido.musica(afinacion(this.partida), barrio(this.partida));
    sonido.ambiente(this.partida.pantalla);
    this.cameras.main.fadeIn(350, 20, 16, 13);
    void this.actuar(async () => {
      this.presentarBarrio();
      await this.entrar();
      await this.aprenderDe();
      this.recordarMeta();
      await this.alEntrar();
    });
  }

  /** El nombre del barrio, al llegar por primera vez. */
  private presentarBarrio(): void {
    const cual = barrio(this.partida);
    if (afinacion(this.partida) > 0 || BARRIOS_VISTOS.has(cual)) return;
    BARRIOS_VISTOS.add(cual);
    this.rotulos.titular(BARRIO[cual]!);
  }

  /** Escribe a qué se va ahora. */
  private recordarMeta(): void {
    const { ahora, aqui } = metas(this.partida);
    this.metaDicha = aqui ?? ahora;
    this.rotulos.buscar(aqui ? 'aqui' : 'ahora', this.metaDicha);
  }

  /** La meta que tocaría enseñar ya no es la que se enseñó. */
  private cambiaLaMeta(): boolean {
    const { ahora, aqui } = metas(this.partida);
    return (aqui ?? ahora) !== this.metaDicha;
  }

  /** Los compañeros aparecen ya en fila, y no todos en el mismo sitio. */
  private esparcir(): void {
    this.companeros.forEach((criatura, i) => {
      criatura.x = Math.max(70, criatura.x - (COLA + i * FILA) * 0.75);
      criatura.scaleX = -TAMANO_COMPANERO;
    });
  }

  /** Aparece por un lado y da unos pasos. */
  protected async entrar(): Promise<void> {
    const [minimo, maximo] = this.limites;
    if (this.trepando) void this.afinador.descolgarse();
    if (this.por === 'izquierda') await this.caminar(minimo + 90);
    if (this.por === 'derecha') await this.caminar(maximo - 90);
  }

  /** Acerca la cámara a lo que toca mirar; con 1 va de golpe. */
  private enfocar(parte: number): void {
    if (this.ancho === ANCHO) return;
    const centro = Phaser.Math.Clamp(
      this.foco ?? this.afinador.x,
      ANCHO / 2,
      this.ancho - ANCHO / 2,
    );
    const camara = this.cameras.main;
    const actual = borde(this) + ANCHO / 2;
    camara.centerOn(actual + (centro - actual) * parte, ALTO / 2);
  }

  override update(_tiempo: number, delta: number): void {
    const { x, y } = this.afinador;
    this.zonaAfinador.setPosition(x, y - this.cintura - this.zonaAfinador.height / 2);
    this.zonaCaja.setPosition((x + this.afinador.sitioCaja.x) / 2, y - 32);
    this.companeros.forEach((criatura, i) => this.seguir(criatura, COLA + i * FILA, delta));
    this.enjambre?.rondar(this.antojo ?? x, y - 150 * this.escala, delta);
    this.colocarZonas();
    for (const { boton, cuando } of this.atajos) {
      if (boton.visible !== cuando()) boton.setVisible(cuando());
    }
    this.enfocar(1 - Math.exp(-delta / SUAVIDAD_CAMARA));
    this.ambiente.actualizar(x, borde(this) + ANCHO / 2);
    this.avisar(delta);
    this.descansar(delta);
  }

  /** Lo que pasa cuando nadie toca nada: se entretiene solo y, mucho después, llega la ayuda. */
  private descansar(delta: number): void {
    if (this.ocupado || this.afinador.andando) {
      this.quieto = 0;
      this.reluce = 0;
      this.proximoAdeman = SE_ENTRETIENE_TRAS;
      this.hastaAyuda = ESPERA_AYUDA;
      return;
    }
    this.quieto += delta;
    this.explorado += delta;
    this.hastaCaja -= delta;
    if (this.hastaCaja < 0) {
      this.hastaCaja = CAJA_LLAMA;
      this.llamarDesdeLaCaja();
    }
    if (this.quieto > RELUCE.tras + this.reluce * RELUCE.cada) this.relucir();
    if (this.sugerencia && this.explorado > ESPERA_MANO && this.quieto > SOSIEGO) {
      this.mano.señalar(this.sugerencia);
      this.explorado = 0;
    }
    if (this.quieto > this.hastaAyuda) {
      this.hastaAyuda = this.quieto + ESPERA_AYUDA;
      if (!this.utiles.length && this.queAyude(0).dibujos.length) this.pensar([], 900);
    }
    if (this.afinador.distraido || this.utiles.length > 0 || this.quieto < CURIOSEA_TRAS) return;
    const visto = this.ambiente.curiosidad(this.afinador.x);
    const util = this.enMano ? undefined : this.loQueSabeHacer();
    if (util) {
      this.afinador.mirarA(util.x);
      this.entretenerse(util.ademan);
    } else if (visto) {
      this.afinador.mirarA(visto.x);
      this.entretenerse(visto.ademan);
    } else if (this.quieto > this.proximoAdeman) {
      this.entretenerse(elegirAdeman(this.quieto, this.ultimoAdeman, this.enMano === null));
    }
  }

  /** Un brillo pasa por algo que se puede tocar, sirva o no ahora: distingue lo que es decorado. */
  private relucir(): void {
    const { aLaVista } = this;
    const zona = aLaVista[this.turnoDeBrillo++ % aLaVista.length];
    this.reluce++;
    if (zona) this.brillar(zona);
  }

  /** Lo que se puede tocar y está a la vista. */
  private get aLaVista(): readonly Phaser.GameObjects.Zone[] {
    const izquierda = borde(this);
    return this.mecanismos.filter(
      ({ active, input, x }) => active && input?.enabled && x > izquierda && x < izquierda + ANCHO,
    );
  }

  private brillar(zona: Phaser.GameObjects.Zone): void {
    const luz = pieza(this, zona.x + zona.width * 0.16, zona.y - zona.height * 0.18, 'destello')
      .setScale(0)
      .setAngle(-30);
    this.tweens.add({
      targets: luz,
      scale: 0.42 / DENSIDAD,
      angle: 30,
      duration: 330,
      yoyo: true,
      ease: 'Sine.out',
      onComplete: () => luz.destroy(),
    });
  }

  private entretenerse(ademan: Ademan): void {
    this.ultimoAdeman = ademan;
    void this.afinador.hacer(ademan).then(() => {
      this.proximoAdeman =
        this.quieto + Phaser.Math.Between(ENTRE_ADEMANES.min, ENTRE_ADEMANES.max);
    });
  }

  /**
   * Lo que hay que tocar ahora. La mano no lo señala hasta que ha habido un buen rato para descubrirlo;
   * avanzar o cambiar de pantalla la deja sin nada que decir.
   */
  protected sugerir(punto: { readonly x: number; readonly y: number }): void {
    this.sugerencia = punto;
    this.explorado = 0;
  }

  /** Dibuja la pantalla y declara sus objetos. */
  protected abstract montar(): void;

  /** Escena propia al entrar, con los toques bloqueados. */
  protected abstract alEntrar(): Promise<void> | void;

  protected objeto(objeto: Objeto): Phaser.GameObjects.Zone {
    const { x, y, ancho, alto, desde, alUsar, con, pasa, a } = objeto;
    const zona = zonaTactil(this, x, y, ancho, alto);
    if (a) this.salidas.set(a, zona);
    if (!pasa) this.mecanismos.push(zona);
    return zona.on(Phaser.Input.Events.POINTER_UP, async () => {
      if (!this.atender()) return;
      this.marcarToque(x, y);
      const elegido = this.enMano;
      const especial = elegido && con?.[elegido];
      const sale = pasa || (a !== undefined && !especial);
      if (elegido && !sale && (esCompanero(elegido) || esHabilidad(elegido))) {
        // Escuchar pide acercarse. Lo demás se hace desde donde esté.
        if (elegido === 'oreja' && !(await this.acercarse(desde))) return;
        this.fijarse(objeto);
        await this.actuar(especial ?? (() => this.negarse(elegido)));
        if ((esCompanero(elegido) || !especial) && this.enMano === elegido) this.empunar(null);
        return;
      }
      if (!(await this.acercarse(desde))) return;
      this.fijarse(objeto);
      const sobra = elegido !== null && !especial && !sale;
      await this.actuar(sobra ? () => this.noSirve() : (especial ?? alUsar));
    });
  }

  /** Esto no se arregla con lo que lleva en la mano: lo prueba, dice que no y lo guarda. */
  private async noSirve(): Promise<void> {
    this.afinador.actuar();
    await this.esperar(260);
    sonido.efecto('fallo');
    this.empunar(null);
    await this.afinador.hacer('ni');
  }

  /** Se vuelve hacia algo: es a donde irá la mano, o el aire del fuelle. */
  private fijarse({ ancho, alto, ...donde }: Objeto): void {
    this.afinador.atender(donde, ancho, alto);
  }

  /**
   * Deja una zona por debajo de las demás, pero por encima del suelo. Con una profundidad negativa quedaría
   * bajo la de caminar, que ocupa toda la pantalla, y no le llegaría ningún toque.
   */
  protected alFondo(zona: Phaser.GameObjects.Zone): void {
    this.children.moveTo(zona, 1);
  }

  private acercarse(desde: Objeto['desde']): Promise<boolean> {
    const lugar = typeof desde === 'function' ? desde() : desde;
    return lugar === null ? Promise.resolve(true) : this.caminar(lugar);
  }

  /** Aquí no sirve de nada: el compañero sacude la cabeza, o el afinador se encoge de hombros. */
  private async negarse(elegido: IdCompanero | Habilidad): Promise<void> {
    if (esCompanero(elegido)) {
      const quien = this.companero(elegido);
      sonido.efecto('fallo');
      if (quien) {
        this.tweens.add({
          targets: quien,
          angle: { from: -5, to: 5 },
          duration: 70,
          yoyo: true,
          repeat: 3,
          onComplete: () => quien.setAngle(0),
        });
      }
      await this.esperar(480);
      return;
    }
    if (elegido !== 'zancada') await this.afinador.hacer(GESTO_DE[elegido]);
    await this.afinador.hacer('ni');
  }

  /** Algo en lo que un compañero o una habilidad pueden ayudar mientras se cumpla la condición. */
  protected interesa(quien: Interes['quien'], x: number, cuando: () => boolean): void {
    this.intereses.push({ quien, x, cuando });
  }

  private cercanos(quien: Interes['quien']): Interes | undefined {
    return this.intereses.find(
      (interes) =>
        interes.quien === quien &&
        Math.abs(interes.x - this.afinador.x) < AVISO.radio &&
        interes.cuando(),
    );
  }

  /** De vez en cuando, el compañero que puede echar una mano mira hacia allí y da saltitos. */
  private avisar(delta: number): void {
    if (this.ocupado) return;
    this.hastaAviso -= delta;
    if (this.hastaAviso > 0) return;
    this.hastaAviso = AVISO.cada;
    for (const quien of this.presentes()) {
      const interes = this.cercanos(quien);
      if (interes) this.senalar(quien, interes.x);
    }
  }

  private senalar(quien: IdCompanero, x: number): void {
    const criatura = this.companero(quien);
    if (criatura) {
      criatura.scaleX = Math.abs(criatura.scaleX) * (x < criatura.x ? 1 : -1);
      this.brincar(criatura, 2);
    } else if (this.enjambre) {
      this.antojo = (this.afinador.x + x) / 2;
      this.time.delayedCall(900, () => (this.antojo = null));
    }
  }

  protected brincar(criatura: Companero, veces = 1): void {
    this.tweens.addCounter({
      from: 0,
      to: veces,
      duration: 260 * veces,
      onUpdate: (tween) =>
        this.brincos.set(criatura, Math.abs(Math.sin((tween.getValue() ?? 0) * Math.PI)) * 24),
      onComplete: () => this.brincos.delete(criatura),
    });
  }

  /** Cerca de algo que se resuelve con lo aprendido, hace el gesto sin querer. Una vez por visita. */
  private loQueSabeHacer(): { readonly x: number; readonly ademan: Ademan } | undefined {
    for (const habilidad of this.partida.habilidades) {
      const interes = this.cercanos(habilidad);
      if (!interes) continue;
      this.intereses = this.intereses.filter((otro) => otro !== interes);
      return {
        x: interes.x,
        ademan: habilidad === 'zancada' ? 'vertigo' : GESTO_DE[habilidad],
      };
    }
    return undefined;
  }

  /** Arco de un lado por el que se sale a otra pantalla. */
  protected arco(lado: 'izquierda' | 'derecha', destino: Pantalla): void {
    const x = lado === 'izquierda' ? 66 : this.ancho - 74;
    this.objeto({
      x,
      y: 380,
      ancho: 130,
      alto: 240,
      desde: lado === 'izquierda' ? 130 : this.ancho - 90,
      alUsar: () => this.salir(lado, destino),
      pasa: true,
      a: destino,
    });
  }

  /** Bloquea los toques mientras ocurre algo. */
  protected async actuar(algo: () => Promise<void> | void): Promise<void> {
    this.ocupado = true;
    try {
      await algo();
    } finally {
      this.ocupado = false;
    }
  }

  /** Algo ha fallado: la pantalla vuelve a empezar tal y como está guardada. */
  recomenzar(): void {
    this.scene.restart({ partida: this.partida, por: 'dentro' } satisfies Llegada);
  }

  /** Qué hace el diapasón en esta pantalla, además de sonar. */
  protected alSonar(): Promise<void> | void {}

  /** Qué ocurre mientras se queda quieto como una estatua. */
  protected alQuedarse(): Promise<void> | void {}

  /** Quién enseña una habilidad en esta pantalla. */
  protected maestro(_habilidad: Habilidad): Maestro | null {
    return null;
  }

  /** Darle a un compañero lo que se lleva en la mano. */
  protected dar(util: Util, quien: IdCompanero): (() => Promise<void>) | null {
    const { partida } = this;
    if (util === 'farol' && quien === 'carcoma' && toca(partida, 'llama')) {
      return () => this.soplarFarol();
    }
    if (util === 'plomada' && quien === 'zancuda' && toca(partida, 'compas')) {
      return () => this.colgarPlomada(this.companero('zancuda') as Zancuda);
    }
    if (util === 'tulipa' && quien === 'polillas' && toca(partida, 'cobijo')) {
      return () => this.darCobijo(this.enjambre!);
    }
    return null;
  }

  /** Un regalo pasa de la mano a quien le hacía falta. */
  private async entregar(util: Util, x: number, y: number): Promise<void> {
    const { afinador } = this;
    afinador.atender({ x, y });
    await afinador.actuar();
    const desde = afinador.sitioMano;
    this.empunar(null);
    const regalo = pieza(this, desde.x, desde.y, util).setDepth(1);
    await this.durante(560, (t) =>
      regalo.setPosition(
        desde.x + (x - desde.x) * t,
        desde.y + (y - desde.y) * t - 80 * Math.sin(Math.PI * t),
      ),
    );
    regalo.destroy();
    this.destellar(x, y, 150, 900);
  }

  /** Zancuda siempre iba adelantada o atrasada. Con un peso que tira hacia abajo, clava el compás. */
  protected async colgarPlomada(zancuda: Zancuda): Promise<void> {
    await this.entregar('plomada', zancuda.x, zancuda.y - 200 * zancuda.scaleY);
    zancuda.aplomar();
    sonido.efecto('corcho');
    this.progresar(completar(this.partida, 'compas'));
    await this.esperar(500);
    zancuda.mostrar('embestir');
    await this.esperar(420);
    zancuda.mostrar('afinada');
    for (const peldano of [0, 2, 4, 2, 4]) {
      sonido.efecto('golpeSeco');
      sonido.corneta(peldano, 0.14);
      this.onda(zancuda.x, zancuda.y - 210 * zancuda.scaleY);
      await this.esperar(330);
    }
    await this.afinador.hacer('reverencia');
  }

  /** Las polillas ya no tienen que buscar luz: la llevan puesta. */
  protected async darCobijo(nube: Polillas): Promise<void> {
    await this.entregar('tulipa', nube.x, nube.y);
    nube.cobijar();
    this.progresar(completar(this.partida, 'cobijo'));
    sonido.efecto('aleteo');
    nube.ensanchar(110, 260);
    await this.esperar(420);
    nube.ensanchar(46, 700);
    sonido.efecto('farol');
    this.destellar(nube.x, nube.y, 230, 1500, 0xffe2a0);
    await this.esperar(760);
    sonido.efecto('polluelo');
    await this.afinador.hacer('asombro');
  }

  /** Carcoma lleva el fuego dentro: enciende el farol donde estén. */
  private async soplarFarol(): Promise<void> {
    const carcoma = this.companero('carcoma')!;
    this.afinador.mirarA(carcoma.x);
    await this.esperar(200);
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await this.esperar(750);
    carcoma.mostrar('afinada');
    sonido.efecto('soplido');
    this.progresar(completar(this.partida, 'llama'));
    const { x, y } = this.afinador;
    sonido.efecto('farol');
    this.destellar(x, y - 90, 190, 1100);
    this.onda(x, y - 90);
    await this.esperar(800);
    this.empunar(null);
    this.pensar(this.dibujosPista(0), 2600);
  }

  /** La criatura recién afinada le enseña un gesto; él lo imita y se prende la chapa. */
  private async aprenderDe(): Promise<void> {
    for (const habilidad of porAprender(this.partida)) {
      const { afinador } = this;
      const maestro = this.maestro(habilidad);
      const alto = { x: afinador.x, y: afinador.y - 215 * this.escala };
      await this.esperar(400);
      if (maestro) {
        afinador.mirarA(maestro.x);
        maestro.gesto();
      }
      const { x, y } = maestro ?? alto;
      sonido.efecto('llamada');
      const luz = resplandor(this, x, y, 170).setAlpha(0).setDepth(2);
      const signo = pieza(this, x, y, `boton_${habilidad}`).setScale(0).setDepth(2);
      this.tweens.add({ targets: luz, alpha: 0.8, duration: 420 });
      this.tweens.add({ targets: signo, scale: 1.1 / DENSIDAD, duration: 460, ease: 'Back.out' });
      await this.esperar(1000);
      this.tweens.add({ targets: [signo, luz], ...alto, duration: 480, ease: 'Sine.inOut' });
      await this.esperar(500);
      await this.imitar(habilidad);
      this.tweens.add({ targets: luz, alpha: 0, duration: 380, onComplete: () => luz.destroy() });
      this.tweens.add({
        targets: signo,
        ...afinador.sitioGorro,
        scale: 0.14 / DENSIDAD,
        duration: 420,
        ease: 'Quad.in',
      });
      await this.esperar(440);
      signo.destroy();
      this.partida = aprender(this.partida, habilidad);
      guardarPartida(this.partida);
      afinador.prender([habilidad]).expresar('feliz', 1300);
      sonido.efecto('aprender');
      this.rotulos.apuntar(SABER[habilidad]);
      this.onda(afinador.sitioGorro.x, afinador.sitioGorro.y);
      await this.esperar(900);
      await this.quejarseAbajo(this.partida.habilidades.length);
    }
  }

  /**
   * Cada criatura que se afina le duele a alguien, muy abajo. Al principio apenas se nota; luego tiembla
   * todo, y el afinador empieza a mirarse el mazo.
   */
  protected async quejarseAbajo(veces: number): Promise<void> {
    const fuerza = Math.min(1, (veces - 1) / 5);
    const centro = borde(this) + ANCHO / 2;
    sonido.queja(fuerza);
    this.cameras.main.shake(500 + 1500 * fuerza, 0.0008 + 0.0034 * fuerza);
    for (let i = 0; i < 2 + Math.round(3 * fuerza); i++) {
      this.time.delayedCall(i * 420, () => {
        // Sube del suelo como los anillos en un charco, y del techo cae polvo.
        const anillo = this.add
          .ellipse(centro, ALTO + 6, 300, 60)
          .setStrokeStyle(6, 0xc8432c, 0.35 + 0.4 * fuerza);
        this.tweens.add({
          targets: anillo,
          scaleX: 5,
          scaleY: 2 + 3 * fuerza,
          alpha: 0,
          duration: 1500,
          ease: 'Sine.out',
          onComplete: () => anillo.destroy(),
        });
        const x = centro + Phaser.Math.Between(-560, 560);
        const polvo = pieza(this, x, 20, 'nube')
          .setAlpha(0.7)
          .setScale(0.4 / DENSIDAD);
        this.tweens.add({
          targets: polvo,
          y: 190 + 160 * fuerza,
          alpha: 0,
          scale: 1.2 / DENSIDAD,
          duration: 1300,
          onComplete: () => polvo.destroy(),
        });
      });
    }
    await this.esperar(500);
    await this.afinador.hacer(veces < 4 ? 'abajo' : 'pesar');
  }

  /** La criatura se hincha, orgullosa de lo que sabe. */
  protected gesticular(criatura: Criatura | Guardiana): void {
    criatura.mostrar('inflarse');
    sonido.gesto('inflarse');
    this.time.delayedCall(950, () => criatura.mostrar('afinada'));
  }

  private async imitar(habilidad: Habilidad): Promise<void> {
    const { afinador } = this;
    if (habilidad !== 'zancada') return afinador.hacer(GESTO_DE[habilidad]);
    const [minimo, maximo] = this.limites;
    const lejos = Phaser.Math.Clamp(afinador.x - 170 * Math.sign(afinador.scaleX), minimo, maximo);
    sonido.efecto('zancada');
    await this.saltar(lejos, afinador.y, 130 * this.escala);
    await this.esperar(250);
  }

  protected companero(quien: IdCompanero): Companero | null {
    const clase = {
      carcoma: Criatura,
      zancuda: Zancuda,
      guardiana: Guardiana,
      trompeton: Trompeton,
      polillas: null,
    }[quien];
    return (clase && this.companeros.find((criatura) => criatura instanceof clase)) ?? null;
  }

  /** Los que viajan con él y están ahora en la pantalla. */
  protected presentes(): readonly IdCompanero[] {
    return viajan(this.partida).filter((quien) =>
      quien === 'polillas' ? this.enjambre !== null : this.companero(quien) !== null,
    );
  }

  /** Se adelanta a hacer algo. Mientras tanto no sigue al afinador. */
  protected mandar(quien: IdCompanero): Companero {
    const criatura = this.companero(quien)!;
    this.mandados.add(criatura);
    return criatura;
  }

  /** Vuelve a la fila. */
  protected licenciar(quien: IdCompanero): void {
    const criatura = this.companero(quien);
    if (criatura) this.mandados.delete(criatura);
  }

  /** Va hasta un punto, mirando hacia donde camina. */
  protected async adelantar(
    criatura: Companero,
    x: number,
    y = criatura.y,
    ms = 700,
  ): Promise<void> {
    if (Math.abs(x - criatura.x) > 6) {
      criatura.scaleX = Math.abs(criatura.scaleX) * (x < criatura.x ? 1 : -1);
    }
    this.tweens.add({ targets: criatura, x, y, duration: ms, ease: 'Sine.inOut' });
    await this.esperar(ms + 20);
  }

  /** Al tocar a un compañero, o al elegirlo en la caja, espera una orden. */
  private ponerZonaCompanero(quien: IdCompanero): void {
    const zona = zonaTactil(this, 0, 0, 110, 120).on(Phaser.Input.Events.POINTER_UP, () => {
      const { enMano } = this;
      if (!this.atender()) return;
      void this.caminar(this.afinador.x);
      const regalo =
        enMano && !esCompanero(enMano) && !esHabilidad(enMano) ? this.dar(enMano, quien) : null;
      if (regalo) void this.actuar(regalo);
      else if (enMano === quien) this.empunar(null);
      else this.convocar(quien);
    });
    // Por debajo de las de los puzles: a él también se le puede llamar desde la caja.
    this.alFondo(zona);
    this.zonasCompanero.set(quien, zona);
  }

  private convocar(quien: IdCompanero): void {
    sonido.efecto('llamada');
    this.empunar(quien);
    const criatura = this.companero(quien);
    const interes = this.cercanos(quien);
    if (interes) this.senalar(quien, interes.x);
    else if (criatura) this.brincar(criatura);
  }

  /** Dónde se toca para llamar a un compañero: a él, o la caja si hay otro delante. */
  protected paraLlamar(quien: IdCompanero): { readonly x: number; readonly y: number } {
    const suya = this.zonasCompanero.get(quien);
    if (!suya) return this.afinador.sitioCaja;
    const tapada = [...this.zonasCompanero.values()].some(
      (otra) => otra !== suya && Math.hypot(otra.x - suya.x, otra.y - suya.y) < 90,
    );
    return tapada ? this.afinador.sitioCaja : suya;
  }

  private colocarZonas(): void {
    for (const [quien, zona] of this.zonasCompanero) {
      const { x, y } = this.companero(quien) ?? this.enjambre ?? this.afinador;
      zona.setPosition(x, quien === 'polillas' ? y : y - 55);
    }
    const { enMano, distintivo } = this;
    if (!enMano || (!esCompanero(enMano) && !esHabilidad(enMano))) {
      distintivo.setVisible(false);
      return;
    }
    const dueno = esCompanero(enMano) ? (this.companero(enMano) ?? this.enjambre) : null;
    const { x, y } = dueno ?? this.afinador;
    const alto = dueno ? 150 : 178 * this.escala;
    cambiarPieza(distintivo, `boton_${enMano}`)
      .setPosition(x, y - alto + Math.sin(this.time.now / 240) * 5)
      .setScale(0.42 / DENSIDAD)
      .setVisible(true);
  }

  protected dibujosPista(vecesPedida: number): readonly Dibujo[] {
    return pista(this.partida, vecesPedida).dibujos;
  }

  /** Lo siguiente que hay que tocar en el puzle de esta pantalla, si lo hay. */
  protected siguiente(): { readonly x: number; readonly y: number } | null {
    return null;
  }

  protected progresar(partida: Partida): void {
    const nuevos = enLaCaja(partida).filter((cual) => !enLaCaja(this.partida).includes(cual));
    if (nuevos[0]) this.rotulos.apuntar(`${ROTULO.tienes}: ${NOMBRE[nuevos[0]]}`);
    this.partida = partida;
    this.pistasPedidas = 0;
    this.sugerencia = null;
    guardarPartida(partida);
    this.afinador.expresar('feliz', 1300);
    // Si con esto se pasa a otra cosa, se dice en cuanto se haya visto lo que acaba de ocurrir.
    if (!this.cambiaLaMeta()) return;
    this.time.delayedCall(ANTES_DE_LA_META, () => {
      if (this.cambiaLaMeta()) this.recordarMeta();
    });
  }

  /** Devuelve false si otro toque cambia el rumbo por el camino. */
  protected caminar(x: number): Promise<boolean> {
    const turno = ++this.paseo;
    const destino = Phaser.Math.Clamp(x, ...this.limites);
    const distancia = Math.abs(destino - this.afinador.x);
    const { distancia: corta, velocidad, carrera } = PASEO;
    const prisa = Phaser.Math.Clamp((distancia - corta) / (carrera - corta), 0, 1);
    const ms = distancia / (velocidad + (VELOCIDAD - velocidad) * prisa) + ARRANQUE;
    const arranque = Math.min(0.5, ARRANQUE / ms);
    this.tweens.killTweensOf(this.afinador);
    this.afinador.mirarA(destino);
    if (distancia < 4) {
      this.afinador.parar();
      return Promise.resolve(true);
    }
    this.afinador.andar();
    this.tweens.add({
      targets: this.afinador,
      x: destino,
      duration: ms,
      ease: (t: number) => alPaso(t, arranque),
    });
    return new Promise((seguir) => {
      this.time.delayedCall(ms + 20, () => {
        const sigue = turno === this.paseo;
        if (sigue) this.afinador.parar();
        seguir(sigue);
      });
    });
  }

  /** Sale andando por un lado y cambia de escena. */
  protected async salir(lado: 'izquierda' | 'derecha', destino: Pantalla): Promise<void> {
    this.limites = [0, this.ancho];
    this.cameras.main.fadeOut(500, 20, 16, 13);
    await this.caminar(lado === 'derecha' ? this.ancho : 0);
    await this.esperar(150);
    this.abrir(destino, lado === 'derecha' ? 'izquierda' : 'derecha');
  }

  /** Sale por una puerta de un lado que da a un sitio que está más arriba o más abajo. */
  protected async irsePor(lado: 'izquierda' | 'derecha', destino: Pantalla): Promise<void> {
    this.limites = [0, this.ancho];
    void this.caminar(lado === 'derecha' ? this.ancho - 40 : 40);
    await this.viajar(destino);
  }

  /** Sube o baja a otra pantalla: por una escala, por un hueco del suelo o en algo que lo lleva. */
  protected async trepar(via: Via, destino: Pantalla, x?: number): Promise<void> {
    sonido.efecto('valvula');
    this.companerosAlPaso = false;
    if ('sube' in via) {
      this.afinador.llevado = true;
      this.tweens.add({
        targets: [this.afinador, ...via.sube],
        y: '-=230',
        duration: 900,
        ease: 'Sine.in',
      });
      await this.esperar(380);
      await this.viajar(destino, 'dentro', x);
      return;
    }
    await this.alcanzar(via);
    const sentido = 'escala' in via ? -1 : 1;
    this.tweens.add({
      targets: this.afinador,
      y: this.afinador.y + sentido * TREPA.tramo,
      duration: TREPA.ms,
    });
    await this.esperar(TREPA.ms - FUNDIDO);
    await this.viajar(destino, 'dentro', x, true);
  }

  /** Va hasta una escala y se agarra a ella de un salto. Por un hueco, además, se le deja de ver. */
  protected async alcanzar(via: Exclude<Via, { sube: unknown }>): Promise<void> {
    const arriba = 'escala' in via;
    const x = arriba ? via.escala : via.hueco;
    const { limites } = this;
    this.limites = [0, this.ancho];
    await this.caminar(x);
    this.limites = limites;
    this.tweens.add({
      targets: this.afinador,
      x,
      y: via.pie,
      duration: TREPA.salto,
      ease: 'Sine.out',
    });
    await (arriba
      ? this.afinador.colgarse(true, via.travesano, via.paso)
      : this.afinador.colgarse(false, via.pie));
    if (!arriba) this.taparDesde(x, via.borde);
  }

  /** Repite por delante de él lo que se ve del suelo desde un borde hacia acá: así baja por dentro del hueco. */
  private taparDesde(x: number, borde: number): void {
    const [desde, hasta] = [x - 130, x + 130];
    let encima: Phaser.GameObjects.GameObject = this.afinador;
    for (const cosa of [...this.children.list.slice(0, this.children.getIndex(this.afinador))]) {
      if (!(cosa instanceof Phaser.GameObjects.Image) || !cosa.visible) continue;
      // El fondo lejano no llega hasta el suelo.
      if (cosa.scrollFactorX !== 1) continue;
      const { left, right, top, bottom } = cosa.getBounds();
      if (right < desde || left > hasta || bottom <= borde) continue;
      // Lo que está torcido no se puede cortar recto.
      if (top < borde && (cosa.rotation !== 0 || cosa.scaleX <= 0)) continue;
      const copia = this.add
        .image(cosa.x, cosa.y, cosa.texture.key, cosa.frame.name)
        .setOrigin(cosa.originX, cosa.originY)
        .setScale(cosa.scaleX, cosa.scaleY)
        .setRotation(cosa.rotation)
        .setAlpha(cosa.alpha)
        .setTint(cosa.tintTopLeft)
        .setBlendMode(cosa.blendMode);
      if (cosa.rotation === 0 && cosa.scaleX > 0) {
        const [ancho, alto] = [1 / cosa.scaleX, 1 / cosa.scaleY];
        const [izquierda, arriba] = [Math.max(left, desde), Math.max(top, borde)];
        copia.setCrop(
          (izquierda - left) * ancho,
          (arriba - top) * alto,
          (Math.min(right, hasta) - izquierda) * ancho,
          (bottom - arriba) * alto,
        );
      }
      this.children.moveAbove(copia, encima);
      encima = copia;
    }
  }

  protected async viajar(
    destino: Pantalla,
    por: Puerta = 'dentro',
    x?: number,
    trepando = false,
  ): Promise<void> {
    this.cameras.main.fadeOut(FUNDIDO, 20, 16, 13);
    await this.esperar(FUNDIDO + 30);
    this.abrir(destino, por, x, trepando);
  }

  /** Cuenta una cinemática, o varias seguidas, y vuelve a esta pantalla, ya cambiada. */
  protected async contar(
    historias: Historia | readonly [Historia, ...Historia[]],
    escena: string = this.scene.key,
    x: number = this.afinador.x,
  ): Promise<void> {
    this.cameras.main.fadeOut(500, 13, 8, 5);
    await this.esperar(540);
    const { partida } = this;
    const [recuerdo, ...sigue] = typeof historias === 'string' ? [historias] : historias;
    verCine(this, {
      recuerdo,
      sigue,
      partida,
      luego: { escena, datos: { partida, por: 'dentro', x } satisfies Llegada },
    });
  }

  private abrir(destino: Pantalla, por: Puerta, x?: number, trepando = false): void {
    this.progresar(irA(this.partida, destino));
    this.scene.start(ESCENA[destino], {
      partida: this.partida,
      por,
      trepando,
      ...(x === undefined ? {} : { x }),
    } satisfies Llegada);
  }

  private ponerLibreta(): void {
    new Boton(this, 1112, 58, {
      icono: 'libreta',
      lado: 104,
      escala: 0.6,
      alPulsar: () => {
        if (!this.atender()) return;
        void this.caminar(this.afinador.x);
        abrirLibreta(this, this.partida);
      },
    })
      .fijar()
      .setDepth(1);
  }

  private ponerMapa(): void {
    new Boton(this, this.sitioMapa.x, this.sitioMapa.y, {
      icono: 'mapa',
      lado: 104,
      escala: 0.6,
      alPulsar: () => {
        if (!this.atender()) return;
        void this.caminar(this.afinador.x);
        sonido.efecto('boton');
        void this.actuar(async () => {
          const destino = await abrirMapa(this, this.partida);
          if (destino) await this.viajar(destino);
        });
      },
    })
      .fijar()
      .setDepth(1);
  }

  /** A partir de ahora la criatura sigue al afinador. */
  protected acompanar(criatura: Companero): void {
    criatura.setScale(TAMANO_COMPANERO);
    this.children.moveBelow(criatura, this.afinador);
    this.companeros.push(criatura);
    const quien = (['carcoma', 'zancuda', 'guardiana', 'trompeton'] as const).find(
      (cual) => this.companero(cual) === criatura,
    );
    if (quien) this.ponerZonaCompanero(quien);
  }

  /**
   * En las pantallas que se ven de lejos no se llega a la caja: lo que sirve allí tiene su botón, y solo
   * mientras sirva. Si se da `accion`, ocurre al pulsarlo; si no, hay que tocar después dónde.
   */
  protected ponerAtajo(
    recurso: Recurso,
    x: number,
    y: number,
    cuando: () => boolean,
    accion?: Accion,
  ): Boton {
    const boton = new Boton(this, x, y, {
      icono: recurso,
      lado: 112,
      escala: 0.68,
      alPulsar: () => {
        if (accion) {
          if (this.atender()) void this.actuar(accion);
        } else if (this.enMano !== recurso) this.elegirDeLaCaja(recurso);
        else if (this.atender()) this.empunar(null);
      },
    })
      .fijar()
      .setDepth(1);
    this.atajos.push({ boton, cuando });
    boton.setVisible(cuando());
    return boton;
  }

  protected async combatir(criatura: IdCriatura): Promise<void> {
    const equipo = await formarEquipo(this, criatura, candidatos(this.partida, criatura));
    this.cameras.main.fadeOut(300, 20, 16, 13);
    await this.esperar(320);
    this.scene.start(DUELO[criatura], { partida: this.partida, equipo } satisfies DatosDuelo);
  }

  /** La herramienta sale de su escondite, luce un momento y va a la caja. */
  protected async recoger(util: Util, x: number, y: number): Promise<void> {
    const luz = resplandor(this, x, y, 130).setAlpha(0.8);
    const imagen = pieza(this, x, y, util);
    this.tweens.add({ targets: luz, y: y - 140, duration: 700, ease: 'Back.out' });
    this.tweens.add({
      targets: imagen,
      y: y - 120,
      scale: 1.7 / DENSIDAD,
      duration: 700,
      ease: 'Back.out',
    });
    await this.esperar(750);

    sonido.efecto(util === 'diapason' ? 'diapason' : 'fragua');
    if (util === 'diapason') {
      this.tweens.add({ targets: imagen, x: x + 3, duration: 30, yoyo: true, repeat: 30 });
    }
    for (let i = 0; i < 3; i++) {
      this.onda(x, y - 180);
      await this.esperar(330);
    }
    this.tweens.add({ targets: luz, alpha: 0, duration: 300, onComplete: () => luz.destroy() });
    this.tweens.add({
      targets: imagen,
      ...this.afinador.sitioCaja,
      scale: 0.8 / DENSIDAD,
      duration: 420,
      ease: 'Quad.in',
    });
    await this.esperar(440);
    imagen.destroy();
    if (util === 'diapason') this.afinador.llevarDiapason();
  }

  protected onda(x: number, y: number): void {
    const circulo = this.add.circle(x, y, 40).setStrokeStyle(5, COLOR.crema);
    this.tweens.add({
      targets: circulo,
      scale: 7,
      alpha: 0,
      duration: 900,
      ease: 'Quad.out',
      onComplete: () => circulo.destroy(),
    });
  }

  /** Luz que se enciende de golpe y se va apagando. */
  protected destellar(x: number, y: number, radio: number, ms = 700, color?: number): void {
    const luz = resplandor(this, x, y, radio, color);
    this.tweens.add({ targets: luz, alpha: 0, duration: ms, onComplete: () => luz.destroy() });
  }

  /** Vapor que sube desde un punto. */
  protected bocanada(x: number, y: number, altura = 90, tamano = 1.8): void {
    for (let i = 0; i < 3; i++) {
      const nube = pieza(this, x + (i - 1) * 16, y, 'vapor');
      this.tweens.add({
        targets: nube,
        y: y - altura,
        scale: tamano / DENSIDAD,
        alpha: 0,
        delay: i * 70,
        duration: 750,
        onComplete: () => nube.destroy(),
      });
    }
  }

  /** Polvo al chocar algo contra el suelo. */
  protected polvareda(x: number, y: number, tamano = 1): void {
    for (const lado of [-1, 0, 1]) {
      const nube = pieza(this, x, y, 'nube').setScale((0.4 * tamano) / DENSIDAD);
      this.tweens.add({
        targets: nube,
        x: x + lado * 70 * tamano,
        y: y - 26 * tamano,
        scale: (1.1 * tamano) / DENSIDAD,
        alpha: 0,
        duration: 650,
        ease: 'Quad.out',
        onComplete: () => nube.destroy(),
      });
    }
  }

  /** Llama a `paso` en cada fotograma con un valor de 0 a 1. */
  protected durante(ms: number, paso: (t: number) => void, ease = 'Linear'): Promise<void> {
    return new Promise((seguir) => {
      this.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        ease,
        onUpdate: (tween) => paso(tween.getValue() ?? 1),
        onComplete: () => {
          paso(1);
          seguir();
        },
      });
    });
  }

  /** Salto en arco. */
  protected async saltar(x: number, y: number, altura = 90): Promise<void> {
    const antes = { x: this.afinador.x, y: this.afinador.y };
    this.afinador.mirarA(x);
    await this.durante(480, (t) => {
      this.afinador.setPosition(
        antes.x + (x - antes.x) * t,
        antes.y + (y - antes.y) * t - altura * Math.sin(Math.PI * t),
      );
    });
  }

  /** Apunta con el fuelle a lo que mira y sale una nubecilla de aire. */
  protected async soplar(hacia?: { readonly x: number; readonly y: number }): Promise<void> {
    const { x, y, dx, dy } = await this.afinador.soplar(hacia);
    sonido.efecto('soplido');
    for (let i = 0; i < 3; i++) {
      const aire = pieza(this, x + 14 * dx, y + 14 * dy, 'vapor').setScale(0.6 / DENSIDAD);
      const lejos = 104 + i * 25;
      this.tweens.add({
        targets: aire,
        x: x + lejos * dx,
        y: y + lejos * dy,
        scale: 1.4 / DENSIDAD,
        alpha: 0,
        duration: 480,
        onComplete: () => aire.destroy(),
      });
      await this.esperar(60);
    }
  }

  protected esperar(ms: number): Promise<void> {
    return new Promise((seguir) => this.time.delayedCall(ms, seguir));
  }

  /** Deja paso a un toque, salvo que esté ocurriendo algo. */
  protected atender(): boolean {
    if (this.ocupado) {
      this.tocarEnVano();
      return false;
    }
    this.quieto = 0;
    this.mano.señalar(null);
    this.pensamiento.ocultar();
    this.cerrarCaja();
    return true;
  }

  /** Hay algo en marcha: el toque se ha notado, pero ahora no toca. */
  private tocarEnVano(): void {
    const { worldX, worldY } = this.input.activePointer;
    if (this.time.now - this.ultimoEnVano < ENTRE_TOQUES_EN_VANO) return;
    this.ultimoEnVano = this.time.now;
    const onda = this.add.circle(worldX, worldY, 26).setStrokeStyle(3, COLOR.crema, 0.45);
    this.tweens.add({
      targets: onda,
      scale: 0.2,
      alpha: 0,
      duration: 260,
      onComplete: () => onda.destroy(),
    });
  }

  /** Lo que pasa al tocar al afinador. */
  protected pedirPista(): void {
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('boton');
    const veces = this.pistasPedidas++;
    this.recordarMeta();
    const { dibujos, hacia, por } = this.queAyude(veces);
    if (!dibujos.length) {
      // No falta nada: se le ve contento.
      this.afinador.expresar('feliz', 1600);
      void this.afinador.hacer('saludo');
      return;
    }
    const punto = por
      ? (this.salidas.get(por) ?? this.orilla(dibujos[0]!))
      : (this.siguiente() ?? this.sugerencia);
    if (hacia && this.partida.visitadas.includes(hacia)) {
      // El dibujo del sitio está con los del mapa. Si tarda, la pista sale sin él.
      void Promise.race([traerGrupo(this, 'mapa').then(() => hacia), this.esperar(700)]).then(
        (sitio) => this.pensar(dibujos, 3200, sitio ?? undefined),
      );
    } else this.pensar(por ? dibujos : this.conRumbo(dibujos, punto), 3200);
    const { aqui, lejos } = PISTAS_ANTES_DE_LA_MANO;
    if (veces >= (por ? lejos : aqui)) this.mano.señalar(punto && this.dentro(punto));
  }

  /** La pista de esta pantalla. Mientras haya un puzle a medias, habla de él. */
  private queAyude(veces: number): Pista {
    const general = pista(this.partida, veces);
    return general.por && !this.siguiente()
      ? general
      : { dibujos: this.dibujosPista(veces), hacia: null, por: null };
  }

  /** Si lo que toca queda fuera de la vista, delante va hacia qué lado. */
  private conRumbo(dibujos: readonly Dibujo[], punto: Lugar | null): readonly Dibujo[] {
    if (!punto || dibujos.length > 3) return dibujos;
    const izquierda = borde(this);
    if (punto.x < izquierda) return ['izquierda', ...dibujos];
    return punto.x > izquierda + ANCHO ? ['derecha', ...dibujos] : dibujos;
  }

  /** El borde por el que se sale, si no hay nada que lo marque. */
  private orilla(rumbo: Dibujo): Lugar {
    const [minimo, maximo] = this.limites;
    return { x: rumbo === 'izquierda' ? minimo : maximo, y: CAMINO - 120 };
  }

  /** El punto más cercano que se ve: la mano no puede señalar fuera de la pantalla. */
  private dentro({ x, y }: Lugar): Lugar {
    const izquierda = borde(this);
    return { x: Phaser.Math.Clamp(x, izquierda + 40, izquierda + ANCHO - 40), y };
  }

  protected pensar(dibujos: readonly Dibujo[], duracion: number, sitio?: Pantalla): void {
    this.pensamiento.mostrar(this.afinador.x, this.afinador.y - 135 * this.escala, {
      dibujos,
      duracion,
      sitio,
      // A quien ya viaja con él lo recuerda como es ahora, no como cuando estaba desafinado.
      amigos: COMPANEROS.filter((quien) => hecho(this.partida, quien)),
    });
  }

  /** Todo lo que se puede sacar de la caja. */
  private loQueHay(): readonly Recurso[] {
    const { partida } = this;
    return [
      ...herramientas(partida),
      ...objetos(partida),
      ...this.presentes(),
      ...partida.habilidades,
    ];
  }

  /** Con algo dentro que aún no se ha visto, la caja se remueve hasta que alguien la abre. */
  private llamarDesdeLaCaja(): void {
    if (this.escala < 0.7 || this.utiles.length || this.enMano) return;
    if (this.loQueHay().every((cual) => this.vistos.includes(cual))) return;
    this.afinador.removerCaja();
    this.brillar(this.zonaCaja);
  }

  /** Abre la caja, o guarda en ella lo que se lleva en la mano. */
  protected tocarCaja(): void {
    const abierta = this.utiles.length > 0;
    if (!this.atender()) return;
    void this.caminar(this.afinador.x);
    sonido.efecto('golpeSeco');
    if (abierta) return;
    if (this.enMano) {
      this.empunar(null);
      return;
    }
    // Abajo, lo que lleva; arriba, con quién viaja y lo que sabe hacer.
    const amigos = this.presentes();
    const { habilidades } = this.partida;
    const filas: readonly (readonly Recurso[])[] = [
      [...herramientas(this.partida), ...objetos(this.partida)],
      ...(amigos.length + habilidades.length > CABEN
        ? [habilidades, amigos]
        : [[...amigos, ...habilidades]]),
    ];
    const ayuda = this.dibujosPista(0).find((dibujo) => dibujo !== 'caja');
    const nuevos = this.loQueHay().filter((cual) => !this.vistos.includes(cual));
    this.vistos = this.loQueHay();
    anotarEnLaCaja(this.vistos);
    const izquierda = borde(this);
    const y = Math.max(
      this.afinador.y - CAJA_ABIERTA.alto,
      CAJA_ABIERTA.minimo + (filas.length - 1) * CAJA_ABIERTA.fila,
    );
    this.utiles = filas.flatMap((fila, n) => {
      const medio = ((fila.length - 1) / 2) * PASO_UTIL;
      const centro = Phaser.Math.Clamp(
        this.afinador.x,
        izquierda + 80 + medio,
        izquierda + ANCHO - 80 - medio,
      );
      return fila.map((icono, i) => {
        const boton = new Boton(this, centro - medio + i * PASO_UTIL, y - n * CAJA_ABIERTA.fila, {
          icono,
          lado: 124,
          escala: 0.9,
          alPulsar: () => this.elegirDeLaCaja(icono),
        });
        // Solo si ya ha pedido una pista: elegir la herramienta es parte del juego.
        if (this.pistasPedidas > 0 && icono === ayuda) this.mano.señalar(boton);
        if (nuevos.includes(icono)) boton.latir();
        return boton;
      });
    });
    this.children.bringToTop(this.mano.imagen);
  }

  protected elegirDeLaCaja(recurso: Recurso): void {
    if (!this.atender()) return;
    this.rotulos.apuntar(comoSeLlama(recurso));
    if (esCompanero(recurso)) return this.convocar(recurso);
    if (recurso === 'quieto' || recurso === 'aguante') {
      this.empunar(null);
      void this.actuar(async () => {
        const gesto = this.afinador.hacer(GESTO_DE[recurso]);
        if (recurso === 'quieto') await this.alQuedarse();
        await gesto;
      });
      return;
    }
    if (recurso !== 'diapason') {
      sonido.efecto('boton');
      this.empunar(recurso);
      // Ahora hay que elegir dónde: se ve todo lo que se puede tocar.
      this.aLaVista.forEach((zona, i) => this.time.delayedCall(i * 70, () => this.brillar(zona)));
      return;
    }
    void this.actuar(async () => {
      this.empunar(null);
      await this.afinador.sonarDiapason();
      sonido.efecto('diapason');
      for (let i = 0; i < 3; i++) {
        this.onda(this.afinador.x, this.afinador.y - 90);
        await this.esperar(260);
      }
      await this.alSonar();
    });
  }

  protected empunar(recurso: Recurso | null): void {
    this.enMano = recurso;
    // Lo aprendido y los compañeros no ocupan la mano: se ven en el distintivo.
    const util = recurso && !esCompanero(recurso) && !esHabilidad(recurso) ? recurso : null;
    this.afinador.empunar(util);
  }

  private cerrarCaja(): void {
    for (const boton of this.utiles) boton.destroy();
    this.utiles = [];
  }

  private seguir(criatura: Companero, cola: number, delta: number): void {
    criatura.actualizar(delta);
    if (this.mandados.has(criatura)) return;
    if (this.companerosAlPaso) {
      criatura.y = this.afinador.y - 14 - (this.brincos.get(criatura) ?? 0);
    }
    const distancia = this.afinador.x - criatura.x;
    if (Math.abs(distancia) <= cola) return;
    // Las criaturas están dibujadas mirando a la izquierda.
    criatura.scaleX = TAMANO_COMPANERO * -Math.sign(distancia);
    const paso = Math.min(Math.abs(distancia) - cola, VELOCIDAD * delta);
    criatura.x += paso * Math.sign(distancia);
  }

  private marcarToque(x: number, y: number): void {
    const onda = this.add.circle(x, y, 26).setStrokeStyle(4, COLOR.crema, 0.8);
    this.tweens.add({
      targets: onda,
      scale: 1.7,
      alpha: 0,
      duration: 320,
      onComplete: () => onda.destroy(),
    });
  }
}
