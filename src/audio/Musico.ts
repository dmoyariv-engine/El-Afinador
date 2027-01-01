import type { Motor, Tono } from './motor';
import type { Pieza, Voz } from './partituras';

/** Segundos que se dejan escritos por delante: así un tirón del juego no rompe el compás. */
const ANTICIPO = 0.5;
const CADA_MS = 180;

interface Nota {
  /** En golpes, desde el principio de la pieza. */
  readonly en: number;
  readonly dura: number;
  readonly frecuencia: number;
}

interface VozLeida {
  readonly voz: Voz;
  readonly notas: readonly Nota[];
}

const SEMITONOS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 } as const;

/** De «A#4» a hercios. */
export function frecuencia(nota: string): number {
  const [, letra, sostenido, octava] = /^([A-G])(#?)(\d)$/.exec(nota) ?? [];
  if (!letra) throw new Error(`Nota desconocida: ${nota}`);
  const semitono =
    SEMITONOS[letra as keyof typeof SEMITONOS] + (sostenido ? 1 : 0) + (Number(octava) + 1) * 12;
  return 440 * 2 ** ((semitono - 69) / 12);
}

export function leer(notas: string): { readonly notas: readonly Nota[]; readonly golpes: number } {
  let en = 0;
  const leidas: Nota[] = [];
  for (const escrita of notas.split(/\s+/)) {
    const [nombre = '', cuanto = '1'] = escrita.split(':');
    const dura = Number(cuanto);
    if (nombre !== '-') leidas.push({ en, dura, frecuencia: frecuencia(nombre) });
    en += dura;
  }
  return { notas: leidas, golpes: en };
}

const leidas = new Map<Pieza, { readonly voces: readonly VozLeida[]; readonly golpes: number }>();
function partitura(pieza: Pieza): { readonly voces: readonly VozLeida[]; readonly golpes: number } {
  let lista = leidas.get(pieza);
  if (!lista) {
    const voces = pieza.voces.map((voz) => ({ voz, ...leer(voz.notas) }));
    lista = { voces, golpes: Math.max(...voces.map(({ golpes }) => golpes)) };
    leidas.set(pieza, lista);
  }
  return lista;
}

/** Toca una pieza, más o menos rota según lo afinada que esté. */
export class Musico {
  private pieza: Pieza | null = null;
  private afinacion = 0;
  /** Vueltas que faltan, contando la que suena. */
  private restan = 0;
  /** Cuándo empezó la vuelta que está sonando, y hasta qué golpe está escrita. */
  private vuelta: number | null = null;
  private escrito = 0;
  private reloj: ReturnType<typeof setInterval> | null = null;
  /** Por aquí salen todas las notas de la pieza: para apagarla sin cortes. */
  private salida: GainNode | null = null;
  private sonando: { readonly fuente: AudioScheduledSourceNode; readonly fin: number }[] = [];

  /** El motor es null mientras el navegador no deje sonar. */
  constructor(private readonly motor: () => Motor | null) {}

  /** Con 0 faltan notas y las que suenan están desafinadas; con 1 suena entera. */
  tocar(pieza: Pieza, afinacion: number, vueltas = Infinity): void {
    this.afinacion = afinacion;
    if (this.pieza === pieza && vueltas === Infinity) return;
    this.callar();
    this.pieza = pieza;
    this.restan = vueltas;
    this.reloj = setInterval(() => this.escribir(), CADA_MS);
    this.escribir();
  }

  callar(): void {
    if (this.reloj) clearInterval(this.reloj);
    this.reloj = null;
    this.pieza = null;
    this.vuelta = null;
    const { salida } = this;
    if (salida) {
      const ahora = salida.context.currentTime;
      salida.gain.setTargetAtTime(0, ahora, 0.08);
      for (const { fuente, fin } of this.sonando) if (fin > ahora) fuente.stop(ahora + 0.5);
    }
    this.salida = null;
    this.sonando = [];
  }

  private escribir(): void {
    const motor = this.motor();
    const { pieza } = this;
    if (!motor || !pieza || this.restan <= 0) return;
    const ahora = motor.contexto.currentTime;
    if (this.vuelta === null) {
      this.vuelta = ahora + 0.1;
      this.escrito = 0;
      this.salida = motor.contexto.createGain();
      this.salida.connect(motor.buses.musica);
    }
    this.sonando = this.sonando.filter(({ fin }) => fin > ahora);
    const largo = partitura(pieza).golpes + pieza.descanso;
    const hasta = (ahora + ANTICIPO - this.vuelta) / pieza.golpe;
    if (hasta > this.escrito) {
      this.escribirTramo(motor, pieza, this.vuelta, Math.min(hasta, largo));
      this.escrito = hasta;
    }
    if (hasta >= largo) {
      this.vuelta += largo * pieza.golpe;
      this.escrito = 0;
      this.restan--;
    }
  }

  private escribirTramo(motor: Motor, pieza: Pieza, inicio: number, hasta: number): void {
    const { afinacion } = this;
    for (const { voz, notas } of partitura(pieza).voces) {
      const { entra = 0, rota = false } = voz;
      if (afinacion < entra) continue;
      const volumen = voz.volumen * (entra ? Math.min(1, 0.4 + (afinacion - entra) * 4) : 1);
      notas.forEach((nota, i) => {
        if (nota.en < this.escrito || nota.en >= hasta) return;
        // Las notas que faltan y su desafine son siempre los mismos: así se reconoce la melodía.
        const orden = ((i * 5 + 2) % 13) / 13;
        if (rota && orden > 0.4 + afinacion * 0.65) return;
        const desvio = rota ? 1 + (orden - 0.5) * 0.1 * (1 - afinacion) : 1;
        const cuando = inicio + nota.en * pieza.golpe;
        const dura = nota.dura * pieza.golpe;
        for (const tono of tonos(voz.timbre, nota.frecuencia * desvio, dura, volumen)) {
          const fuente = motor.sonar(tono, cuando, this.salida!);
          this.sonando.push({ fuente, fin: cuando + tono.duracion + 0.1 });
        }
      });
    }
  }
}

function tonos(
  timbre: Voz['timbre'],
  desde: number,
  dura: number,
  volumen: number,
): readonly Tono[] {
  if (timbre === 'tambor') {
    return [
      { onda: 'bajo', desde: 130, hasta: 55, duracion: 0.14, volumen, golpe: true },
      { onda: 'aire', desde: 900, duracion: 0.06, volumen: volumen * 0.6, golpe: true },
    ];
  }
  if (timbre === 'platillo') {
    return [{ onda: 'aire', desde: 7000, duracion: 0.2, volumen, golpe: true, rendija: 0.6 }];
  }
  // Lo que se pulsa se queda sonando más de lo que dura escrito.
  const pulsado = timbre === 'caja' || timbre === 'cuerda';
  return [{ onda: timbre, desde, duracion: pulsado ? dura + 0.9 : dura * 0.96 + 0.05, volumen }];
}
