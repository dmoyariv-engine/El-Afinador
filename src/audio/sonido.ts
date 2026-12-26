import type { Gesto } from '../datos/gestos';

interface Tono {
  readonly onda?: OscillatorType;
  readonly desde: number;
  /** Frecuencia final si el tono se desliza. */
  readonly hasta?: number;
  readonly retraso?: number;
  readonly duracion: number;
  readonly volumen?: number;
}

const GESTOS: Record<Gesto, readonly Tono[]> = {
  // Sube, como un fuelle que se llena.
  inflarse: [
    { desde: 110, hasta: 330, duracion: 0.6 },
    { desde: 165, hasta: 495, duracion: 0.6, volumen: 0.08 },
  ],
  // Cae y se apaga.
  aflojarse: [{ onda: 'triangle', desde: 420, hasta: 80, duracion: 0.7, volumen: 0.25 }],
  // Dos notas agudas que chocan.
  chirriar: [
    { onda: 'sawtooth', desde: 1480, duracion: 0.45, volumen: 0.05 },
    { onda: 'sawtooth', desde: 1570, hasta: 1620, duracion: 0.45, volumen: 0.05 },
  ],
  // Tres pisadas graves cada vez más juntas.
  embestir: [0, 0.22, 0.38].map((retraso) => ({
    onda: 'square' as const,
    desde: 95,
    hasta: 50,
    retraso,
    duracion: 0.14,
    volumen: 0.14,
  })),
};

const acorde = (notas: readonly number[], paso: number, duracion: number): readonly Tono[] =>
  notas.map((desde, i) => ({ desde, retraso: i * paso, duracion, volumen: 0.12 }));

const campana = (desde: number): readonly Tono[] => [
  { desde, duracion: 1.5, volumen: 0.18 },
  { desde: desde * 2.76, duracion: 0.7, volumen: 0.05 },
];

/** La melodía del mural: es la que el barrio tocaba y la que vuelve al afinarlo. */
const MELODIA: readonly (number | null)[] = [
  392, 523.25, 659.25, 523.25, 783.99, null, 659.25, 587.33, 523.25, null, 440, 523.25, 392, null,
];
const COMPAS_MS = 620;
/** Silencio entre una vuelta de la melodía y la siguiente. */
const DESCANSO = 12;

const EFECTOS = {
  boton: [{ desde: 520, duracion: 0.08, volumen: 0.08 }],
  escuchar: acorde([880, 1320], 0.07, 0.35),
  acierto: acorde([523.25, 659.25], 0.08, 0.45),
  aciertoEscuchado: [{ desde: 392, duracion: 0.35, volumen: 0.12 }],
  fallo: [
    { onda: 'square', desde: 160, hasta: 120, duracion: 0.25, volumen: 0.08 },
    { onda: 'square', desde: 170, hasta: 127, duracion: 0.25, volumen: 0.08 },
  ],
  // Los tubos del portón: cuanto más largo, más grave.
  corto: [{ onda: 'triangle', desde: 784, duracion: 0.55, volumen: 0.2 }],
  mediano: [{ onda: 'triangle', desde: 523.25, duracion: 0.6, volumen: 0.22 }],
  largo: [{ onda: 'triangle', desde: 329.63, duracion: 0.7, volumen: 0.26 }],
  tela: [{ onda: 'sawtooth', desde: 900, hasta: 180, duracion: 0.22, volumen: 0.03 }],
  porton: [0, 0.18, 0.36, 0.54].map((retraso) => ({
    onda: 'square' as const,
    desde: 70,
    hasta: 95,
    retraso,
    duracion: 0.15,
    volumen: 0.1,
  })),
  golpeSeco: [{ onda: 'square', desde: 140, hasta: 60, duracion: 0.09, volumen: 0.1 }],
  diapason: [
    { desde: 880, duracion: 1.8, volumen: 0.16 },
    { desde: 1764, duracion: 1.1, volumen: 0.04 },
  ],
  ronquido: [{ onda: 'sawtooth', desde: 62, hasta: 96, duracion: 0.9, volumen: 0.035 }],
  despertar: [
    { onda: 'sawtooth', desde: 90, hasta: 640, duracion: 0.7, volumen: 0.06 },
    { onda: 'square', desde: 60, hasta: 130, retraso: 0.1, duracion: 0.6, volumen: 0.07 },
  ],
  fragua: [{ onda: 'triangle', desde: 90, hasta: 220, duracion: 0.6, volumen: 0.16 }],
  soplido: [
    { onda: 'sawtooth', desde: 240, hasta: 70, duracion: 0.4, volumen: 0.04 },
    { onda: 'triangle', desde: 420, hasta: 120, duracion: 0.45, volumen: 0.14 },
  ],
  vapor: [{ onda: 'sawtooth', desde: 1900, hasta: 900, duracion: 0.4, volumen: 0.02 }],
  valvula: [0, 0.09, 0.18].map((retraso) => ({
    onda: 'square' as const,
    desde: 310,
    hasta: 250,
    retraso,
    duracion: 0.05,
    volumen: 0.06,
  })),
  // Las campanas del desván, de la más grande a la más pequeña.
  sol: campana(293.66),
  gota: campana(349.23),
  estrella: campana(440),
  luna: campana(587.33),
  aceite: [0, 0.14, 0.28].map((retraso) => ({
    desde: 300,
    hasta: 520,
    retraso,
    duracion: 0.1,
    volumen: 0.12,
  })),
  polluelo: [
    { onda: 'triangle', desde: 1500, hasta: 2100, duracion: 0.09, volumen: 0.07 },
    { onda: 'triangle', desde: 1700, hasta: 2300, retraso: 0.13, duracion: 0.09, volumen: 0.07 },
  ],
  vuelta: [0, 0.16, 0.32, 0.48].map((retraso, i) => ({
    onda: 'triangle' as const,
    desde: 660 - i * 130,
    hasta: 600 - i * 130,
    retraso,
    duracion: 0.2,
    volumen: 0.16,
  })),
  mural: acorde([392, 523.25, 659.25, 523.25, 784], 0.16, 0.5),
  victoria: acorde([261.63, 329.63, 392, 523.25], 0.14, 1.4),
  derrota: [{ onda: 'triangle', desde: 260, hasta: 65, duracion: 1.2, volumen: 0.25 }],
} as const satisfies Record<string, readonly Tono[]>;

/** Sonido sintetizado con Web Audio. El navegador solo lo permite tras un toque. */
class Sonido {
  private contexto: AudioContext | null = null;
  private salida: GainNode | null = null;
  private apagado = false;
  private compas = 0;
  private reloj: ReturnType<typeof setInterval> | null = null;
  private afinacion = 0;

  get silenciado(): boolean {
    return this.apagado;
  }

  silenciar(si: boolean): void {
    this.apagado = si;
    if (this.salida) this.salida.gain.value = si ? 0 : 1;
  }

  /**
   * Melodía de fondo, muy suave. Con 0 faltan notas y las que suenan están desafinadas; con 1 suena
   * entera. null la para.
   */
  musica(afinacion: number | null): void {
    if (afinacion === null) {
      if (this.reloj) clearInterval(this.reloj);
      this.reloj = null;
      return;
    }
    this.afinacion = afinacion;
    this.reloj ??= setInterval(() => this.siguienteNota(), COMPAS_MS);
  }

  private siguienteNota(): void {
    this.compas = (this.compas + 1) % (MELODIA.length + DESCANSO);
    const nota = MELODIA[this.compas];
    // Las notas que faltan y su desafine son siempre los mismos: así se reconoce la melodía.
    const orden = ((this.compas * 5) % MELODIA.length) / MELODIA.length;
    if (!nota || document.hidden || orden > 0.35 + this.afinacion * 0.65) return;
    const desvio = 1 + (orden - 0.5) * 0.09 * (1 - this.afinacion);
    this.tocar([
      { onda: 'triangle', desde: nota * desvio, duracion: 1.3, volumen: 0.035 },
      { desde: (nota / 2) * desvio, duracion: 1.6, volumen: 0.03 },
    ]);
  }

  /** La melodía entera y afinada, con acompañamiento, para los finales. */
  concierto(): void {
    MELODIA.forEach((nota, i) => {
      if (!nota) return;
      const retraso = i * 0.42;
      this.tocar([
        { onda: 'triangle', desde: nota, retraso, duracion: 0.75, volumen: 0.14 },
        { desde: nota / 2, retraso, duracion: 0.85, volumen: 0.1 },
        { desde: nota * 1.5, retraso: retraso + 0.21, duracion: 0.35, volumen: 0.03 },
      ]);
    });
  }

  /** Activa el audio con el primer toque y lo recupera si el sistema lo interrumpe (llamada, bloqueo). */
  activarConToque(): void {
    const activar = (): void => {
      if (document.hidden) return;
      if (!this.contexto) {
        this.contexto = new AudioContext();
        this.salida = this.contexto.createGain();
        this.salida.connect(this.contexto.destination);
        this.silenciar(this.apagado);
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
  }

  efecto(efecto: keyof typeof EFECTOS): void {
    this.tocar(EFECTOS[efecto]);
  }

  private tocar(tonos: readonly Tono[]): void {
    const { contexto, salida } = this;
    if (!contexto || !salida || contexto.state !== 'running') return;
    for (const tono of tonos) {
      const inicio = contexto.currentTime + (tono.retraso ?? 0);
      const fin = inicio + tono.duracion;
      const oscilador = contexto.createOscillator();
      const ganancia = contexto.createGain();
      oscilador.type = tono.onda ?? 'sine';
      oscilador.frequency.setValueAtTime(tono.desde, inicio);
      if (tono.hasta) oscilador.frequency.exponentialRampToValueAtTime(tono.hasta, fin);
      ganancia.gain.setValueAtTime(0, inicio);
      ganancia.gain.linearRampToValueAtTime(tono.volumen ?? 0.2, inicio + 0.02);
      ganancia.gain.linearRampToValueAtTime(0, fin);
      oscilador.connect(ganancia).connect(salida);
      oscilador.start(inicio);
      oscilador.stop(fin);
    }
  }
}

export const sonido = new Sonido();
