import type * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import type { Dibujo } from '../datos/aventura';
import { sacudir } from '../graficos/efectos';
import { lampara, polvo } from '../graficos/escenario';
import { DENSIDAD, pieza } from '../graficos/piezas';
import {
  BALANZA_INICIAL,
  BALANZA_RESUELTA,
  desnivel,
  HIERRO,
  iniciarBalanza,
  moverBalanza,
  planBalanza,
  type AccionBalanza,
  type EfectoBalanza,
  type EstadoBalanza,
  type Lado,
} from '../logica/balanza';
import { completar, hayPaso, hecho, tiene, toca, viajan } from '../logica/partida';
import { CAMINO, Exploracion } from './Exploracion';

type Imagen = Phaser.GameObjects.Image;
type Punto = { readonly x: number; readonly y: number };

const EJE = { x: 560, y: 365 };
const BRAZO = 225;
/** Inclinación mayor de la balanza, en radianes. */
const CAIDA = 0.47;
const CAIDA_MINIMA = 0.2;
/** Con tanta diferencia ya no se inclina más. */
const DIFERENCIA_MAXIMA = 5;
/** Del extremo del brazo a la parte de arriba del plato. */
const PLATO = 42;
const AFINADOR_EN_PLATO = -30;
const ARRIBA = 228;
/** Sitio de cada pesa en el suelo y en un plato. */
const EN_EL_SUELO: readonly Punto[] = [
  { x: 196, y: 566 },
  { x: 936, y: 566 },
];
const EN_EL_PLATO = [-58, 60, 14];
const PIEZA_PESA = ['pesa_2', 'pesa_3', 'hierro'] as const;
const TAMANO_PESA = 0.74;
/** Dónde se sienta Carcoma, desde el centro del plato. */
const CARCOMA_EN_PLATO: Record<Lado, number> = { izquierda: 34, derecha: -30 };
const ORILLAS: Record<Lado, number> = { izquierda: 236, derecha: 890 };

/**
 * Pasarela. Puzle: una balanza con un barril de corcho y dos pesas. Hay que dejar el otro plato un punto más
 * pesado, ni menos ni más, para que al soplar el barril suba despacio hasta la pasarela de arriba.
 */
export class Pasarela extends Exploracion {
  private balanza: EstadoBalanza = BALANZA_INICIAL;
  private viga!: Imagen;
  private platos!: Record<Lado, Imagen>;
  private barril!: Imagen;
  private pesas!: readonly { readonly imagen: Imagen; readonly zona: Phaser.GameObjects.Zone }[];
  private inclinacion = 0;
  /** Mientras vuela, el barril no sigue al plato. */
  private barrilEnElAire = false;
  private carcomaEnElAire = false;
  private resuelta = false;

  constructor() {
    super('Pasarela', ['fondo_pasarela']);
  }

  protected override montar(): void {
    // Una vez resuelta, el plato espera abajo para volver a subir.
    this.resuelta = hecho(this.partida, 'balanza');
    this.balanza = this.resuelta
      ? BALANZA_RESUELTA
      : iniciarBalanza({
          carcoma: viajan(this.partida).includes('carcoma'),
          hierro: tiene(this.partida, 'hierro'),
        });
    this.inclinacion = this.caida();
    this.barrilEnElAire = false;
    this.carcomaEnElAire = false;
    this.limites = [130, 890];
    pieza(this, 0, 0, 'fondo_pasarela');
    for (const x of [330, 740]) lampara(this, x, -60, this.partida.carcoma === 'seQueda');
    this.viga = pieza(this, EJE.x, EJE.y, 'viga');
    this.platos = { izquierda: pieza(this, 0, 0, 'plato'), derecha: pieza(this, 0, 0, 'plato') };
    this.barril = pieza(this, 0, 0, 'barril');

    for (const lado of ['izquierda', 'derecha'] as const) {
      this.objeto({
        x: this.extremo(lado).x,
        y: 370,
        ancho: 200,
        alto: 280,
        desde: () => this.sitioPara(lado),
        alUsar: () => this.tocarPlato(lado),
        con: {
          fuelle: () =>
            this.balanza.barril === lado && !this.resuelta
              ? this.soplarBarril()
              : this.tocarPlato(lado),
          hierro: () => this.ponerHierro(lado),
          carcoma: () => this.mandarCarcoma(lado),
        },
        ...(lado === 'izquierda' ? { a: 'puente' as const } : {}),
      });
    }
    this.interesa('carcoma', EJE.x, () => toca(this.partida, 'balanza') && !this.cargado);
    EN_EL_SUELO.forEach(({ x, y }, i) => {
      this.objeto({
        x,
        y: y - 20,
        ancho: 110,
        alto: 100,
        desde: Math.min(x + 40, ORILLAS.derecha),
        alUsar: () => this.dejarEnElSuelo(i),
        pasa: true,
      });
    });
    this.pesas = this.balanza.pesas.map((_, i) => ({
      imagen: pieza(this, 0, 0, PIEZA_PESA[i]!).setScale(TAMANO_PESA / DENSIDAD),
      zona: this.objeto({
        x: 0,
        y: 0,
        ancho: 96,
        alto: 96,
        desde: () => this.desdePesa(i),
        alUsar: () => this.tocarPesa(i),
        con: {
          fuelle: () => this.soplarPesa(i),
          hierro: () => this.enSuPlato(i, (lado) => this.ponerHierro(lado)),
          carcoma: () => this.enSuPlato(i, (lado) => this.mandarCarcoma(lado)),
        },
      }),
    }));
    this.colocar();
    polvo(this);
    this.arco('izquierda', 'galeria');
    if (hayPaso(this.partida, 'pasarela', 'muralla')) this.abrirPuente();
  }

  /** Una de las trompetas de la muralla llega ahora hasta aquí, y tapa el hueco. */
  private abrirPuente(): void {
    pieza(this, 1420, 652, 'trompeta_puente').setScale(-0.92 / DENSIDAD, 0.92 / DENSIDAD);
    this.limites = [130, 1230];
    this.objeto({
      x: 1190,
      y: 560,
      ancho: 160,
      alto: 150,
      desde: 1180,
      alUsar: () => this.salir('derecha', 'muralla'),
      a: 'muralla',
      pasa: true,
    });
  }

  protected override alEntrar(): void {}

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.colocarPesas();
  }

  protected override dibujosPista(veces: number): readonly Dibujo[] {
    const generales = 2;
    if (!toca(this.partida, 'balanza') || veces < generales) return super.dibujosPista(veces);
    const accion = planBalanza(this.balanza)?.[0];
    switch (accion?.tipo) {
      case 'coger':
        return ['pesa'];
      case 'dejar':
        return ['pesa', accion.en === 'suelo' ? 'abajo' : 'plato'];
      case 'soplar':
        return ['fuelle', 'barril'];
      case 'carcoma':
        return ['carcoma', accion.en === 'suelo' ? 'abajo' : 'plato'];
      case 'bajar':
        return ['abajo'];
      default:
        return ['plato'];
    }
  }

  protected override siguiente(): Punto | null {
    if (!toca(this.partida, 'balanza')) return null;
    const accion = planBalanza(this.balanza)?.[0];
    if (!accion) return null;
    if (accion.tipo === 'coger') {
      const { imagen } = this.pesas[accion.pesa]!;
      return imagen.visible ? imagen : this.afinador.sitioCaja;
    }
    if (accion.tipo === 'carcoma') {
      if (this.enMano !== 'carcoma') return this.afinador.sitioCaja;
      return accion.en === 'suelo' ? this.companero('carcoma') : this.platos[accion.en];
    }
    if (accion.tipo === 'soplar') {
      if (this.enMano !== 'fuelle') return this.afinador.sitioCaja;
      return { x: this.barril.x, y: this.barril.y - 50 };
    }
    if (accion.tipo === 'bajar') return { x: ORILLAS.izquierda, y: CAMINO };
    if (accion.tipo === 'dejar' && accion.en === 'suelo') {
      return EN_EL_SUELO[this.balanza.pesas.indexOf('mano')] ?? this.afinador.sitioCaja;
    }
    return this.platos[accion.tipo === 'dejar' ? (accion.en as Lado) : 'izquierda'];
  }

  /** En el plato, él y su caja casi tapan el barril: con el fuelle en la mano, tocarlos también es soplar. */
  protected override pedirPista(): void {
    if (!this.soplarDesdeElPlato()) super.pedirPista();
  }

  protected override tocarCaja(): void {
    if (!this.soplarDesdeElPlato()) super.tocarCaja();
  }

  private soplarDesdeElPlato(): boolean {
    if (this.balanza.afinador !== 'plato' || this.enMano !== 'fuelle') return false;
    if (this.atender()) void this.actuar(() => this.soplarBarril());
    return true;
  }

  /** Si está en el plato, primero baja de un salto. */
  protected override async caminar(x: number): Promise<boolean> {
    if (this.balanza.afinador === 'plato' && x !== this.afinador.x) {
      this.balanza = moverBalanza(this.balanza, { tipo: 'bajar' }).estado;
      await this.actuar(() => this.saltar(ORILLAS.izquierda, CAMINO));
      this.companerosAlPaso = true;
      await this.actuar(() => this.inclinar());
    }
    return super.caminar(x);
  }

  /** Inclinación que toca según los pesos: cuanta más diferencia, más. */
  private caida(): number {
    const cae = desnivel(this.balanza);
    if (cae === 0) return 0;
    const parte = Math.min(Math.abs(cae), DIFERENCIA_MAXIMA) / DIFERENCIA_MAXIMA;
    return Math.sign(cae) * (CAIDA_MINIMA + (CAIDA - CAIDA_MINIMA) * parte);
  }

  private extremo(lado: Lado): { x: number; y: number } {
    const signo = lado === 'izquierda' ? -1 : 1;
    return {
      x: EJE.x + Math.cos(this.inclinacion) * BRAZO * signo,
      y: EJE.y + Math.sin(this.inclinacion) * BRAZO * signo,
    };
  }

  /** Coloca cada pieza según la inclinación. */
  private colocar(): void {
    this.viga.rotation = this.inclinacion;
    for (const lado of ['izquierda', 'derecha'] as const) {
      const { x, y } = this.extremo(lado);
      this.platos[lado].setPosition(x, y);
    }
    if (!this.barrilEnElAire) {
      const { x, y } = this.extremo(this.balanza.barril);
      this.barril.setPosition(x, y - PLATO);
    }
    if (this.balanza.afinador === 'plato') {
      const { x, y } = this.extremo('izquierda');
      this.afinador.setPosition(x + AFINADOR_EN_PLATO, y - PLATO);
    }
    const { carcoma } = this.balanza;
    if (!this.carcomaEnElAire && carcoma && carcoma !== 'suelo') {
      const { x, y } = this.extremo(carcoma);
      this.companero('carcoma')?.setPosition(x + CARCOMA_EN_PLATO[carcoma], y - PLATO + 4);
    }
  }

  private colocarPesas(): void {
    this.balanza.pesas.forEach((sitio, i) => {
      const { imagen, zona } = this.pesas[i]!;
      const { x, y } = this.sitioPesa(i, sitio);
      const suave = sitio === 'mano' ? 1 : 0.35;
      imagen.x += (x - imagen.x) * suave;
      imagen.y += (y - imagen.y) * suave;
      zona.setPosition(imagen.x, imagen.y - 34);
      if (i !== HIERRO) return;
      // La cuña de hierro no está en la pasarela: sale de la caja y vuelve a ella.
      imagen.setVisible(sitio !== 'suelo');
      zona.input!.enabled = sitio !== 'suelo';
    });
  }

  private sitioPesa(i: number, sitio: EstadoBalanza['pesas'][number]): Punto {
    if (sitio === 'suelo') return EN_EL_SUELO[i] ?? this.afinador.sitioCaja;
    // En brazos, por encima del gorro.
    if (sitio === 'mano') return { x: this.afinador.x, y: this.afinador.y - 176 };
    const { x, y } = this.extremo(sitio);
    return { x: x + EN_EL_PLATO[i]!, y: y - PLATO + 8 };
  }

  /** El plato en el que está una pesa, si está en alguno. */
  private async enSuPlato(i: number, hacer: (lado: Lado) => Promise<void>): Promise<void> {
    const sitio = this.balanza.pesas[i]!;
    if (sitio === 'izquierda' || sitio === 'derecha') await hacer(sitio);
    else await this.tocarPesa(i);
  }

  /** De la caja al plato de una vez. En la caja ocupa el sitio de una pesa que está en el suelo. */
  private async ponerHierro(lado: Lado): Promise<void> {
    if (this.resuelta || this.balanza.pesas[HIERRO] !== 'suelo') return this.tocarPlato(lado);
    if (this.balanza.afinador === 'plato' || this.cargado) {
      sonido.efecto('fallo');
      return;
    }
    const { estado } = moverBalanza(this.balanza, { tipo: 'coger', pesa: HIERRO });
    const { efecto } = moverBalanza(estado, { tipo: 'dejar', en: lado });
    if (efecto === 'hecho') this.balanza = estado;
    this.empunar(null);
    await this.probar({ tipo: 'dejar', en: lado });
  }

  /** Salta de un plato a otro, esté arriba o abajo. Si ya estaba en ese, se baja. */
  private async mandarCarcoma(lado: Lado): Promise<void> {
    if (this.resuelta || !this.balanza.carcoma) return this.tocarPlato(lado);
    const en = this.balanza.carcoma === lado ? 'suelo' : lado;
    const { estado, efecto } = moverBalanza(this.balanza, { tipo: 'carcoma', en });
    const carcoma = this.mandar('carcoma');
    const antes = { x: carcoma.x, y: carcoma.y };
    const { x, y } = this.extremo(lado);
    const hasta =
      en === 'suelo'
        ? { x: ORILLAS[lado], y: CAMINO - 14 }
        : { x: x + CARCOMA_EN_PLATO[lado], y: y - PLATO + 4 };
    carcoma.scaleX = Math.abs(carcoma.scaleX) * (hasta.x < antes.x ? 1 : -1);
    this.carcomaEnElAire = true;
    sonido.efecto('zancada');
    await this.durante(380, (t) =>
      carcoma.setPosition(
        antes.x + (hasta.x - antes.x) * t,
        antes.y + (hasta.y - antes.y) * t - 120 * Math.sin(Math.PI * t),
      ),
    );
    this.carcomaEnElAire = false;
    sonido.efecto('golpeSeco');
    if (en === 'suelo') this.licenciar('carcoma');
    await this.responder({ ...estado, afinador: this.balanza.afinador }, estado, efecto);
  }

  /** Cómo reacciona la balanza con los pesos nuevos. */
  private async responder(
    ahora: EstadoBalanza,
    estado: EstadoBalanza,
    efecto: EfectoBalanza,
  ): Promise<void> {
    this.balanza = ahora;
    if (efecto === 'elevado') return this.subir();
    if (efecto === 'catapulta') return this.salirVolando(estado);
    await this.inclinar();
  }

  private get cargado(): boolean {
    return this.balanza.pesas.includes('mano');
  }

  /** Desde el plato no se mueve; para soplar, al lado contrario al que debe ir el barril. */
  private sitioPara(lado: Lado): number | null {
    return this.balanza.afinador === 'plato' ? null : ORILLAS[this.resuelta ? 'izquierda' : lado];
  }

  private desdePesa(i: number): number | null {
    const sitio = this.balanza.pesas[i]!;
    if (sitio === 'mano') return null;
    if (sitio !== 'suelo') return this.sitioPara(sitio);
    return Math.min(EN_EL_SUELO[i]!.x + 40, ORILLAS.derecha);
  }

  /** Con el fuelle en la mano, la pesa que tapa el barril no estorba: se sopla a lo que hay en el plato. */
  private async soplarPesa(i: number): Promise<void> {
    const juntos = this.balanza.pesas[i] === this.balanza.barril;
    return juntos && !this.resuelta ? this.soplarBarril() : this.tocarPesa(i);
  }

  private async tocarPesa(i: number): Promise<void> {
    const sitio = this.balanza.pesas[i]!;
    if (this.resuelta) return this.tocarPlato('izquierda');
    // Con otra en brazos, lo que se toca es el plato en el que está.
    if (this.cargado) {
      if (sitio === 'izquierda' || sitio === 'derecha') await this.tocarPlato(sitio);
      return;
    }
    if (this.balanza.afinador === 'plato') {
      this.pensar(this.dibujosPista(2), 1800);
      return;
    }
    this.empunar(null);
    await this.probar({ tipo: 'coger', pesa: i });
  }

  private async dejarEnElSuelo(i: number): Promise<void> {
    if (this.balanza.pesas[i] !== 'mano') return;
    await this.probar({ tipo: 'dejar', en: 'suelo' });
  }

  /** Coge o deja una pesa, y la balanza responde. */
  private async probar(accion: AccionBalanza): Promise<void> {
    const { estado, efecto } = moverBalanza(this.balanza, accion);
    if (efecto === 'alto') {
      await this.saltar(this.afinador.x, CAMINO);
      sonido.efecto('fallo');
      return;
    }
    if (efecto !== 'hecho') return;
    await this.afinador.actuar();
    this.balanza = estado;
    sonido.efecto(accion.tipo === 'coger' ? 'boton' : 'golpeSeco');
    await this.esperar(260);
    await this.inclinar();
  }

  private async tocarPlato(lado: Lado): Promise<void> {
    if (this.balanza.afinador === 'plato') {
      this.pensar(this.dibujosPista(2), 1800);
      return;
    }
    if (this.cargado) {
      await this.probar({ tipo: 'dejar', en: lado });
      return;
    }
    if (lado === 'derecha' && !this.resuelta) {
      // Un barril demasiado pesado para empujarlo a mano.
      await this.afinador.actuar();
      sonido.efecto('golpeSeco');
      if (this.balanza.barril === 'derecha') {
        this.tweens.add({ targets: this.barril, angle: 3, duration: 90, yoyo: true, repeat: 1 });
      }
      await this.esperar(420);
      return;
    }
    const { estado, efecto } = moverBalanza(this.balanza, { tipo: 'subir' });
    if (efecto === 'alto') {
      await this.saltar(this.afinador.x, CAMINO);
      sonido.efecto('fallo');
      return;
    }
    this.companerosAlPaso = false;
    const { x, y } = this.extremo('izquierda');
    await this.saltar(x + AFINADOR_EN_PLATO, y - PLATO);
    sonido.efecto('golpeSeco');
    this.balanza = estado;
    await this.inclinar();
    this.afinador.mirarA(EJE.x);
    if (!this.resuelta) return;
    this.empunar('fuelle');
    await this.esperar(200);
    await this.soplarBarril();
  }

  private async soplarBarril(): Promise<void> {
    if (this.cargado) {
      // Con una pesa en brazos no se puede soplar.
      sonido.efecto('fallo');
      this.pensar(['pesa', 'abajo'], 2000);
      return;
    }
    this.afinador.mirarA(this.barril.x);
    await this.soplar();
    const { estado, efecto } = moverBalanza(this.balanza, { tipo: 'soplar' });
    if (efecto === 'nada') return;
    const enPlato = this.balanza.afinador === 'plato';
    const ahora = { ...estado, afinador: this.balanza.afinador };
    this.balanza = ahora;
    await this.lanzarBarril();
    await this.responder(ahora, estado, efecto);
    if (enPlato && efecto === 'poco') {
      sonido.efecto('fallo');
      this.pensar(['pesa', 'derecha'], 2200);
    }
  }

  /** El barril vuela al otro plato. */
  private async lanzarBarril(): Promise<void> {
    const antes = { x: this.barril.x, y: this.barril.y };
    const { x, y } = this.extremo(this.balanza.barril);
    this.barrilEnElAire = true;
    await this.durante(480, (t) => {
      this.barril
        .setPosition(
          antes.x + (x - antes.x) * t,
          antes.y + (y - PLATO - antes.y) * t - 170 * Math.sin(Math.PI * t),
        )
        .setAngle((x > antes.x ? 360 : -360) * t);
    });
    this.barril.setAngle(0);
    this.barrilEnElAire = false;
    sonido.efecto('golpeSeco');
  }

  /** La balanza cae hacia el lado que pesa más. */
  private async inclinar(hasta = this.caida(), ms = 420, ease = 'Bounce.out'): Promise<void> {
    const desde = this.inclinacion;
    if (Math.abs(hasta - desde) < 0.01) {
      this.colocar();
      return;
    }
    sonido.efecto('porton');
    await this.durante(
      ms,
      (t) => {
        this.inclinacion = desde + (hasta - desde) * t;
        this.colocar();
      },
      ease,
    );
    sacudir(this, 120, 0.003);
  }

  /** Demasiado peso al otro lado: el plato sube de golpe y lo lanza por los aires. */
  private async salirVolando(estado: EstadoBalanza): Promise<void> {
    await this.inclinar(this.caida(), 240, 'Quad.in');
    this.balanza = estado;
    sonido.efecto('despertar');
    this.afinador.perderGorro();
    await this.saltar(ORILLAS.izquierda, CAMINO, 330);
    this.polvareda(ORILLAS.izquierda, CAMINO);
    sonido.efecto('golpeSeco');
    sacudir(this, 200, 0.006);
    this.afinador.recibirGolpe();
    this.companerosAlPaso = true;
    await this.inclinar();
    this.pensar(['pesa', 'plato'], 2200);
    await this.esperar(400);
  }

  /** Desde el plato pasa a la pasarela de arriba y sale por la derecha. */
  private async subir(): Promise<void> {
    await this.inclinar(CAIDA, 1100, 'Sine.inOut');
    this.progresar(completar(this.partida, 'balanza'));
    sonido.efecto('victoria');
    this.balanza = { ...this.balanza, afinador: 'suelo', carcoma: null };
    this.licenciar('carcoma');
    for (const companero of this.companeros) {
      // Sube flotando, hinchado como un globo.
      companero.mostrar('inflarse');
      this.tweens.add({ targets: companero, y: ARRIBA - 8, duration: 1100, ease: 'Sine.inOut' });
    }
    await this.esperar(this.companeros.length ? 1150 : 500);
    for (const companero of this.companeros) companero.mostrar('afinada');
    await this.saltar(this.afinador.x + 60, ARRIBA, 40);
    await this.salir('derecha', 'puente');
  }
}
