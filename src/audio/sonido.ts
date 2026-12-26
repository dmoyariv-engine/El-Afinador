/** Sonido sintetizado con Web Audio. El navegador solo lo permite tras un toque. */
export class Sonido {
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

  /** Nota de tubo de órgano: fundamental y dos armónicos con ataque suave. */
  nota(frecuencia: number, duracion = 0.9): void {
    const contexto = this.contexto;
    if (!contexto) return;
    const inicio = contexto.currentTime;
    const fin = inicio + duracion;

    const volumen = contexto.createGain();
    volumen.gain.setValueAtTime(0, inicio);
    volumen.gain.linearRampToValueAtTime(0.2, inicio + 0.05);
    volumen.gain.setValueAtTime(0.2, inicio + duracion * 0.5);
    volumen.gain.linearRampToValueAtTime(0, fin);
    volumen.connect(contexto.destination);

    for (const [armonico, nivel] of [
      [1, 1],
      [2, 0.4],
      [3, 0.2],
    ] as const) {
      const oscilador = contexto.createOscillator();
      const mezcla = contexto.createGain();
      oscilador.frequency.value = frecuencia * armonico;
      mezcla.gain.value = nivel;
      oscilador.connect(mezcla).connect(volumen);
      oscilador.start(inicio);
      oscilador.stop(fin);
    }
  }
}

export const sonido = new Sonido();
