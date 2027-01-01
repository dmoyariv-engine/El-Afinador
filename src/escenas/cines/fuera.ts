import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { COLOR, DENSIDAD } from '../../graficos/piezas';
import { Soldado } from '../../graficos/Soldado';
import { Trompeton } from '../../graficos/Trompeton';
import type { Cine, Guion } from '../Cine';

const VIENTO = 7;
/** Bocas de trompeta de la fachada, vistas de lejos. */
const BOCA = (i: number): { readonly x: number; readonly y: number } => ({
  x: 300 + i * 62,
  y: 792 + Math.sin((i / 11) * Math.PI) * 46,
});

/**
 * Llegada a La Trompetería: por primera vez se sale fuera. La ciudad es la fachada de un órgano, y alguien
 * tapa con fieltro las trompetas, una a una.
 */
export const fuera: Guion = {
  grupo: 'barrio3',
  fondos: ['fondo_fuera', 'fondo_muralla', 'fondo_patio_lejos', 'fondo_patio'],
  async contar(cine) {
    await fachada(cine);
    await tapones(cine);
    await grito(cine);
  },
};

function soplarViento(cine: Cine, y: number, alto: number): void {
  for (let i = 0; i < VIENTO; i++) {
    const racha = cine.poner(-80, y + ((i * 97) % alto), 'racha', 0.8).setAngle(80);
    racha.setAlpha(0);
    cine.tweens.add({
      targets: racha,
      x: 1380,
      alpha: { from: 0.7, to: 0.2 },
      delay: i * 260,
      duration: 1500,
      repeat: 2,
    });
  }
}

/** Una luz pequeñísima sale a la cornisa. Luego se ve lo demás. */
async function fachada(cine: Cine): Promise<void> {
  let luz!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_fuera');
    luz = cine.poner(262, 676, 'destello', 0.5).setTint(COLOR.luz).setBlendMode('ADD');
    const quien = new Afinador(cine, 262, 686).setScale(0.12);
    cine.meter(quien);
    quien.andar();
    cine.tweens.add({ targets: [quien, luz], x: '+=250', duration: 5200, ease: 'Sine.inOut' });
    cine.tweens.add({ targets: luz, alpha: 0.6, duration: 260, yoyo: true, repeat: -1 });
    cine.encuadre({ x: 330, y: 690, zoom: 4.6 }, { x: 640, y: 480, zoom: 1.02 }, 6800);
    soplarViento(cine, 420, 420);
  }, 800);
  await cine.decir(RELATO.fuera.fachada);
  sonido.efecto('soplido');
  await cine.esperar(2100);
  sonido.concierto(1, 2);
  await cine.esperar(2600);
  sonido.efecto('soplido');
  await cine.esperar(2300);
}

/** La de siempre, con la capa hecha jirones. Lo que le falta a la capa está en las trompetas. */
async function tapones(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let tapon!: Phaser.GameObjects.Image;
  let boca!: Phaser.GameObjects.Image;
  const X = [430, 640, 850] as const;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_muralla');
    X.forEach((x, i) => {
      const cual = cine.poner(x, 420, 'boca_adarve', 1.1);
      if (i < 2) cine.poner(x, 420, 'sordina_tapon', 1.1);
      else boca = cual;
    });
    maestra = cine.poner(700, 598, 'maestra_jiron', 0.92);
    tapon = cine.poner(742, 476, 'sordina_tapon', 0.62);
    cine.encuadre({ x: 600, y: 420, zoom: 1.25 }, { x: 760, y: 430, zoom: 1.6 }, 6000);
  });
  await cine.decir(RELATO.fuera.tapones);
  // La trompeta que queda sopla, y duele.
  for (let i = 0; i < 2; i++) {
    sonido.corneta(1, 0.3);
    cine.onda(X[2], 420, COLOR.crema, 5, 700);
    cine.tweens.add({ targets: boca, scale: 1.24 / DENSIDAD, duration: 90, yoyo: true });
    cine.tweens.add({ targets: maestra, angle: -6, duration: 110, yoyo: true });
    await cine.esperar(620);
  }
  sonido.efecto('aullidito');
  await cine.esperar(500);
  await cine.decir(RELATO.fuera.porque);
  cine.tweens.add({ targets: maestra, x: 790, duration: 700, ease: 'Sine.inOut' });
  cine.tweens.add({ targets: tapon, x: 832, duration: 700, ease: 'Sine.inOut' });
  await cine.esperar(720);
  sonido.efecto('tela');
  cine.tweens.add({
    targets: tapon,
    x: X[2],
    y: 420,
    scale: 1.1 / DENSIDAD,
    duration: 420,
    ease: 'Back.in',
  });
  await cine.esperar(440);
  sonido.efecto('corcho');
  cine.sacudir(140, 0.003);
  await cine.esperar(800);
  // Se mira lo que le queda de capa, y se va deprisa.
  cine.tweens.add({ targets: maestra, angle: 5, duration: 300, yoyo: true });
  await cine.esperar(700);
  maestra.setFlipX(true);
  await cine.esperar(260);
  maestra.setFlipX(false);
  cine.tweens.add({ targets: maestra, x: 1500, duration: 1900, ease: 'Sine.in' });
  await cine.esperar(1500);
}

/** En lo más alto, alguien grita a los cuatro vientos y nadie lo entiende. */
async function grito(cine: Cine): Promise<void> {
  let heraldo!: Trompeton;
  const soldados: Soldado[] = [];
  const tapones: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_patio_lejos');
    cine.poner(0, 0, 'fondo_patio');
    heraldo = cine.animar(new Trompeton(cine, 1000, 232).setScale(0.5));
    cine.meter(heraldo);
    for (let i = 0; i < 6; i++) {
      const soldado = new Soldado(cine, 400 + i * 92, 552, 0.82);
      soldados.push(soldado);
      cine.meter(soldado);
    }
    cine.encuadre({ x: 700, y: 420, zoom: 1.3 }, { x: 900, y: 260, zoom: 1.7 }, 3000);
  });
  await cine.decir(RELATO.fuera.grito);
  await cine.esperar(1700);
  heraldo.mirar('izquierda');
  await cine.esperar(500);
  await heraldo.gritar(() => {
    sonido.efecto('trompetazo');
    cine.sacudir(900, 0.011);
    for (let i = 0; i < 4; i++) cine.onda(960, 172, COLOR.crema, 9 + i * 4, 800 + i * 200);
    soldados.forEach((soldado, i) => {
      cine.tweens.add({
        targets: soldado,
        angle: i % 2 ? 14 : -14,
        duration: 130,
        yoyo: true,
        repeat: 2,
      });
    });
  });
  await cine.esperar(1000);
  // Desde fuera se ven saltar todos los tapones.
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_fuera');
    for (let i = 0; i < 12; i++) {
      const { x, y } = BOCA(i);
      tapones.push(cine.poner(x, y, 'sordina_tapon', 0.24));
    }
    cine.encuadre({ x: 640, y: 760, zoom: 1.7 }, { x: 640, y: 720, zoom: 1.5 }, 2600);
  }, 260);
  await cine.decir(RELATO.fuera.saltan);
  await cine.esperar(300);
  sonido.efecto('trompetazo');
  cine.sacudir(700, 0.008);
  tapones.forEach((tapon, i) => {
    cine.tweens.add({
      targets: tapon,
      x: tapon.x + (i - 5.5) * 46,
      y: tapon.y + 420 + ((i * 53) % 90),
      angle: (i % 2 ? 1 : -1) * 420,
      delay: i * 45,
      duration: 1100,
      ease: 'Quad.in',
    });
    cine.onda(tapon.x, tapon.y + 14, COLOR.crema, 3, 600);
  });
  await cine.esperar(700);
  sonido.efecto('aullido');
  await cine.esperar(1100);
}
