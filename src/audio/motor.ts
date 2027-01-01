/** Un sonido suelto: un tono, o aire que pasa por una rendija. */
export interface Tono {
  readonly onda?: OscillatorType | Timbre | 'aire';
  readonly desde: number;
  /** Frecuencia final si se desliza. */
  readonly hasta?: number;
  readonly retraso?: number;
  readonly duracion: number;
  readonly volumen?: number;
  /** Suena de golpe y se va apagando, como lo que se pulsa o se golpea. */
  readonly golpe?: boolean;
  /** Lo estrecha que es la rendija por la que pasa el aire: cuanto más, más se oye la nota. */
  readonly rendija?: number;
}

/** Instrumentos: de qué armónicos está hecha su voz, y cómo arranca y se apaga. */
export type Timbre = 'tubo' | 'lengueta' | 'laton' | 'caja' | 'cuerda' | 'cristal' | 'bajo';

interface Voz {
  readonly armonicos: readonly number[];
  /** Segundos que tarda en llegar arriba. */
  readonly ataque: number;
  readonly golpe?: boolean;
  /** Soplo que se oye al empezar cada nota. */
  readonly soplo?: number;
  /** El brillo se abre al empezar: así se reconoce un metal. */
  readonly brillo?: number;
}

const VOCES: Record<Timbre, Voz> = {
  tubo: { armonicos: [1, 0.32, 0.2, 0.05, 0.06], ataque: 0.05, soplo: 0.3 },
  lengueta: { armonicos: [0.8, 0.7, 0.75, 0.4, 0.45, 0.25, 0.2, 0.1, 0.1], ataque: 0.07 },
  laton: {
    armonicos: [0.7, 0.85, 0.9, 0.75, 0.6, 0.5, 0.35, 0.25, 0.18, 0.12],
    ataque: 0.045,
    brillo: 5,
  },
  caja: { armonicos: [1, 0.04, 0.35, 0, 0.12, 0.05], ataque: 0.004, golpe: true },
  cuerda: { armonicos: [1, 0.55, 0.35, 0.22, 0.14, 0.09], ataque: 0.005, golpe: true },
  cristal: { armonicos: [1, 0.25, 0, 0.12], ataque: 0.12 },
  // Un altavoz de móvil no da los graves: se oyen por los armónicos que llevan encima.
  bajo: { armonicos: [0.7, 1, 0.8, 0.55, 0.4, 0.25, 0.15], ataque: 0.04 },
};
const esTimbre = (onda: string): onda is Timbre => onda in VOCES;

export type Sala = 'seca' | 'cuarto' | 'calle' | 'cueva';
/** Segundos que tarda en apagarse el eco, y cuánto se oye. */
const SALAS: Record<Sala, { readonly cola: number; readonly mojado: number }> = {
  seca: { cola: 0.35, mojado: 0.12 },
  cuarto: { cola: 0.9, mojado: 0.22 },
  calle: { cola: 1.7, mojado: 0.3 },
  cueva: { cola: 2.6, mojado: 0.42 },
};

type Bus = 'musica' | 'efectos' | 'ambiente';

/** Azar siempre igual: el ruido y el eco son los mismos en todos los móviles. */
function azar(semilla: number): () => number {
  let s = semilla;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 2 ** 32) * 2 - 1;
  };
}

/** Lo que hace sonar las notas. No sabe de escenas ni de partidas. */
export class Motor {
  readonly buses: Readonly<Record<Bus, GainNode>>;
  private readonly entradaEco: GainNode;
  private readonly eco: ConvolverNode;
  private readonly aire: AudioBuffer;
  private readonly ondas = new Map<Timbre, PeriodicWave>();
  private readonly ecos = new Map<Sala, AudioBuffer>();
  private sala: Sala | null = null;

  constructor(readonly contexto: BaseAudioContext) {
    // Muchas voces a la vez no pueden saturar el altavoz.
    const limite = contexto.createDynamicsCompressor();
    limite.threshold.value = -14;
    limite.ratio.value = 6;
    limite.connect(contexto.destination);
    this.entradaEco = contexto.createGain();
    this.eco = contexto.createConvolver();
    this.entradaEco.connect(this.eco).connect(limite);
    const bus = (mojado: number): GainNode => {
      const ganancia = contexto.createGain();
      const alEco = contexto.createGain();
      alEco.gain.value = mojado;
      ganancia.connect(limite);
      ganancia.connect(alEco).connect(this.entradaEco);
      return ganancia;
    };
    this.buses = { musica: bus(1), efectos: bus(0.8), ambiente: bus(0.4) };
    this.aire = this.hacerAire();
    this.entrarEn('calle');
  }

  /** Cambia el tamaño del sitio en el que se oye todo. */
  entrarEn(sala: Sala): void {
    if (this.sala === sala) return;
    this.sala = sala;
    const { cola, mojado } = SALAS[sala];
    let respuesta = this.ecos.get(sala);
    if (!respuesta) {
      const { sampleRate } = this.contexto;
      respuesta = this.contexto.createBuffer(1, Math.ceil(sampleRate * cola), sampleRate);
      const datos = respuesta.getChannelData(0);
      const ruido = azar(77);
      let grave = 0;
      for (let i = 0; i < datos.length; i++) {
        const t = i / datos.length;
        // Al final de la cola solo quedan los graves, como en un tubo.
        grave += (ruido() - grave) * (0.75 - 0.6 * t);
        datos[i] = grave * (1 - t) ** 3;
      }
      this.ecos.set(sala, respuesta);
    }
    this.eco.buffer = respuesta;
    this.entradaEco.gain.value = mojado;
  }

  /** Suena un tono a partir de cuando se diga, en segundos del reloj del audio. */
  sonar(tono: Tono, cuando: number, destino: AudioNode): AudioScheduledSourceNode {
    const { onda = 'sine', desde, hasta, retraso = 0, duracion, volumen = 0.2 } = tono;
    const inicio = cuando + retraso;
    if (onda === 'aire') return this.soplar(tono, inicio, destino);
    const voz = esTimbre(onda) ? VOCES[onda] : null;
    const golpe = tono.golpe ?? voz?.golpe ?? false;
    const { contexto } = this;
    const oscilador = contexto.createOscillator();
    if (esTimbre(onda)) oscilador.setPeriodicWave(this.onda(onda));
    else oscilador.type = onda;
    oscilador.frequency.setValueAtTime(desde, inicio);
    if (hasta) oscilador.frequency.exponentialRampToValueAtTime(hasta, inicio + duracion);
    const ganancia = contexto.createGain();
    const fin = this.envolver(ganancia.gain, inicio, duracion, volumen, voz?.ataque ?? 0.02, golpe);
    let salida: AudioNode = oscilador;
    if (voz?.brillo) {
      const filtro = contexto.createBiquadFilter();
      filtro.type = 'lowpass';
      filtro.frequency.setValueAtTime(desde * 1.5, inicio);
      filtro.frequency.linearRampToValueAtTime(desde * voz.brillo, inicio + 0.09);
      filtro.frequency.linearRampToValueAtTime(desde * voz.brillo * 0.6, fin);
      salida = oscilador.connect(filtro);
    }
    salida.connect(ganancia).connect(destino);
    if (voz?.soplo) {
      this.soplar(
        { desde: desde * 2, duracion: 0.07, volumen: volumen * voz.soplo, rendija: 2 },
        inicio,
        destino,
      );
    }
    oscilador.start(inicio);
    oscilador.stop(fin);
    return oscilador;
  }

  /** Aire continuo que no para hasta que se corta: viento, agua, un tubo que respira. */
  rumor(frecuencia: number, rendija: number, tipo: BiquadFilterType = 'bandpass'): Rumor {
    const { contexto } = this;
    const fuente = contexto.createBufferSource();
    fuente.buffer = this.aire;
    fuente.loop = true;
    const filtro = contexto.createBiquadFilter();
    filtro.type = tipo;
    filtro.frequency.value = frecuencia;
    filtro.Q.value = rendija;
    const ganancia = contexto.createGain();
    ganancia.gain.value = 0;
    fuente.connect(filtro).connect(ganancia).connect(this.buses.ambiente);
    fuente.start();
    return { fuente, filtro, volumen: ganancia.gain };
  }

  private soplar(tono: Tono, inicio: number, destino: AudioNode): AudioScheduledSourceNode {
    const { desde, hasta, duracion, volumen = 0.2, rendija = 1.2, golpe = false } = tono;
    const { contexto } = this;
    const fuente = contexto.createBufferSource();
    fuente.buffer = this.aire;
    fuente.loop = true;
    const filtro = contexto.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.Q.value = rendija;
    filtro.frequency.setValueAtTime(desde, inicio);
    if (hasta) filtro.frequency.exponentialRampToValueAtTime(hasta, inicio + duracion);
    const ganancia = contexto.createGain();
    const ataque = Math.min(0.12, duracion * 0.3);
    const fin = this.envolver(ganancia.gain, inicio, duracion, volumen * 2, ataque, golpe);
    fuente.connect(filtro).connect(ganancia).connect(destino);
    // Cada soplo empieza en otro punto del ruido: así dos seguidos no suenan calcados.
    fuente.start(inicio, (inicio * 7.31) % this.aire.duration);
    fuente.stop(fin);
    return fuente;
  }

  private envolver(
    ganancia: AudioParam,
    inicio: number,
    duracion: number,
    volumen: number,
    ataque: number,
    golpe: boolean,
  ): number {
    const fin = inicio + duracion;
    ganancia.setValueAtTime(0, inicio);
    ganancia.linearRampToValueAtTime(volumen, inicio + (golpe ? 0.004 : ataque));
    if (golpe) ganancia.exponentialRampToValueAtTime(volumen * 0.01, fin);
    else ganancia.linearRampToValueAtTime(volumen * 0.7, inicio + ataque + (duracion - ataque) / 2);
    ganancia.linearRampToValueAtTime(0, fin + (golpe ? 0.01 : 0));
    return fin + 0.02;
  }

  private onda(timbre: Timbre): PeriodicWave {
    let onda = this.ondas.get(timbre);
    if (!onda) {
      const { armonicos } = VOCES[timbre];
      const seno = new Float32Array([0, ...armonicos]);
      onda = this.contexto.createPeriodicWave(new Float32Array(seno.length), seno);
      this.ondas.set(timbre, onda);
    }
    return onda;
  }

  private hacerAire(): AudioBuffer {
    const { sampleRate } = this.contexto;
    const aire = this.contexto.createBuffer(1, sampleRate * 3, sampleRate);
    const datos = aire.getChannelData(0);
    const ruido = azar(4242);
    for (let i = 0; i < datos.length; i++) datos[i] = ruido() * 0.8;
    return aire;
  }
}

export interface Rumor {
  readonly fuente: AudioBufferSourceNode;
  readonly filtro: BiquadFilterNode;
  readonly volumen: AudioParam;
}
