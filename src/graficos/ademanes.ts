import type * as Phaser from 'phaser';
import type { Efecto } from '../audio/sonido';
import type { Habilidad } from '../datos/habilidades';
import type { NombrePieza } from './piezas';

export type Cara =
  | 'normal'
  | 'parpado'
  | 'arriba'
  | 'atras'
  | 'feliz'
  | 'asombro'
  | 'harto'
  | 'bosteza'
  | 'peste'
  | 'sopla';

export type Mano = 'cadera' | 'alta' | 'cara';

/** Partes que se mueven en un ademán. En reposo, todas están a 0. */
export interface Partes {
  readonly figura: Phaser.GameObjects.Container;
  readonly cuello: Phaser.GameObjects.Container;
  /** Con sus chapas. */
  readonly gorro: Phaser.GameObjects.Container;
  /** El brazo del mazo. */
  readonly hombro: Phaser.GameObjects.Container;
  /** El otro brazo. */
  readonly mano: Phaser.GameObjects.Image;
  readonly bufanda: Phaser.GameObjects.Container;
  readonly pie: Phaser.GameObjects.Image;
  readonly otroPie: Phaser.GameObjects.Image;
}

interface Postura {
  readonly x?: number;
  readonly y?: number;
  readonly angle?: number;
  readonly scaleX?: number;
  readonly scaleY?: number;
}

/** Lo que un ademán puede hacer. Si algo lo interrumpe, sus esperas no terminan nunca. */
export interface Cuerpo {
  readonly partes: Partes;
  llevar(parte: keyof Partes, postura: Postura, ms: number, ease?: string): Promise<void>;
  /** Va y vuelve varias veces. */
  menear(parte: keyof Partes, postura: Postura, ms: number, veces: number): Promise<void>;
  esperar(ms: number): Promise<void>;
  poner(cara: Cara, mano?: Mano): void;
  /** Suelta una pieza que se aleja y se desvanece. Coordenadas desde las botas. */
  soltar(
    nombre: NombrePieza,
    x: number,
    y: number,
    hacia: readonly [number, number],
    tamano?: number,
  ): void;
  sonar(efecto: Efecto): void;
}

const notas = async (yo: Cuerpo, cuantas: number): Promise<void> => {
  for (let i = 0; i < cuantas; i++) {
    yo.soltar(i % 2 ? 'nota_b' : 'nota_a', 34, -104, [26 + i * 12, -70 - (i % 2) * 24], 0.8);
    void yo.menear('cuello', { angle: i % 2 ? 7 : -7 }, 140, 1);
    await yo.esperar(300);
  }
};

/** Lo que hace el afinador por su cuenta, y cómo reacciona a lo que tiene cerca. */
export const ADEMANES = {
  /** Se recoloca el gorro. */
  async gorro(yo) {
    yo.poner('arriba', 'alta');
    await yo.llevar('gorro', { y: -11, angle: -10 }, 190, 'Back.out');
    await yo.llevar('gorro', { angle: 9 }, 170);
    await yo.llevar('gorro', { angle: -6 }, 150);
    void yo.llevar('gorro', { angle: 0 }, 90);
    await yo.llevar('gorro', { y: 4 }, 90, 'Quad.in');
    yo.sonar('toque');
    await yo.llevar('gorro', { y: 0 }, 140, 'Back.out');
    yo.poner('feliz');
    await yo.esperar(620);
  },
  /** Mira el mazo de cerca, le da unos toquecitos y le sopla el polvo. */
  async mazo(yo) {
    void yo.llevar('cuello', { angle: 7 }, 320);
    await yo.llevar('hombro', { angle: -34 }, 340, 'Sine.out');
    await yo.esperar(420);
    yo.poner('normal', 'cara');
    for (let i = 0; i < 2; i++) {
      yo.sonar('toque');
      void yo.menear('mano', { angle: -9 }, 70, 1);
      await yo.menear('hombro', { angle: -29 }, 80, 1);
      await yo.esperar(170);
    }
    yo.poner('asombro');
    await yo.esperar(420);
    yo.poner('sopla');
    yo.sonar('suspiro');
    for (let i = 0; i < 3; i++) yo.soltar('nube', 44, -128, [30 + i * 16, -16 - i * 9], 0.34);
    await yo.menear('hombro', { angle: -39 }, 110, 1);
    await yo.esperar(260);
    yo.poner('feliz');
    void yo.llevar('cuello', { angle: 0 }, 260);
    await yo.llevar('hombro', { angle: 0 }, 300, 'Back.out');
    await yo.esperar(300);
  },
  /** Mira a los lados y hacia arriba. */
  async mirar(yo) {
    yo.poner('atras');
    await yo.esperar(520);
    await yo.llevar('cuello', { scaleX: -1 }, 130);
    yo.poner('normal');
    await yo.esperar(760);
    await yo.llevar('cuello', { scaleX: 1 }, 130);
    yo.poner('arriba');
    await yo.llevar('cuello', { angle: -13 }, 260);
    await yo.esperar(820);
    await yo.llevar('cuello', { angle: 0 }, 200);
  },
  async rascarse(yo) {
    yo.poner('arriba', 'alta');
    void yo.llevar('cuello', { angle: 8 }, 200);
    await yo.esperar(220);
    void yo.menear('gorro', { angle: 5, y: -4 }, 75, 7);
    await yo.menear('mano', { angle: 9 }, 75, 7);
    yo.poner('harto');
    await yo.llevar('cuello', { angle: 0 }, 220);
    await yo.esperar(420);
  },
  /** Silba la melodía del mural llevando el ritmo con el pie. */
  async silbar(yo) {
    yo.poner('sopla');
    yo.sonar('silbido');
    void yo.menear('pie', { angle: -20 }, 150, 5);
    await notas(yo, 5);
    yo.poner('feliz');
    await yo.esperar(500);
  },
  /** Golpea el suelo con el pie, mira a quien juega y suspira. */
  async impaciente(yo) {
    yo.poner('harto');
    for (let i = 0; i < 2; i++) {
      for (let golpe = 0; golpe < 4; golpe++) {
        yo.sonar('toque');
        await yo.menear('pie', { angle: -24 }, 95, 1);
      }
      await yo.esperar(320);
    }
    void yo.llevar('figura', { scaleY: 1.04 }, 320);
    await yo.llevar('cuello', { angle: -9 }, 320);
    yo.poner('sopla');
    yo.sonar('suspiro');
    yo.soltar('nube', 32, -92, [46, 8], 0.4);
    void yo.llevar('cuello', { angle: 8 }, 300);
    await yo.llevar('figura', { scaleY: 0.96 }, 300);
    yo.poner('harto');
    await yo.esperar(620);
    await yo.llevar('figura', { scaleY: 1 }, 200);
  },
  async bostezo(yo) {
    yo.poner('bosteza', 'alta');
    yo.sonar('bostezo');
    void yo.llevar('hombro', { angle: -30 }, 520);
    void yo.llevar('cuello', { angle: -12 }, 520);
    await yo.llevar('figura', { scaleY: 1.07 }, 520, 'Sine.inOut');
    await yo.esperar(520);
    yo.poner('parpado');
    void yo.llevar('hombro', { angle: 0 }, 320);
    void yo.llevar('cuello', { angle: 9 }, 420);
    await yo.llevar('figura', { scaleY: 0.97 }, 320);
    await yo.esperar(360);
    yo.poner('asombro');
    await yo.menear('cuello', { angle: -7 }, 70, 3);
    await yo.llevar('figura', { scaleY: 1 }, 120);
  },
  /** Se sienta en la caja y balancea los pies hasta que haya algo que hacer. */
  async sentarse(yo) {
    yo.poner('atras');
    await yo.esperar(360);
    void yo.llevar('pie', { angle: -74 }, 240);
    void yo.llevar('otroPie', { angle: -62 }, 240);
    await yo.llevar('figura', { x: -56, y: -40 }, 260, 'Back.out');
    yo.sonar('toque');
    for (let vuelta = 0; ; vuelta++) {
      yo.poner(vuelta % 3 === 1 ? 'arriba' : 'normal');
      void yo.menear('pie', { angle: -40 }, 420, 3);
      await yo.menear('otroPie', { angle: -88 }, 420, 3);
      if (vuelta % 3 !== 2) continue;
      yo.poner('sopla');
      yo.sonar('silbido');
      await notas(yo, 5);
    }
  },

  /** Se seca la frente y se abanica. */
  async calor(yo) {
    yo.poner('harto', 'alta');
    void yo.llevar('bufanda', { angle: -24 }, 300);
    for (let i = 0; i < 3; i++) {
      yo.soltar('gotita', 26, -112, [26 + i * 8, 34 - i * 10], 0.8);
      await yo.menear('mano', { angle: 13 }, 170, 1);
    }
    yo.poner('sopla');
    yo.sonar('suspiro');
    yo.soltar('nube', 32, -92, [44, -14], 0.36);
    await yo.menear('cuello', { angle: 9 }, 260, 1);
  },
  async frio(yo) {
    yo.poner('parpado', 'cara');
    void yo.menear('figura', { x: 2.5 }, 45, 16);
    await yo.esperar(500);
    yo.soltar('nube', 32, -92, [36, -22], 0.3);
    await yo.esperar(700);
    yo.poner('asombro', 'cara');
    yo.soltar('nube', 32, -92, [40, -28], 0.3);
    await yo.esperar(420);
  },
  /** Algo huele muy mal. */
  async peste(yo) {
    yo.poner('peste', 'cara');
    await yo.llevar('figura', { angle: -8 }, 240, 'Back.out');
    await yo.menear('cuello', { angle: 10 }, 110, 4);
    await yo.esperar(520);
    await yo.llevar('figura', { angle: 0 }, 260);
  },
  /** Una racha casi se le lleva el gorro. */
  async viento(yo) {
    yo.sonar('viento');
    yo.poner('parpado', 'alta');
    void yo.llevar('bufanda', { angle: 22 }, 200);
    void yo.menear('bufanda', { angle: 34 }, 90, 9);
    void yo.menear('gorro', { angle: -9, y: -5 }, 80, 9);
    await yo.llevar('figura', { angle: -10 }, 260, 'Sine.out');
    await yo.esperar(1300);
    yo.poner('normal');
    await yo.llevar('figura', { angle: 0 }, 300, 'Back.out');
    void yo.llevar('gorro', { angle: 0, y: 0 }, 120);
    await yo.llevar('bufanda', { angle: 0 }, 300);
  },
  /** Se asoma, pierde el equilibrio y se echa atrás. */
  async vertigo(yo) {
    await yo.llevar('figura', { angle: 11 }, 380);
    yo.poner('asombro', 'alta');
    void yo.menear('hombro', { angle: -80 }, 110, 4);
    void yo.menear('mano', { angle: -30 }, 110, 4);
    await yo.menear('figura', { angle: 17 }, 130, 3);
    await yo.llevar('figura', { angle: -13 }, 200, 'Back.out');
    await yo.esperar(260);
    yo.poner('sopla');
    yo.sonar('suspiro');
    await yo.llevar('figura', { angle: 0 }, 240);
    await yo.esperar(260);
  },
  async susto(yo) {
    yo.poner('asombro');
    yo.sonar('toque');
    void yo.menear('gorro', { y: -34, angle: 14 }, 190, 1);
    await yo.menear('figura', { y: -20 }, 130, 1);
    await yo.menear('figura', { x: 2 }, 45, 6);
    await yo.esperar(360);
  },
  async estornudo(yo) {
    yo.poner('arriba');
    await yo.llevar('cuello', { angle: -9 }, 260);
    await yo.esperar(160);
    yo.poner('bosteza');
    await yo.llevar('cuello', { angle: -18 }, 260);
    await yo.esperar(240);
    yo.poner('parpado', 'cara');
    yo.sonar('estornudo');
    for (let i = 0; i < 3; i++) yo.soltar('nube', 38, -96, [60 + i * 18, 26 - i * 16], 0.4);
    void yo.menear('gorro', { y: -24 }, 130, 1);
    void yo.llevar('figura', { angle: 12 }, 80);
    await yo.llevar('cuello', { angle: 16 }, 80);
    await yo.esperar(260);
    void yo.llevar('figura', { angle: 0 }, 240);
    await yo.llevar('cuello', { angle: 0 }, 240);
    yo.poner('harto');
    await yo.esperar(420);
  },
  /** Le cae una gota en el gorro. */
  async gota(yo) {
    yo.soltar('gotita', 0, -300, [0, 124], 1.2);
    await yo.esperar(430);
    yo.sonar('goteo');
    void yo.menear('gorro', { y: 6 }, 60, 1);
    yo.poner('asombro');
    await yo.esperar(260);
    yo.poner('arriba');
    await yo.llevar('cuello', { angle: -13 }, 200);
    await yo.esperar(520);
    yo.poner('harto');
    for (const lado of [-1, 1]) yo.soltar('gotita', lado * 14, -150, [lado * 46, 30], 0.7);
    await yo.menear('cuello', { angle: 12 }, 60, 3);
    await yo.llevar('cuello', { angle: 0 }, 120);
  },
  async saludo(yo) {
    yo.poner('feliz', 'alta');
    await yo.menear('mano', { angle: -22 }, 130, 4);
    await yo.esperar(200);
  },
  /** Se quita el gorro y se inclina. */
  async reverencia(yo) {
    yo.poner('normal', 'alta');
    await yo.esperar(160);
    void yo.llevar('mano', { angle: -26 }, 260);
    await yo.llevar('gorro', { x: -26, y: -16, angle: -34 }, 280, 'Back.out');
    yo.poner('parpado', 'alta');
    void yo.llevar('cuello', { angle: 10 }, 320);
    await yo.llevar('figura', { angle: 13 }, 320);
    await yo.esperar(760);
    void yo.llevar('cuello', { angle: 0 }, 280);
    await yo.llevar('figura', { angle: 0 }, 280);
    void yo.llevar('mano', { angle: 0 }, 220);
    await yo.llevar('gorro', { x: 0, y: 0, angle: 0 }, 240, 'Back.out');
    yo.sonar('toque');
    yo.poner('feliz');
    await yo.esperar(420);
  },
  /** Pega la oreja a algo. */
  async escucha(yo) {
    yo.poner('parpado', 'cara');
    void yo.llevar('cuello', { x: 9, angle: 17 }, 240);
    await yo.llevar('figura', { x: 8, angle: 9 }, 240);
    await yo.esperar(900);
  },
  /** Ni respira. */
  async estatua(yo) {
    yo.poner('asombro', 'alta');
    void yo.llevar('hombro', { angle: -34 }, 110, 'Back.out');
    await yo.llevar('figura', { angle: -7, scaleY: 1.04 }, 110, 'Back.out');
    await yo.esperar(1500);
    yo.poner('sopla');
    await yo.llevar('figura', { angle: 0, scaleY: 1 }, 260);
  },
  /** Chasca los dedos y salta una chispa. */
  async chispazo(yo) {
    yo.poner('atras', 'alta');
    await yo.llevar('mano', { angle: -30 }, 150);
    yo.sonar('chispa');
    void yo.llevar('mano', { angle: 24 }, 90, 'Quad.in');
    for (const [dx, dy] of [
      [-26, -52],
      [6, -70],
      [34, -44],
    ] as const) {
      yo.soltar('destello', -8, -112, [dx, dy], 0.4);
    }
    yo.poner('feliz', 'alta');
    await yo.esperar(520);
  },
  /** Se llena de aire y no lo suelta. */
  async aguanta(yo) {
    yo.poner('sopla', 'cara');
    await yo.llevar('cuello', { scaleX: 1.16, scaleY: 1.12 }, 260, 'Back.out');
    await yo.menear('cuello', { angle: 3 }, 60, 14);
    yo.poner('harto');
    yo.soltar('vapor', 22, -96, [70, -14], 1);
    yo.sonar('suspiro');
    await yo.llevar('cuello', { scaleX: 1, scaleY: 1 }, 220);
  },
  /** Con las manos alrededor de la boca, llama a voces. */
  async pregona(yo) {
    yo.poner('atras', 'cara');
    await yo.llevar('cuello', { x: -4, angle: -9 }, 240);
    yo.poner('sopla', 'cara');
    yo.sonar('trompetazo');
    void yo.llevar('cuello', { x: 9, angle: 8, scaleX: 1.08 }, 110, 'Back.out');
    for (const [dx, dy] of [
      [96, -34],
      [116, 0],
      [96, 30],
    ] as const) {
      yo.soltar('onda', 30, -96, [dx, dy], 0.5);
    }
    await yo.esperar(620);
    await yo.llevar('cuello', { x: 0, angle: 0, scaleX: 1 }, 220);
  },
  /** Algo se ha quejado bajo sus pies: baja la vista y espera, por si vuelve. */
  async abajo(yo) {
    yo.poner('asombro');
    await yo.menear('figura', { x: 2 }, 45, 5);
    await yo.llevar('cuello', { x: 4, y: 5, angle: 24 }, 280);
    await yo.esperar(620);
    yo.poner('atras');
    await yo.llevar('cuello', { x: -3, y: 4, angle: 14 }, 220);
    await yo.esperar(520);
    yo.poner('normal');
    await yo.llevar('cuello', { x: 0, y: 0, angle: 0 }, 260);
  },
  /** Mira abajo, mira el mazo y lo baja despacio: puede que sea cosa suya. */
  async pesar(yo) {
    yo.poner('asombro');
    await yo.llevar('cuello', { x: 4, y: 5, angle: 24 }, 300);
    await yo.esperar(700);
    void yo.llevar('cuello', { x: 0, y: 0, angle: 6 }, 300);
    await yo.llevar('hombro', { angle: -34 }, 380, 'Sine.out');
    yo.poner('normal');
    await yo.esperar(900);
    yo.poner('parpado');
    void yo.llevar('cuello', { x: 2, y: 6, angle: 18 }, 700);
    await yo.llevar('hombro', { angle: 34 }, 760);
    await yo.esperar(620);
    void yo.llevar('cuello', { x: 0, y: 0, angle: 0 }, 300);
    await yo.llevar('hombro', { angle: 0 }, 300);
  },
  /** Levanta el mazo, no se atreve y lo esconde detrás. */
  async duda(yo) {
    yo.poner('normal');
    await yo.llevar('hombro', { angle: -62 }, 300, 'Back.out');
    await yo.esperar(260);
    yo.poner('atras');
    await yo.menear('hombro', { angle: -50 }, 90, 3);
    void yo.llevar('cuello', { angle: 12 }, 300);
    await yo.llevar('hombro', { x: -14, angle: 46 }, 420);
    yo.poner('parpado');
    await yo.esperar(700);
    void yo.llevar('cuello', { angle: 0 }, 260);
    await yo.llevar('hombro', { x: 0, angle: 0 }, 260);
  },
  /** Se encoge de hombros: por ahí no hay nada que hacer. */
  async ni(yo) {
    yo.poner('harto');
    await yo.menear('figura', { y: -5, scaleY: 1.05 }, 130, 2);
    await yo.menear('cuello', { angle: 10 }, 110, 2);
    await yo.esperar(150);
  },
  async asombro(yo) {
    yo.poner('asombro');
    await yo.llevar('cuello', { x: 5, angle: 6 }, 200, 'Back.out');
    await yo.esperar(760);
    yo.poner('feliz');
    await yo.llevar('cuello', { x: 0, angle: 0 }, 220);
    await yo.esperar(320);
  },
} as const satisfies Record<string, (yo: Cuerpo) => Promise<void>>;

export type Ademan = keyof typeof ADEMANES;

/** Los que se reparten cuando no pasa nada, de menos a más aburrido. */
const RATO: readonly Ademan[] = ['gorro', 'mazo', 'mirar', 'rascarse', 'silbar'];
const HARTO: readonly Ademan[] = ['impaciente', 'gorro', 'bostezo', 'mazo'];
const HARTO_TRAS = 20000;
const SENTADO_TRAS = 42000;

/** Qué hace tras un rato parado, sin repetir lo último. */
export function elegirAdeman(
  quieto: number,
  ultimo: Ademan | null,
  conMazo: boolean,
  azar = Math.random(),
): Ademan {
  if (quieto > SENTADO_TRAS) return 'sentarse';
  const posibles = (quieto > HARTO_TRAS ? HARTO : RATO).filter(
    (a) => a !== ultimo && (conMazo || a !== 'mazo'),
  );
  return posibles[Math.floor(azar * posibles.length)]!;
}

/** Cómo se hace cada cosa aprendida. La zancada no es un gesto: es un salto. */
export const GESTO_DE: Record<Exclude<Habilidad, 'zancada'>, Ademan> = {
  oreja: 'escucha',
  quieto: 'estatua',
  chispa: 'chispazo',
  aguante: 'aguanta',
  voz: 'pregona',
};
