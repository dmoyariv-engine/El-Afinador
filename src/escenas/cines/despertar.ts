import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { cambiarPieza, COLOR, DENSIDAD } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

const ANCHO_CALLE = 2560;
/** La calle se enciende por tramos, casa a casa. */
const TRAMOS = [0, 410, 640, 860, 1095, 1350, 1590, 1830, ANCHO_CALLE] as const;
const FAROLAS = [560, 1220, 1790, 1970];

/** Afinada Carcoma, el barrio se enciende. Alguien lo mira desde un tejado y no se alegra. */
export const despertar: Guion = {
  grupo: 'barrio1',
  fondos: [
    'fondo_calle_lejos',
    'fondo_calle',
    'calle_luces',
    'fondo_ciudad',
    'ciudad_luces_a',
    'fondo_tejados',
  ],
  async contar(cine) {
    await calle(cine);
    await tejado(cine);
  },
};

async function calle(cine: Cine): Promise<void> {
  const luces: Phaser.GameObjects.Image[] = [];
  const farolillos: Phaser.GameObjects.Image[] = [];
  let noche!: Phaser.GameObjects.Rectangle;
  let corcho!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, -90, 'fondo_calle_lejos', 1.34);
    cine.poner(0, 0, 'fondo_calle');
    noche = cine.meter(cine.add.rectangle(ANCHO_CALLE / 2, 360, ANCHO_CALLE, 720, 0x0d0a16, 0.55));
    TRAMOS.slice(1).forEach((hasta, i) => {
      const desde = TRAMOS[i]!;
      luces.push(
        cine
          .poner(0, 0, 'calle_luces')
          .setCrop(desde * DENSIDAD, 0, (hasta - desde) * DENSIDAD, 500 * DENSIDAD)
          .setAlpha(0),
      );
    });
    corcho = cine.poner(958, 566, 'corcho');
    cine.poner(958, 566, 'barril');
    for (const x of FAROLAS) {
      cine.poner(x, 570, 'farola_poste');
      farolillos.push(cine.poner(x + 56, 250, 'farolillo_no'));
    }
    cine.encuadre({ x: 660 }, { x: 1900 }, 9000);
  });
  await cine.decir(RELATO.despertar.calle);
  await cine.esperar(500);
  sonido.concierto(2, 1);
  cine.tweens.add({ targets: noche, fillAlpha: 0, duration: 7600 });
  for (const [i, luz] of luces.entries()) {
    sonido.efecto('farol');
    cine.tweens.add({ targets: luz, alpha: 1, duration: 260 });
    // Junto a cada puerta sale un vecino dando saltos.
    const vecino = cine.poner(
      TRAMOS[i]! + 150,
      520,
      (['paseante_a', 'paseante_b', 'paseante_c'] as const)[i % 3]!,
    );
    cine.tweens.add({
      targets: vecino,
      y: 500,
      duration: 260,
      yoyo: true,
      repeat: -1,
      ease: 'Quad.out',
    });
    FAROLAS.forEach((x, n) => {
      if (x < TRAMOS[i + 1]!) cambiarPieza(farolillos[n]!, 'farolillo_si');
    });
    if (i === 3) {
      cine.tweens.add({
        targets: corcho,
        y: 500,
        duration: 300,
        yoyo: true,
        hold: 1500,
        ease: 'Back.out',
      });
    }
    await cine.esperar(900);
  }
  await cine.esperar(900);
  // Las farolas parpadean las cuatro a la vez.
  for (let i = 0; i < 2; i++) {
    for (const farolillo of farolillos) cambiarPieza(farolillo, 'farolillo_no');
    await cine.esperar(130);
    for (const farolillo of farolillos) cambiarPieza(farolillo, 'farolillo_si');
    await cine.esperar(320);
  }
  await cine.esperar(700);
}

/** La capa roja es más corta que la última vez. Desde abajo responde un aullido. */
async function tejado(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(150, -60, 'fondo_ciudad', 1.2);
    cine.poner(150, -60, 'ciudad_luces_a', 1.2);
    maestra = cine.poner(640, 288, 'maestra_corta', 0.66);
    maestra.scaleX *= -1;
    cine.poner(0, 0, 'fondo_tejados');
    cine.encuadre({ x: 720, y: 300, zoom: 1.35 }, { x: 650, y: 260, zoom: 2 }, 5600);
  });
  await cine.decir(RELATO.despertar.capa);
  await cine.esperar(1900);
  sonido.callar();
  sonido.efecto('aullido');
  cine.sacudir(1700, 0.004);
  await cine.esperar(700);
  cine.onda(640, 620, 0x6a5a8c, 14, 1900);
  await cine.decir(RELATO.despertar.queja);
  // Se vuelve hacia el ruido y se va corriendo.
  maestra.scaleX *= -1;
  await cine.esperar(800);
  const hebra = cine.poner(652, 262, 'jiron', 0.34);
  cine.tweens.add({ targets: maestra, x: 860, duration: 1500, ease: 'Quad.in' });
  cine.tweens.add({ targets: maestra, y: 420, duration: 1500, ease: 'Cubic.in' });
  cine.tweens.add({ targets: hebra, y: 286, angle: 80, duration: 1500, ease: 'Sine.out' });
  sonido.efecto('tela');
  await cine.esperar(1700);
  cine.onda(652, 286, COLOR.crema, 2, 700);
  await cine.esperar(900);
}
