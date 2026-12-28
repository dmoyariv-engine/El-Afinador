import type { Pantalla } from '../datos/aventura';
import type { IdCriatura } from '../datos/criaturas';
import type { Gesto } from '../datos/gestos';
import { vibrar } from '../movil/ajustes';
import { EFECTOS, GESTOS, TEMBLORES, type Efecto } from './efectos';
import { ENTORNOS, type Entorno } from './entornos';
import { Motor, type Rumor, type Tono } from './motor';
import { Musico } from './Musico';
import { BARRIO, HIMNO, NANA, VOZ_DE } from './partituras';

export type { Efecto } from './efectos';

/** Los sonidos que se repiten mucho no suenan dos veces igual. */
const CAMBIANTES: ReadonlySet<Efecto> = new Set([
  'golpeSeco',
  'toque',
  'goteo',
  'aleteo',
  'crujido',
  'polluelo',
  'viento',
]);

/** El himno según cuántos barrios lo cantan. Si son pocos, una voz de cristal les hace compañía. */
const HIMNOS = HIMNO.voces.map((_, i) => ({
  ...HIMNO,
  voces: [
    ...HIMNO.voces.slice(0, i),
    { timbre: 'cristal', volumen: 0.035, notas: HIMNO.voces[1]!.notas } as const,
  ],
}));

/** Las notas que da una corneta de tres pistones, de aguda a grave. */
const ESCALA = [783.99, 698.46, 659.25, 587.33, 523.25, 440, 392];

/** Sonido sintetizado con Web Audio. El navegador solo lo permite tras un toque. */
class Sonido {
  private contexto: AudioContext | null = null;
  private motor: Motor | null = null;
  private volumenes = { musica: 1, efectos: 1 };
  private readonly musico = new Musico(() => this.despierto());
  private readonly solista = new Musico(() => this.despierto());
  private entorno: Entorno | null = null;
  private rumores: readonly Rumor[] = [];
  private sueltos: ReturnType<typeof setInterval> | null = null;

  /** De 0 a 1 cada uno. El ambiente va con los efectos. */
  volumen(volumenes: { readonly musica: number; readonly efectos: number }): void {
    this.volumenes = { ...volumenes };
    if (!this.motor) return;
    const { buses } = this.motor;
    buses.musica.gain.value = volumenes.musica;
    buses.efectos.gain.value = volumenes.efectos;
    buses.ambiente.gain.value = volumenes.efectos;
  }

  /** Música de fondo del barrio, muy suave y tan rota como él. */
  musica(afinacion: number, barrio: number): void {
    const pieza = BARRIO[Math.min(barrio, BARRIO.length - 1)];
    if (pieza) this.musico.tocar(pieza, afinacion);
  }

  /** La voz de la criatura con la que se lucha. Con cada acierto se le arregla un poco. */
  duelo(criatura: IdCriatura, afinacion: number): void {
    this.musico.tocar(VOZ_DE[criatura], afinacion);
  }

  silencio(): void {
    this.musico.callar();
  }

  /** El himno, con las voces que ya se han recuperado: cada barrio añade la suya. */
  concierto(vueltas = 1, voces = HIMNO.voces.length): void {
    const pieza = voces < HIMNO.voces.length ? HIMNOS[voces] : HIMNO;
    if (pieza) this.solista.tocar(pieza, 1, vueltas);
  }

  nana(): void {
    this.solista.tocar(NANA, 1, 1);
  }

  /** Corta lo que quede por sonar de una melodía. */
  callar(): void {
    this.solista.callar();
  }

  /** Lo que se oye en un sitio cuando no pasa nada. null, nada. */
  ambiente(pantalla: Pantalla | null): void {
    const entorno = pantalla ? ENTORNOS[pantalla] : null;
    if (entorno === this.entorno) return;
    this.entorno = entorno;
    if (entorno) this.motor?.entrarEn(entorno.sala);
    this.soplar();
    if (this.sueltos) clearInterval(this.sueltos);
    this.sueltos = entorno ? setInterval(() => this.algoSuena(), 1000) : null;
  }

  /** Activa el audio con el primer toque y lo recupera si el sistema lo interrumpe (llamada, bloqueo). */
  activarConToque(): void {
    const activar = (): void => {
      if (document.hidden) return;
      if (!this.contexto) {
        this.contexto = new AudioContext();
        this.motor = new Motor(this.contexto);
        this.volumen(this.volumenes);
        if (this.entorno) this.motor.entrarEn(this.entorno.sala);
        this.soplar();
      }
      if (this.contexto.state !== 'running') void this.contexto.resume().catch(() => undefined);
    };
    // Al tocar, el navegador concede el permiso al levantar el dedo, no al apoyarlo.
    // En fase de captura, para que el contexto ya exista cuando responda la escena.
    window.addEventListener('pointerup', activar, { capture: true });
    window.addEventListener('touchend', activar, { capture: true });

    document.addEventListener('visibilitychange', () => {
      if (!this.contexto) return;
      const cambio = document.hidden ? this.contexto.suspend() : this.contexto.resume();
      void cambio.catch(() => undefined);
    });
  }

  gesto(gesto: Gesto): void {
    this.tocar(GESTOS[gesto]);
    if (gesto === 'embestir') vibrar(30);
  }

  efecto(efecto: Efecto): void {
    const tonos: readonly Tono[] = EFECTOS[efecto];
    const giro = CAMBIANTES.has(efecto) ? 0.92 + Math.random() * 0.16 : 1;
    this.tocar(tonos, giro);
    const temblor = TEMBLORES[efecto];
    if (temblor) vibrar(temblor);
  }

  /** El de abajo se duele de lo que se acaba de afinar. De 0, casi nada, a 1, que tiembla el suelo. */
  queja(fuerza: number): void {
    this.tocar(EFECTOS.aullido, 0.86, 0.3 + 0.7 * fuerza);
    vibrar(20 + 110 * fuerza);
  }

  /** Una nota de corneta. Cuanto más hondo el peldaño, más grave. */
  corneta(peldano: number, volumen = 0.11): void {
    const desde = ESCALA[Math.min(peldano, ESCALA.length - 1)]!;
    this.tocar([{ onda: 'laton', desde, duracion: 0.42, volumen }]);
  }

  /** Dos notas casi iguales a la vez: cuanto más se parecen, más despacio ondulan. */
  batido(desvio: number): void {
    this.tocar([
      { onda: 'tubo', desde: 440, duracion: 1.3, volumen: 0.1 },
      { onda: 'lengueta', desde: 440 + desvio * 2.6, duracion: 1.3, volumen: 0.05 },
    ]);
  }

  private despierto(): Motor | null {
    return this.contexto?.state === 'running' ? this.motor : null;
  }

  private tocar(tonos: readonly Tono[], giro = 1, volumen = 1): void {
    const motor = this.despierto();
    if (!motor) return;
    const ahora = motor.contexto.currentTime;
    for (const tono of tonos) {
      motor.sonar(
        {
          ...tono,
          desde: tono.desde * giro,
          ...(tono.hasta && { hasta: tono.hasta * giro }),
          volumen: (tono.volumen ?? 0.2) * volumen,
        },
        ahora,
        volumen < 1 ? motor.buses.ambiente : motor.buses.efectos,
      );
    }
  }

  /** Cambia el aire de un sitio por el de otro, sin cortes. */
  private soplar(): void {
    const { motor, entorno, contexto } = this;
    if (!motor || !contexto) return;
    const ahora = contexto.currentTime;
    for (const rumor of this.rumores) {
      rumor.volumen.cancelScheduledValues(ahora);
      rumor.volumen.setTargetAtTime(0, ahora, 0.4);
      rumor.fuente.stop(ahora + 2.5);
    }
    this.rumores = (entorno?.soplos ?? []).map(({ tono, rendija, volumen, vaiven }) => {
      const rumor = motor.rumor(tono, rendija);
      rumor.volumen.setTargetAtTime(volumen, ahora, 0.8);
      const ola = contexto.createOscillator();
      ola.frequency.value = 1 / vaiven;
      const cuanto = contexto.createGain();
      cuanto.gain.value = volumen * 0.45;
      const abre = contexto.createGain();
      abre.gain.value = tono * 0.2;
      ola.connect(cuanto).connect(rumor.volumen);
      ola.connect(abre).connect(rumor.filtro.frequency);
      ola.start();
      rumor.fuente.addEventListener('ended', () => ola.stop());
      return rumor;
    });
  }

  private algoSuena(): void {
    if (!this.entorno || document.hidden) return;
    for (const [efecto, cada] of this.entorno.sueltos) {
      if (Math.random() < 1 / cada) this.tocar(EFECTOS[efecto], 0.9 + Math.random() * 0.2, 0.35);
    }
  }
}

export const sonido = new Sonido();
