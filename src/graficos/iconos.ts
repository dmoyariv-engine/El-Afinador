import type * as Phaser from 'phaser';
import type { Respuesta } from '../datos/gestos';
import { COLOR } from './paleta';
import { puntos } from './puntos';

export type Icono = Respuesta | 'escuchar' | 'jugar' | 'repetir';
type Trazo = (g: Phaser.GameObjects.Graphics) => void;

/** Iconos centrados en (0, 0) que caben en un cuadrado de unas 90 unidades. */
const TRAZOS: Record<Icono, Trazo> = {
  // Mazo.
  golpear: (g) => {
    g.lineBetween(-28, 34, 10, -10);
    g.fillPoints(puntos([-14, -22], [8, -40], [38, -4], [16, 14]), true);
  },
  // Cuerda estirada desde los dos extremos.
  tensar: (g) => {
    g.strokePoints(
      puntos([-28, 0], [-18, 14], [-11, -14], [-4, 14], [4, -14], [11, 14], [18, -14], [28, 0]),
    );
    g.fillTriangle(-46, 0, -28, -15, -28, 15).fillTriangle(46, 0, 28, -15, 28, 15);
  },
  // Trompetilla tachada.
  silenciar: (g) => {
    g.fillPoints(puntos([-38, -11], [-22, -11], [4, -31], [4, 31], [-22, 11], [-38, 11]), true);
    g.lineBetween(16, -13, 40, 13).lineBetween(40, -13, 16, 13);
  },
  // Palanca del escenario.
  usarEscenario: (g) => {
    g.fillRoundedRect(-34, 22, 68, 15, 4);
    g.lineBetween(0, 24, 20, -20);
    g.fillCircle(22, -26, 12);
    g.beginPath().arc(0, 24, 46, Math.PI * 1.12, Math.PI * 1.45).strokePath();
    g.fillTriangle(-46, 18, -58, -2, -32, 2);
  },
  // Oreja.
  escuchar: (g) => {
    g.beginPath().arc(0, -12, 27, Math.PI * 0.95, Math.PI * 2.2).strokePath();
    g.lineBetween(22, 4, 7, 24);
    g.beginPath().arc(-4, 24, 11, 0, Math.PI * 0.9).strokePath();
    g.beginPath().arc(0, -10, 11, Math.PI, Math.PI * 2.4).strokePath();
  },
  jugar: (g) => {
    g.fillTriangle(-20, -32, -20, 32, 34, 0);
  },
  repetir: (g) => {
    g.beginPath().arc(0, 0, 30, Math.PI * 0.1, Math.PI * 1.65).strokePath();
    g.fillTriangle(10, -46, 36, -26, 8, -10);
  },
};

export function dibujarIcono(g: Phaser.GameObjects.Graphics, icono: Icono): void {
  g.fillStyle(COLOR.crema).lineStyle(7, COLOR.crema);
  TRAZOS[icono](g);
}
