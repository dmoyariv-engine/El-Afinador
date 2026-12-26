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

const EFECTOS = {
  boton: [{ desde: 520, duracion: 0.08, volumen: 0.08 }],
  escuchar: acorde([880, 1320], 0.07, 0.35),
  acierto: acorde([523.25, 659.25], 0.08, 0.45),
  aciertoEscuchado: [{ desde: 392, duracion: 0.35, volumen: 0.12 }],
  fallo: [
    { onda: 'square', desde: 160, hasta: 120, duracion: 0.25, volumen: 0.08 },
    { onda: 'square', desde: 170, hasta: 127, duracion: 0.25, volumen: 0.08 },
  ],
  victoria: acorde([261.63, 329.63, 392, 523.25], 0.14, 1.4),
  derrota: [{ onda: 'triangle', desde: 260, hasta: 65, duracion: 1.2, volumen: 0.25 }],
} as const satisfies Record<string, readonly Tono[]>;

/** Sonido sintetizado con Web Audio. El navegador solo lo permite tras un toque. */
class Sonido {
  private contexto: AudioContext | null = null;

  /** Activa el audio con el primer toque y lo recupera si el sistema lo interrumpe (llamada, bloqueo). */
  activarConToque(): void {
    const activar = (): void => {
      if (document.hidden) return;
      this.contexto ??= new AudioContext();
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
    const contexto = this.contexto;
    if (!contexto) return;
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
      oscilador.connect(ganancia).connect(contexto.destination);
      oscilador.start(inicio);
      oscilador.stop(fin);
    }
  }
}

export const sonido = new Sonido();
