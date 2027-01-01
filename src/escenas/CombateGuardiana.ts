import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { GUARDIANA, type Zona, ZONAS } from '../datos/criaturas';
import type { Recurso } from '../datos/objetos';
import { Boton } from '../graficos/Boton';
import { montarNido } from '../graficos/camara';
import { sacudir } from '../graficos/efectos';
import { polvo } from '../graficos/escenario';
import { Guardiana } from '../graficos/Guardiana';
import { Marcador } from '../graficos/Marcador';
import { cambiarPieza, COLOR, DENSIDAD, pieza, type NombrePieza } from '../graficos/piezas';
import { zonaTactil } from '../graficos/zona';
import {
  ACCIONES_POR_TURNO,
  escondido,
  iniciarAcecho,
  miradaSiguiente,
  moverAcecho,
  nerviosa,
  planAcecho,
  puedeGolpear,
  puedeLlevar,
  puedeMoverse,
  puedePlantar,
  puedeTela,
  puedeUsarEnAcecho,
  telaEnMano,
  type AccionAcecho,
  type EstadoAcecho,
  type EventoAcecho,
} from '../logica/acecho';
import { ayudas } from '../logica/partida';
import { dondeActua, Duelo } from './Duelo';

type Imagen = Phaser.GameObjects.Image;

const SUELO = 626;
const lugar = (puesto: number): number => 130 + puesto * 170;
const PERCHA = { x: 640, y: 292 };
const NIDO = { x: lugar(GUARDIANA.nido), y: 546 };
const CENTRO_ZONA: Record<Zona, number> = { izquierda: 300, centro: 640, derecha: 980 };
/** Bocas de los dos tubos, en el mismo orden que GUARDIANA.tubos. */
const BOCAS = [
  { x: lugar(1) - 62, y: 560, metal: 'cobre' },
  { x: lugar(5) + 62, y: 560, metal: 'verdin' },
] as const;
const BOCINA: Record<Zona, { readonly x: number; readonly y: number }> = {
  izquierda: { x: 86, y: 296 },
  centro: { x: 640, y: 440 },
  derecha: { x: 1194, y: 296 },
};
const LARGO_HAZ = 480;
/** Jugadas que señala la mano al empezar: coger la primera tela y esconderse. */
const LECCION = 4;
const NOTAS = ['largo', 'mediano', 'corto'] as const;

/** Combate 3: devolver las telas al nido sin que la Guardiana lo vea. Las reglas están en logica/acecho. */
export class CombateGuardiana extends Duelo {
  private estado!: EstadoAcecho;
  private guardiana!: Guardiana;
  private haz!: Imagen;
  private aviso!: Imagen;
  /** Lo que mirará después, si se pone a escuchar. */
  private avisoLejos!: Imagen;
  private escuchando = false;
  private telas!: readonly Imagen[];
  private bocas!: readonly Imagen[];
  private marcas!: readonly Imagen[];
  private pasar!: Boton;
  private ayuda!: Phaser.GameObjects.Zone;
  private jugadas = 0;
  /** La tela ya está en su mano, no solo en la jugada. */
  private conTela = false;

  constructor() {
    super('guardiana', 'camara', 'fondo_acecho');
  }

  protected override montar(): void {
    this.jugadas = 0;
    this.escuchando = false;
    this.conTela = false;
    this.estado = iniciarAcecho(GUARDIANA, ayudas(this.partida, this.equipo));
    pieza(this, 0, 0, 'fondo_acecho');
    polvo(this);
    this.bocas = BOCAS.map(({ x, y, metal }) =>
      pieza(this, x, y, `golpeador_${metal}_si` as NombrePieza),
    );
    montarNido(this, NIDO.x, NIDO.y, this.partida).setScale(0.86);
    this.guardiana = new Guardiana(this, PERCHA.x, PERCHA.y, 'oculto').setScale(0.92);
    this.haz = pieza(this, PERCHA.x, PERCHA.y - 100, 'haz').setBlendMode(Phaser.BlendModes.ADD);
    this.aviso = pieza(this, CENTRO_ZONA.centro, 676, 'aviso_mirada');
    this.avisoLejos = pieza(this, CENTRO_ZONA.centro, 700, 'aviso_mirada')
      .setScale(0.6 / DENSIDAD)
      .setAlpha(0.75)
      .setVisible(false);
    this.marcas = Array.from({ length: GUARDIANA.puestos }, (_, i) =>
      pieza(this, lugar(i), SUELO + 4, 'tabla_luz')
        .setScale(0.7 / DENSIDAD)
        .setAlpha(0),
    );
    this.telas = GUARDIANA.telas.map((puesto) => pieza(this, lugar(puesto), SUELO - 8, 'jiron'));
    this.afinador = this.ponerAfinador(lugar(this.estado.puesto), SUELO);
    // Las columnas quedan por delante: quien se pone detrás no se ve.
    for (const puesto of GUARDIANA.columnas) {
      pieza(this, lugar(puesto) + 8, SUELO + 26, 'columna').setAlpha(0.94);
    }
    this.apuntar(this.estado.mirada, 0);

    this.ponerTemple(this.estado.temple);
    this.acciones = new Marcador(this, 640, 700, 'accion', ACCIONES_POR_TURNO);
    for (let i = 0; i < GUARDIANA.puestos; i++) {
      zonaTactil(this, lugar(i), 560, 168, 190).on(Phaser.Input.Events.POINTER_UP, () =>
        this.tocarPuesto(i),
      );
    }
    BOCAS.forEach(({ x, y }, i) => {
      zonaTactil(this, x, y, 104, 120).on(Phaser.Input.Events.POINTER_UP, () => this.tocarTubo(i));
    });
    this.ayuda = this.ponerAyuda(74, 90, {
      // Si está encima de una tela, tocarlo es recogerla.
      actuar: () => {
        if (!puedeTela(this.estado)) return false;
        void this.jugar({ tipo: 'tela' });
        return true;
      },
      peligro: () =>
        moverAcecho(this.estado, { tipo: 'esperar' }).eventos.some(({ tipo }) => tipo === 'visto')
          ? [{ x: lugar(this.estado.puesto), y: SUELO - 80 }]
          : [],
      meta: () => {
        const puesto = dondeActua(planAcecho(this.estado), this.estado.puesto);
        return puesto === null ? null : { x: lugar(puesto), y: SUELO - 40 };
      },
      jugada: () => this.senalarPlan(),
    });
    this.pasar = new Boton(this, 1212, 400, {
      icono: 'esperar',
      lado: 112,
      escala: 0.7,
      alPulsar: () => void this.jugar({ tipo: 'esperar' }),
    });
    // Arriba a la derecha, junto a la pausa: en medio taparían a la Guardiana.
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
        return puedePlantar(estado);
      case 'zancuda':
        return GUARDIANA.zonas.centro.some((puesto) => puedeLlevar(estado, puesto));
      case 'diapason':
      case 'fuelle':
        return puedeUsarEnAcecho(estado, recurso);
      default:
        return false;
    }
  }

  override update(tiempo: number, delta: number): void {
    super.update(tiempo, delta);
    this.guardiana.actualizar(delta);
    this.ayuda.setPosition(this.afinador.x, this.afinador.y - 50);
    const llevada = telaEnMano(this.estado);
    if (llevada >= 0 && this.conTela) {
      const { x, y } = this.afinador.sitioMano;
      this.telas[llevada]!.setPosition(x, y - 6);
    }
  }

  protected override async empezar(): Promise<void> {
    await this.esperar(500);
    this.guardiana.mostrar('chirriar');
    sonido.gesto('chirriar');
    sacudir(this, 300, 0.004);
    await this.esperar(750);
    this.guardiana.mostrar('oculto');
    this.esperarJugador();
  }

  private esperarJugador(): void {
    const { estado } = this;
    this.ocupado = false;
    this.acciones.poner(estado.acciones);
    this.marcas.forEach((marca, i) => {
      const toca = puedeMoverse(estado, i) || (i === estado.puesto && puedeTela(estado));
      marca.setAlpha(toca ? 0.4 : 0);
    });
    this.bocas.forEach((boca, i) => {
      const { metal } = BOCAS[i]!;
      cambiarPieza(boca, `golpeador_${metal}_${estado.mudo === i ? 'no' : 'si'}` as NombrePieza);
      this.tweens.killTweensOf(boca);
      boca.setScale(1 / DENSIDAD);
      if (puedeGolpear(estado) && GUARDIANA.tubos[i]!.puesto === estado.puesto) {
        this.tweens.add({
          targets: boca,
          scale: 1.18 / DENSIDAD,
          duration: 420,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut',
        });
      }
    });
    this.anunciar();
    this.pasar.activar(true);
    this.activar((recurso) => this.puede(recurso));
    if (this.jugadas < LECCION) this.senalarPlan();
  }

  /** Un ojo en el suelo avisa de dónde mirará al acabar el turno. */
  private anunciar(): void {
    const zona = miradaSiguiente(this.estado);
    this.aviso.setVisible(zona !== null);
    if (zona) this.tweens.add({ targets: this.aviso, x: CENTRO_ZONA[zona], duration: 200 });
    const luego = this.escuchando
      ? miradaSiguiente(moverAcecho(this.estado, { tipo: 'esperar' }).estado)
      : null;
    this.avisoLejos.setVisible(luego !== null);
    if (luego) this.avisoLejos.setX(CENTRO_ZONA[luego]);
  }

  private escuchar(): void {
    this.mano.señalar(null);
    void this.afinador.hacer('escucha');
    sonido.efecto('escuchar');
    this.escuchando = true;
    this.anunciar();
    this.activar((recurso) => this.puede(recurso));
  }

  private apuntar(zona: Zona | null, duration: number): void {
    const x = zona ? CENTRO_ZONA[zona] : PERCHA.x;
    const alto = SUELO + 30 - this.haz.y;
    const angulo = Math.atan2(x - PERCHA.x, alto);
    const largo = Math.hypot(x - PERCHA.x, alto) / LARGO_HAZ;
    this.tweens.add({
      targets: this.haz,
      rotation: -angulo,
      scaleX: (0.86 * largo) / DENSIDAD,
      scaleY: largo / DENSIDAD,
      alpha: zona ? 0.62 : 0,
      duration,
      ease: 'Sine.inOut',
    });
    this.haz.setTint(nerviosa(this.estado) ? 0xff8a5a : 0xffffff);
  }

  private tocarPuesto(puesto: number): void {
    const { estado } = this;
    if (puesto === estado.puesto) {
      if (puedeTela(estado)) void this.jugar({ tipo: 'tela' });
      return;
    }
    // Con la zancada, de una vez hasta donde llegue.
    const a = puedeMoverse(estado, puesto)
      ? puesto
      : estado.puesto + Math.sign(puesto - estado.puesto);
    if (puedeMoverse(estado, a)) void this.jugar({ tipo: 'mover', a });
  }

  private tocarTubo(tubo: number): void {
    const { puesto } = GUARDIANA.tubos[tubo]!;
    if (this.estado.puesto === puesto) void this.jugar({ tipo: 'golpear' });
    else this.tocarPuesto(puesto);
  }

  /** El diapasón pide primero en qué zona debe sonar, y Zancuda, a dónde hay que ir. */
  private usar(recurso: Recurso): void {
    if (recurso === 'oreja') this.escuchar();
    else if (recurso === 'fuelle') void this.jugar({ tipo: 'fuelle' });
    else if (recurso === 'carcoma') void this.jugar({ tipo: 'plantar' });
    else if (recurso === 'zancuda') {
      this.elegirDestino(
        recurso,
        this.marcas.flatMap((_, valor) =>
          puedeLlevar(this.estado, valor)
            ? [{ x: lugar(valor), y: 540, ancho: 164, alto: 230, valor }]
            : [],
        ),
        (a) => void this.jugar({ tipo: 'llevar', a }),
      );
    } else if (recurso === 'diapason') {
      this.elegirDestino(
        recurso,
        ZONAS.map((valor) => ({ x: CENTRO_ZONA[valor], y: 450, ancho: 320, alto: 330, valor })),
        (zona) => void this.jugar({ tipo: 'diapason', zona }),
      );
    }
  }

  private senalarPlan(): void {
    const accion = planAcecho(this.estado)?.[0];
    if (!accion) return;
    const { puesto } = this.estado;
    if (accion.tipo === 'mover') this.mano.señalar({ x: lugar(accion.a), y: SUELO - 40 });
    else if (accion.tipo === 'tela') this.mano.señalar({ x: lugar(puesto), y: SUELO - 40 });
    else if (accion.tipo === 'golpear') {
      this.mano.señalar(BOCAS[GUARDIANA.tubos.findIndex((tubo) => tubo.puesto === puesto)]!);
    } else this.mano.señalar(this.pasar);
  }

  private async jugar(accion: AccionAcecho): Promise<void> {
    if (this.ocupado) return;
    const { estado, eventos } = moverAcecho(this.estado, accion);
    if (estado === this.estado) return;
    this.ocupado = true;
    this.jugadas++;
    this.cerrarDestinos();
    this.mano.señalar(null);
    this.pasar.activar(false);
    this.activar(() => false);
    this.escuchando = false;
    this.avisoLejos.setVisible(false);
    for (const marca of this.marcas) marca.setAlpha(0);
    this.acciones.poner(accion.tipo === 'esperar' ? 0 : this.estado.acciones - 1);
    const antes = this.estado;
    this.estado = estado;
    this.afina(estado.telas.filter((tela) => tela === 'nido').length / estado.telas.length);
    for (const evento of eventos) await this.representar(evento, antes);
    if (estado.resultado === 'enCurso') this.esperarJugador();
  }

  private async representar(evento: EventoAcecho, antes: EstadoAcecho): Promise<void> {
    const { estado } = this;
    switch (evento.tipo) {
      case 'movido':
        return this.andar(evento.a, antes);
      case 'recogida':
        this.afinador.fijarse(this.afinador.x, SUELO - 8);
        await this.afinador.actuar();
        this.conTela = true;
        this.afinador.sostener(true);
        sonido.efecto('tela');
        return this.esperar(300);
      case 'devuelta': {
        const tela = this.telas[evento.tela]!;
        this.afinador.fijarse(NIDO.x, NIDO.y - 20);
        await this.afinador.actuar();
        this.conTela = false;
        this.afinador.sostener(false);
        this.tweens.add({
          targets: tela,
          x: NIDO.x + (evento.tela - 0.5) * 48,
          y: NIDO.y - 20,
          scale: 0.7 / DENSIDAD,
          duration: 380,
          ease: 'Back.in',
        });
        await this.esperar(390);
        const devueltas = estado.telas.filter((sitio) => sitio === 'nido').length;
        sonido.efecto(NOTAS[devueltas - 1] ?? 'acierto');
        sonido.efecto('polluelo');
        this.onda(NIDO.x, NIDO.y - 20);
        return this.esperar(420);
      }
      case 'ruido':
        return this.sonar(evento.zona, evento.tubo);
      case 'aOscuras':
        await this.usarFuelle({ x: PERCHA.x, y: PERCHA.y - 90 });
        await this.esperar(300);
        this.apuntar(null, 200);
        this.guardiana.mostrar('aflojarse');
        await this.esperar(500);
        this.guardiana.mostrar('oculto');
        return;
      case 'nerviosa':
        this.guardiana.mostrar('chirriar');
        sonido.gesto('chirriar');
        sacudir(this, 400, 0.006);
        await this.esperar(800);
        this.guardiana.mostrar('oculto');
        return;
      case 'mira':
        this.apuntar(evento.zona, 420);
        return this.esperar(460);
      case 'visto':
        return this.espantar(evento.a, evento.tela, antes);
      case 'templePerdido':
        sonido.efecto('fallo');
        this.temple.poner(estado.temple);
        return this.esperar(400);
      case 'plantada':
        sonido.efecto('llamada');
        return this.sentarCarcoma(lugar(evento.en) + 6, SUELO + 10);
      case 'seLevanta':
        return this.levantarCarcoma();
      case 'llevado':
        sonido.efecto('llamada');
        return this.llevarEnZancos(lugar(evento.a));
      case 'turnoTerminado':
        return this.esperar(60);
      case 'victoria':
        return this.ganar();
      case 'derrota':
        return this.perdido();
    }
  }

  private async andar(puesto: number, antes: EstadoAcecho): Promise<void> {
    const lejos = Math.abs(puesto - antes.puesto) > 1;
    await this.desplazar(lugar(puesto), lejos ? 430 : 330, lejos);
    // De puntillas detrás de la columna.
    if (escondido(this.estado, puesto)) sonido.efecto('boton');
  }

  /** El golpe recorre el tubo por el techo y sale por la bocina del otro lado. */
  private async sonar(zona: Zona, tubo: number | null): Promise<void> {
    if (tubo === null) await this.tocarDiapason();
    else {
      const { x, y } = BOCAS[tubo]!;
      this.afinador.atender({ x, y });
      await this.afinador.golpear();
      sonido.efecto('golpeSeco');
      this.onda(x, y, COLOR.crema);
      const techo = tubo === 0 ? 74 : 34;
      const bola = pieza(this, x, y, 'destello').setScale(0.55 / DENSIDAD);
      bola.setBlendMode(Phaser.BlendModes.ADD).setDepth(3);
      const salida = BOCINA[zona];
      this.tweens.chain({
        targets: bola,
        tweens: [
          { y: techo, duration: 180 },
          { x: tubo === 0 ? 1180 : 100, duration: 320 },
          { y: salida.y - 60, duration: 110, onComplete: () => bola.destroy() },
        ],
      });
      await this.esperar(620);
    }
    const { x, y } = BOCINA[zona];
    sonido.efecto(tubo === 1 ? 'largo' : 'mediano');
    this.onda(x, y, COLOR.luz);
    this.guardiana.mostrar('inflarse');
    await this.esperar(380);
    this.guardiana.mostrar('oculto');
  }

  private async espantar(a: number, tela: number | null, antes: EstadoAcecho): Promise<void> {
    this.guardiana.mostrar('embestir');
    sonido.gesto('embestir');
    sacudir(this, 260, 0.007);
    this.conTela = false;
    this.afinador.sostener(false);
    this.afinador.recibirGolpe();
    if (tela !== null && telaEnMano(antes) >= 0) {
      this.tweens.add({
        targets: this.telas[tela]!,
        x: lugar(GUARDIANA.telas[tela]!),
        y: SUELO - 8,
        angle: 360,
        duration: 600,
        ease: 'Quad.out',
      });
    }
    await this.esperar(260);
    const x = lugar(a);
    this.afinador.mirarA(x);
    this.afinador.andar();
    this.tweens.add({ targets: this.afinador, x, duration: 420, ease: 'Quad.out' });
    await this.esperar(440);
    this.afinador.parar();
    this.guardiana.mostrar('oculto');
  }

  private async ganar(): Promise<void> {
    this.pasar.setVisible(false);
    this.acciones.ocultar();
    this.aviso.setVisible(false);
    this.apuntar(null, 400);
    this.guardiana.mostrar('afinada');
    sonido.efecto('victoria');
    // Baja de la percha a mirar qué ha pasado con su nido.
    this.tweens.add({
      targets: this.guardiana,
      x: NIDO.x + 190,
      duration: 1200,
      ease: 'Sine.inOut',
    });
    this.tweens.add({ targets: this.guardiana, y: SUELO - 6, duration: 1200, ease: 'Bounce.out' });
    for (let i = 0; i < 4; i++) {
      this.onda(NIDO.x, NIDO.y - 20);
      sonido.efecto('polluelo');
      await this.esperar(450);
    }
    await this.esperar(700);
    await this.ganado();
  }
}
