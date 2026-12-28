import type * as Phaser from 'phaser';
import type { Dibujo } from '../datos/aventura';
import { borde, DENSIDAD, pieza, type NombrePieza } from './piezas';

/** Piezas de cada dibujo, desde el centro de su hueco, y su tamaño. */
const DIBUJOS: Record<Dibujo, readonly [number, ...(readonly [NombrePieza, number, number])[]]> = {
  tela: [0.72, ['tela', 0, 56]],
  pajaro: [0.85, ['pajaro', 0, 46], ['pajaro_cabeza', 26, -30]],
  corto: [0.36, ['tubo_corto', 0, 120]],
  mediano: [0.36, ['tubo_mediano', 0, 120]],
  largo: [0.36, ['tubo_largo', 0, 120]],
  cajon: [0.95, ['cajon', 0, 0]],
  carcoma: [0.95, ['pista_inflarse', 0, 0]],
  zancuda: [0.95, ['zpista_embestir', 0, 0]],
  guardiana: [0.95, ['gpista_inflarse', 0, 0]],
  derecha: [1.1, ['salida', 0, 0]],
  izquierda: [-1.1, ['salida', 0, 0]],
  arriba: [1.1, ['salida', 0, 0]],
  abajo: [1.1, ['salida', 0, 0]],
  diapason: [0.75, ['diapason', 0, 32]],
  fuelle: [0.6, ['fuelle', 0, 0]],
  valvula: [1, ['valvula', 0, 0]],
  ondas1: [0.62, ['onda', -36, 0]],
  ondas2: [0.62, ['onda', -46, 0], ['onda', -26, 0]],
  ondas3: [0.62, ['onda', -56, 0], ['onda', -36, 0], ['onda', -16, 0]],
  jaula: [0.5, ['jaula', 0, -78], ['fuelle', 0, 34]],
  barril: [0.65, ['barril', 0, 48]],
  plato: [0.55, ['plato', 0, 24]],
  aceitera: [1, ['aceitera', 0, 4]],
  ascua: [1, ['ascua', 0, 2]],
  manivela: [1, ['manivela', -14, 14]],
  huevo: [1.3, ['huevo', 0, 2]],
  sol: [0.95, ['signo_sol', 0, 0]],
  luna: [0.95, ['signo_luna', 0, 0]],
  gota: [0.95, ['signo_gota', 0, 0]],
  estrella: [0.95, ['signo_estrella', 0, 0]],
  fuego: [0.8, ['fuego', 0, 36]],
  palanca: [0.8, ['palanca', 0, 44]],
  manometro: [0.68, ['manometro', 0, 0], ['aguja', 0, 0]],
  campana: [0.46, ['campana_luna', 0, -80]],
  mural: [0.3, ['paseante_a', -70, 40], ['paseante_b', 0, 40], ['paseante_c', 70, 40]],
  reja: [0.36, ['reja', 0, 104]],
  nido: [0.5, ['nido', 0, 24], ['huevo', 0, -4]],
  tirador: [0.7, ['registro', 0, -16]],
  fieltro: [1.1, ['jiron', 0, 0]],
  corcho: [0.62, ['corcho', 0, 50]],
  rejilla: [0.7, ['rejilla', 0, 0]],
  cesta: [0.62, ['cesta', 0, 34]],
  farola: [0.7, ['farolillo_no', 0, -26]],
  torre: [0.34, ['torre_ojos', 0, 0]],
  pesa: [0.72, ['pesa_3', 0, 34]],
  cano: [0.55, ['cano_codo', 0, 0]],
  polillas: [0.62, ['polilla_a', -22, 10], ['polilla_b', 30, -22], ['polilla_b', 34, 34]],
  bostezo: [0.36, ['nariz', 0, 46]],
  lampara: [0.36, ['quinque_si', 0, 40]],
  cuerda: [0.62, ['cesta', 0, 34]],
  carro: [0.66, ['carro', 0, 48]],
  cuna: [1, ['cuna', 0, 26]],
  cuero: [0.62, ['cuero_tendido', 0, 0]],
  vela: [0.85, ['vela', 0, -4]],
  tapon: [1, ['tapon', 0, 24]],
  farol: [0.72, ['farol', 0, 8]],
  patron: [0.85, ['patron', 0, 0]],
  parche: [0.85, ['parche', 0, 0]],
  retal: [0.85, ['retal', 0, 0]],
  rueda: [0.9, ['rueda', 0, 0]],
  aceite: [1, ['aceite', 0, 2]],
  hierro: [0.9, ['hierro', 0, 24]],
  pano: [0.75, ['pano', 0, 0]],
  cubo: [0.85, ['cubo', 0, -32]],
  oreja: [0.5, ['boton_oreja', 0, 0]],
  zancada: [0.5, ['boton_zancada', 0, 0]],
  quieto: [0.5, ['boton_quieto', 0, 0]],
  chispa: [0.5, ['boton_chispa', 0, 0]],
  aguante: [0.5, ['boton_aguante', 0, 0]],
  voz: [0.5, ['boton_voz', 0, 0]],
  corneta: [0.8, ['corneta', 0, 0]],
  molde: [0.9, ['molde', 0, 0]],
  lengueta: [1, ['lengueta', 0, 0]],
  plomada: [0.9, ['plomada', 0, 4]],
  tulipa: [1, ['tulipa', 0, 0]],
  morrion: [0.85, ['morrion', 0, 26]],
  trompeton: [0.8, ['pista_trompeton', 0, 0]],
  trompeta: [0.9, ['pista_trompeta', 0, 0]],
  sordina: [0.9, ['pista_sordina', 0, 0]],
  soldado: [0.9, ['pista_soldado', 0, 0]],
  tuba: [0.9, ['pista_tuba', 0, 0]],
  banderas: [0.9, ['pista_banderas', 0, 0]],
  horno: [0.9, ['pista_horno', 0, 0]],
  cazo: [0.9, ['pista_cazo', 0, 8]],
  espejo: [0.95, ['espejo_torre', 0, 0]],
  platillo: [0.9, ['pista_platillo', 0, 0]],
  grieta: [0.85, ['pista_grieta', 0, 0]],
  canon: [0.95, ['pista_canon', 0, 6]],
  tapa: [0.68, ['tapa_nido', 0, 0]],
  palmada: [0.5, ['boton_palmada', 0, 0]],
};

const CENTRO = { x: 30, y: -104 };
const PASO = 70;

const GIRO: { readonly [D in Dibujo]?: number } = { arriba: -90, abajo: 90 };

/** Viñeta que piensa el afinador: la única ayuda del juego, sin texto. */
export class Pensamiento {
  private globo: Phaser.GameObjects.Container | null = null;

  constructor(private readonly scene: Phaser.Scene) {}

  /** Sin dibujos, el globo vacío invita a preguntar. */
  mostrar(x: number, y: number, dibujos: readonly Dibujo[], duracion: number): void {
    this.globo?.destroy();
    // Cerca del borde derecho, el globo se abre hacia la izquierda.
    const lado = x - borde(this.scene) > 960 ? -1 : 1;
    const fondo = pieza(this.scene, 0, 0, 'pensamiento');
    fondo.scaleX *= lado;
    const paso = [PASO, PASO, PASO, PASO, 62, 50][dibujos.length] ?? 50;
    const apretado = dibujos.length > 4 ? 0.8 : 1;
    const globo = this.scene.add.container(x, y, [fondo]).setScale(0);
    dibujos.forEach((dibujo, i) => {
      const [escala, ...partes] = DIBUJOS[dibujo];
      const hueco = this.scene.add
        .container(CENTRO.x * lado + (i - (dibujos.length - 1) / 2) * paso, CENTRO.y, [
          ...partes.map(([nombre, px, py]) => pieza(this.scene, px, py, nombre)),
        ])
        // Una escala negativa refleja el dibujo.
        .setScale(escala * apretado, Math.abs(escala) * apretado)
        .setAngle(GIRO[dibujo] ?? 0);
      globo.add(hueco);
      if (i > 0) {
        const flecha = pieza(this.scene, hueco.x - paso / 2, CENTRO.y + 36, 'flecha');
        globo.add(flecha.setScale(0.8 / DENSIDAD));
      }
    });
    this.globo = globo;
    this.scene.tweens.chain({
      targets: globo,
      tweens: [
        { scale: 1, duration: 260, ease: 'Back.out' },
        { scale: 0, duration: 180, delay: duracion, ease: 'Back.in' },
      ],
    });
  }

  ocultar(): void {
    this.globo?.destroy();
    this.globo = null;
  }
}
