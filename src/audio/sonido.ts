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
  392,
  523.25,
  659.25,
  523.25,
  783.99,
  null,
  659.25,
  587.33,
  523.25,
  null,
  440,
  523.25,
  392,
  null,
];

/** La nana de la Maestra: la misma melodía, despacio y en menor. */
const NANA: readonly (number | null)[] = [
  392,
  null,
  466.16,
  392,
  311.13,
  null,
  349.23,
  392,
  261.63,
  null,
  293.66,
  311.13,
  261.63,
  null,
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
  // La quinta del lobo: dos notas casi iguales que baten entre sí, muy abajo.
  aullido: [
    { onda: 'sawtooth', desde: 98, hasta: 174, duracion: 1.4, volumen: 0.07 },
    { onda: 'sawtooth', desde: 101, hasta: 181, duracion: 1.4, volumen: 0.07 },
    { onda: 'sawtooth', desde: 174, hasta: 82, retraso: 1.4, duracion: 1.8, volumen: 0.07 },
    { onda: 'sawtooth', desde: 181, hasta: 84, retraso: 1.4, duracion: 1.8, volumen: 0.07 },
  ],
  // El mismo aullido, cuando cabía en brazos.
  aullidito: [
    { onda: 'triangle', desde: 392, hasta: 698, duracion: 0.5, volumen: 0.09 },
    { onda: 'triangle', desde: 399, hasta: 712, duracion: 0.5, volumen: 0.09 },
    { onda: 'triangle', desde: 698, hasta: 349, retraso: 0.5, duracion: 0.6, volumen: 0.09 },
  ],
  latido: [0, 0.26].map((retraso) => ({
    desde: 58,
    hasta: 42,
    retraso,
    duracion: 0.2,
    volumen: 0.3,
  })),
  apagon: [{ onda: 'triangle', desde: 520, hasta: 90, duracion: 0.35, volumen: 0.12 }],
  corcho: [{ onda: 'triangle', desde: 240, hasta: 760, duracion: 0.09, volumen: 0.22 }],
  tijera: [0, 0.16, 0.32].map((retraso) => ({
    onda: 'sawtooth' as const,
    desde: 2300,
    hasta: 1500,
    retraso,
    duracion: 0.07,
    volumen: 0.03,
  })),
  capsula: [
    { onda: 'sawtooth', desde: 120, hasta: 900, duracion: 0.9, volumen: 0.05 },
    { onda: 'triangle', desde: 180, hasta: 1300, duracion: 0.9, volumen: 0.08 },
  ],
  pasoGigante: [
    { onda: 'square', desde: 62, hasta: 34, duracion: 0.3, volumen: 0.2 },
    { desde: 90, hasta: 40, duracion: 0.4, volumen: 0.3 },
  ],
  tictac: [
    { onda: 'square', desde: 900, hasta: 700, duracion: 0.03, volumen: 0.05 },
    { onda: 'square', desde: 640, hasta: 500, retraso: 0.5, duracion: 0.03, volumen: 0.05 },
  ],
  farol: acorde([1046.5, 1568], 0.05, 0.3),
  derrota: [{ onda: 'triangle', desde: 260, hasta: 65, duracion: 1.2, volumen: 0.25 }],
  // Alguien enorme respira debajo del suelo.
  inspira: [
    { onda: 'triangle', desde: 48, hasta: 118, duracion: 1.2, volumen: 0.2 },
    { onda: 'sawtooth', desde: 300, hasta: 760, duracion: 1.1, volumen: 0.012 },
  ],
  espira: [
    { onda: 'triangle', desde: 112, hasta: 44, duracion: 1.3, volumen: 0.2 },
    { onda: 'sawtooth', desde: 700, hasta: 240, duracion: 1.2, volumen: 0.012 },
  ],
  bostezo: [
    { onda: 'triangle', desde: 190, hasta: 420, duracion: 0.45, volumen: 0.14 },
    { onda: 'triangle', desde: 420, hasta: 120, retraso: 0.45, duracion: 0.75, volumen: 0.14 },
  ],
  granBostezo: [
    { onda: 'sawtooth', desde: 52, hasta: 150, duracion: 1.3, volumen: 0.09 },
    { onda: 'triangle', desde: 78, hasta: 225, duracion: 1.3, volumen: 0.16 },
    { onda: 'sawtooth', desde: 150, hasta: 40, retraso: 1.3, duracion: 1.7, volumen: 0.09 },
    { onda: 'triangle', desde: 225, hasta: 60, retraso: 1.3, duracion: 1.7, volumen: 0.16 },
  ],
  aleteo: Array.from({ length: 7 }, (_, i) => ({
    onda: 'triangle' as const,
    desde: 760 + ((i * 370) % 420),
    hasta: 520 + ((i * 370) % 420),
    retraso: i * 0.055,
    duracion: 0.05,
    volumen: 0.035,
  })),
  palmada: [
    { onda: 'square', desde: 190, hasta: 70, duracion: 0.08, volumen: 0.13 },
    { onda: 'sawtooth', desde: 1400, hasta: 500, duracion: 0.05, volumen: 0.04 },
  ],
  agua: [0, 0.1, 0.17, 0.29].map((retraso, i) => ({
    desde: 260 + i * 60,
    hasta: 620 + i * 90,
    retraso,
    duracion: 0.12,
    volumen: 0.08,
  })),
  // Los ruiditos del afinador y de lo que hay por las calles. Suenan solos: muy bajos.
  toque: [{ onda: 'triangle', desde: 620, hasta: 380, duracion: 0.045, volumen: 0.07 }],
  suspiro: [{ onda: 'sawtooth', desde: 900, hasta: 320, duracion: 0.45, volumen: 0.012 }],
  silbido: [784, 1046.5, 1318.5, 1046.5, 1568].map((desde, i) => ({
    desde,
    hasta: desde * 1.012,
    retraso: i * 0.3,
    duracion: i === 4 ? 0.6 : 0.26,
    volumen: 0.045,
  })),
  estornudo: [
    { onda: 'triangle', desde: 380, hasta: 640, duracion: 0.12, volumen: 0.08 },
    { onda: 'sawtooth', desde: 1300, hasta: 260, retraso: 0.12, duracion: 0.2, volumen: 0.05 },
  ],
  viento: [
    { onda: 'sawtooth', desde: 260, hasta: 520, duracion: 0.7, volumen: 0.012 },
    { onda: 'sawtooth', desde: 520, hasta: 210, retraso: 0.7, duracion: 0.9, volumen: 0.012 },
  ],
  goteo: [{ desde: 900, hasta: 1700, duracion: 0.06, volumen: 0.07 }],
  chillido: [0, 0.09].map((retraso) => ({
    onda: 'triangle' as const,
    desde: 2300,
    hasta: 3000,
    retraso,
    duracion: 0.06,
    volumen: 0.035,
  })),
  tintineo: acorde([1975.5, 2637], 0.06, 0.4),
  // Aprender algo, llamar a un compañero y lo que se hace con ello.
  aprender: [523.25, 659.25, 783.99, 1046.5, 1318.5].map((desde, i) => ({
    onda: 'triangle' as const,
    desde,
    retraso: i * 0.11,
    duracion: i === 4 ? 1.3 : 0.3,
    volumen: 0.11,
  })),
  llamada: [
    { onda: 'triangle', desde: 880, hasta: 1174, duracion: 0.12, volumen: 0.09 },
    { onda: 'triangle', desde: 1174, hasta: 1568, retraso: 0.13, duracion: 0.16, volumen: 0.09 },
  ],
  zancada: [{ onda: 'triangle', desde: 210, hasta: 640, duracion: 0.3, volumen: 0.12 }],
  chispa: [0, 0.05, 0.11].map((retraso, i) => ({
    onda: 'sawtooth' as const,
    desde: 2600 - i * 500,
    hasta: 700,
    retraso,
    duracion: 0.08,
    volumen: 0.05,
  })),
  crujido: [{ onda: 'sawtooth', desde: 170, hasta: 240, duracion: 0.22, volumen: 0.02 }],
} as const satisfies Record<string, readonly Tono[]>;

export type Efecto = keyof typeof EFECTOS;

/** Sonido sintetizado con Web Audio. El navegador solo lo permite tras un toque. */
class Sonido {
  private contexto: AudioContext | null = null;
  private salidas: { readonly musica: GainNode; readonly efectos: GainNode } | null = null;
  private volumenes = { musica: 1, efectos: 1 };
  private compas = 0;
  private reloj: ReturnType<typeof setInterval> | null = null;
  private afinacion = 0;
  private cantando: OscillatorNode[] = [];

  /** De 0 a 1 cada uno. */
  volumen(volumenes: { readonly musica: number; readonly efectos: number }): void {
    this.volumenes = { ...volumenes };
    if (!this.salidas) return;
    this.salidas.musica.gain.value = volumenes.musica;
    this.salidas.efectos.gain.value = volumenes.efectos;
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
    this.tocar(
      [
        { onda: 'triangle', desde: nota * desvio, duracion: 1.3, volumen: 0.035 },
        { desde: (nota / 2) * desvio, duracion: 1.6, volumen: 0.03 },
      ],
      'musica',
    );
  }

  /** La melodía entera y afinada, con acompañamiento, para las cinemáticas. */
  concierto(vueltas = 1): void {
    this.cantar(MELODIA, 0.42, vueltas);
  }

  nana(): void {
    this.cantar(NANA, 0.62, 1);
  }

  /** Corta lo que quede por sonar de una melodía. */
  callar(): void {
    for (const oscilador of this.cantando) oscilador.stop();
    this.cantando = [];
  }

  private cantar(notas: readonly (number | null)[], paso: number, vueltas: number): void {
    this.callar();
    for (let i = 0; i < notas.length * vueltas; i++) {
      const nota = notas[i % notas.length];
      if (!nota) continue;
      const retraso = i * paso;
      this.cantando.push(
        ...this.tocar(
          [
            { onda: 'triangle', desde: nota, retraso, duracion: paso * 1.8, volumen: 0.14 },
            { desde: nota / 2, retraso, duracion: paso * 2, volumen: 0.1 },
            { desde: nota * 1.5, retraso: retraso + paso / 2, duracion: paso, volumen: 0.03 },
          ],
          'musica',
        ),
      );
    }
  }

  /** Activa el audio con el primer toque y lo recupera si el sistema lo interrumpe (llamada, bloqueo). */
  activarConToque(): void {
    const activar = (): void => {
      if (document.hidden) return;
      if (!this.contexto) {
        this.contexto = new AudioContext();
        const { contexto } = this;
        const salida = (): GainNode => {
          const ganancia = contexto.createGain();
          ganancia.connect(contexto.destination);
          return ganancia;
        };
        this.salidas = { musica: salida(), efectos: salida() };
        this.volumen(this.volumenes);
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

  efecto(efecto: Efecto): void {
    this.tocar(EFECTOS[efecto]);
  }

  private tocar(
    tonos: readonly Tono[],
    por: 'musica' | 'efectos' = 'efectos',
  ): readonly OscillatorNode[] {
    const { contexto, salidas } = this;
    if (!contexto || !salidas || contexto.state !== 'running') return [];
    return tonos.map((tono) => {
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
      oscilador.connect(ganancia).connect(salidas[por]);
      oscilador.start(inicio);
      oscilador.stop(fin);
      return oscilador;
    });
  }
}

export const sonido = new Sonido();
