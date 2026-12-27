export type Azar = () => number;

/** Generador con semilla (mulberry32) para que cada simulación sea repetible. */
export function azarConSemilla(semilla: number): Azar {
  let a = semilla;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const unoDe = <T>(cosas: readonly T[], azar: Azar): T =>
  cosas[Math.floor(azar() * cosas.length)]!;

export interface Resumen {
  readonly partidas: number;
  /** Proporción de victorias, de 0 a 1. */
  readonly victorias: number;
  readonly turnosMedios: number;
  /** Temple medio que queda en las partidas ganadas. */
  readonly templeAlGanar: number;
}

interface Final {
  readonly turno: number;
  readonly temple: number;
  readonly resultado: 'enCurso' | 'victoria' | 'derrota';
}

/** Juega muchas partidas y las resume. Una partida sin acabar cuenta como no ganada. */
export function resumir(partidas: number, jugar: () => Final): Resumen {
  let victorias = 0;
  let turnos = 0;
  let temple = 0;
  for (let i = 0; i < partidas; i++) {
    const final = jugar();
    turnos += final.turno + 1;
    if (final.resultado !== 'victoria') continue;
    victorias++;
    temple += final.temple;
  }
  return {
    partidas,
    victorias: victorias / partidas,
    turnosMedios: turnos / partidas,
    templeAlGanar: victorias ? temple / victorias : 0,
  };
}
