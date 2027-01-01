import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { COLOR, DENSIDAD } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

/** Cierre del primer acto: el barrio canta, y muy abajo se abre un ojo. */
export const ojo: Guion = {
  grupo: 'barrio1',
  fondos: [
    'fondo_plaza',
    'plaza_luces',
    'fondo_ciudad',
    'ciudad_luces_a',
    'ciudad_luces_b',
    'ciudad_luces_c',
    'fondo_abismo',
    'ojo_lobo',
    'ojo_pelaje',
  ],
  async contar(cine) {
    await plaza(cine);
    await ciudad(cine);
    await bajada(cine);
    await despierta(cine);
  },
};

async function plaza(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_plaza');
    const velas = cine.poner(0, 0, 'plaza_luces').setBlendMode('ADD').setAlpha(0);
    cine.tweens.add({ targets: velas, alpha: 1, duration: 1400 });
    [330, 440, 540, 650, 760, 870, 960].forEach((x, i) => {
      const vecino = cine.poner(
        x,
        590 + (i % 2) * 30,
        (['paseante_a', 'paseante_b', 'paseante_c'] as const)[i % 3]!,
      );
      cine.tweens.add({
        targets: vecino,
        y: '-=20',
        angle: { from: -9, to: 9 },
        duration: 310,
        delay: i * 60,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.inOut',
      });
    });
    cine.poner(470, 552, 'corcho', 0.9);
    cine.encuadre({ x: 640, y: 420, zoom: 1.35 }, { zoom: 1.02 }, 5200);
  });
  await cine.decir(RELATO.ojo.fiesta);
  sonido.concierto(3, 1);
  for (let i = 0; i < 4; i++) {
    cine.onda(640, 250, i % 2 ? COLOR.crema : COLOR.luz, 12, 1500);
    await cine.esperar(1150);
  }
}

/** Las ventanas se encienden, y el sonido sigue bajando. */
async function ciudad(cine: Cine): Promise<void> {
  const luces: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    for (const parte of ['a', 'b', 'c'] as const) {
      luces.push(cine.poner(0, 0, `ciudad_luces_${parte}`).setAlpha(0));
    }
    cine.encuadre({ x: 640, y: 240, zoom: 1.4 }, { x: 640, y: 470, zoom: 1.4 }, 5600);
  });
  await cine.decir(RELATO.ojo.bajada);
  for (const luz of luces) {
    sonido.efecto('farol');
    cine.tweens.add({ targets: luz, alpha: 1, duration: 500 });
    cine.onda(640, 300, COLOR.crema, 14, 1500);
    await cine.esperar(1300);
  }
  await cine.esperar(700);
}

/** Los tubos se acaban y empieza la oscuridad. La Maestra oye la música y mira hacia abajo. */
async function bajada(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    maestra = cine.poner(560, 830, 'maestra_corta', 0.7);
    cine.meter(cine.add.rectangle(560, 838, 190, 12, 0x2a1b0e));
    cine.encuadre({ y: 370 }, { y: 1130 }, 8200);
  });
  await cine.decir(RELATO.ojo.maestra);
  for (let i = 0; i < 3; i++) {
    cine.onda(640, 200 + i * 230, [COLOR.crema, 0xa5835f, 0x6a5a8c][i]!, 12, 1900);
    await cine.esperar(1500);
  }
  sonido.callar();
  // Aprieta el diapasón contra el pecho y salta.
  cine.tweens.add({ targets: maestra, angle: -8, duration: 300, yoyo: true });
  await cine.esperar(700);
  sonido.efecto('tela');
  cine.tweens.add({ targets: maestra, x: 660, duration: 1300 });
  cine.tweens.add({ targets: maestra, y: 1500, duration: 1300, ease: 'Quad.in' });
  await cine.esperar(1100);
  sonido.efecto('latido');
  await cine.esperar(1300);
}

/** Primero solo hay pelo. Luego, el párpado. */
async function despierta(cine: Cine): Promise<void> {
  let iris!: Phaser.GameObjects.Image;
  let parpado!: Phaser.GameObjects.Image;
  let sombra!: Phaser.GameObjects.Rectangle;
  const TAMANO = 1.25;
  await cine.plano(() => {
    cine.meter(cine.add.rectangle(640, 360, 2200, 1400, 0x0a070d));
    iris = cine.poner(640, 350, 'ojo_lobo', TAMANO).setAlpha(0);
    parpado = cine.poner(640, 350 - 104 * TAMANO, 'ojo_parpado', TAMANO);
    cine.poner(640, 350, 'ojo_pelaje', TAMANO);
    sombra = cine.meter(cine.add.rectangle(640, 360, 2200, 1400, 0x060408, 0.72));
    cine.encuadre({ zoom: 1 }, { x: 640, y: 350, zoom: 1.16 }, 9000);
  }, 900);
  for (let i = 0; i < 2; i++) {
    sonido.efecto('latido');
    cine.tweens.add({ targets: parpado, y: '+=5', duration: 160, yoyo: true });
    await cine.esperar(1150);
  }
  await cine.decir(RELATO.ojo.ojo);
  sonido.efecto('latido');
  iris.setAlpha(1);
  cine.tweens.add({ targets: sombra, fillAlpha: 0.12, duration: 1500 });
  cine.tweens.add({
    targets: parpado,
    scaleY: 0.1 / DENSIDAD,
    duration: 1500,
    ease: 'Quint.inOut',
  });
  await cine.esperar(1500);
  // Busca de dónde viene la nota, y la encuentra.
  for (const x of [610, 664, 640]) {
    cine.tweens.add({ targets: iris, x, duration: 240, ease: 'Back.out' });
    await cine.esperar(640);
  }
  sonido.efecto('aullido');
  cine.sacudir(2400, 0.008);
  for (let i = 0; i < 4; i++) {
    cine.onda(640, 350, 0x6a5a8c, 24, 1500);
    await cine.esperar(420);
  }
  await cine.esperar(500);
  cine.tweens.add({ targets: parpado, scaleY: TAMANO / DENSIDAD, duration: 170 });
  await cine.esperar(900);
}
