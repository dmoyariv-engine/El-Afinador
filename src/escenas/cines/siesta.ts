import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { cambiarPieza, COLOR, DENSIDAD } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

const PANZA = { x: 1230, y: 560 };
const MORADO = 0x6a5a8c;

/**
 * Lo que Bostezo recuerda: un niño que se dormía en su barriga mientras alguien bajaba, cada noche, con
 * una lechera tapada.
 */
export const siesta: Guion = {
  grupo: 'barrio2',
  fondos: ['fondo_fuelles_lejos', 'fondo_fuelles', 'fuelles_luces', 'panza', 'fondo_pozo'],
  async contar(cine) {
    await arrullo(cine);
    await cesta(cine);
    await abajo(cine);
    await despierta(cine);
  },
};

interface Barriga {
  readonly nino: Phaser.GameObjects.Image;
  readonly panza: Phaser.GameObjects.Image;
}

/** El barrio de entonces, con las luces encendidas. */
function montarBarriga(cine: Cine): Barriga {
  cine.poner(160, 0, 'fondo_fuelles_lejos');
  cine.poner(0, 0, 'fondo_fuelles');
  cine.poner(0, 0, 'fuelles_luces');
  const panza = cine.poner(PANZA.x, PANZA.y, 'panza');
  const nino = cine.poner(1150, 486, 'nino', 1.1).setAngle(-82);
  for (const [cual, subir] of [
    [panza, { scaleY: 1.42 / DENSIDAD }],
    [nino, { y: 462 }],
  ] as const) {
    cine.tweens.add({
      targets: cual,
      ...subir,
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }
  return { nino, panza };
}

async function arrullo(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let lechera!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    montarBarriga(cine);
    maestra = cine.poner(1300, 512, 'maestra', 0.9).setFlipX(true);
    lechera = cine.poner(1370, 514, 'lechera', 0.8);
    // Color de recuerdo.
    cine.meter(cine.add.rectangle(1230, 360, 1800, 900, 0xffb060, 0.13));
    cine.encuadre({ x: 1230, y: 430, zoom: 1.9 }, { x: 1230, y: 400, zoom: 1.6 }, 6400);
  }, 800);
  await cine.decir(RELATO.siesta.nana);
  sonido.nana();
  await cine.esperar(1700);
  sonido.efecto('espira');
  // Le sube la manta que no tiene y se asegura de que duerme.
  cine.tweens.add({ targets: maestra, x: 1236, angle: -9, duration: 900, ease: 'Sine.inOut' });
  await cine.esperar(1500);
  cine.onda(1160, 450, COLOR.crema, 3, 900);
  await cine.esperar(700);
  cine.tweens.add({ targets: maestra, x: 1310, angle: 0, duration: 700, ease: 'Sine.inOut' });
  await cine.esperar(760);
  maestra.setFlipX(false);
  sonido.efecto('golpeSeco');
  cine.tweens.add({ targets: lechera, y: 500, duration: 200 });
  cine.tweens.add({ targets: [maestra, lechera], x: '+=420', duration: 2200, ease: 'Sine.in' });
  await cine.esperar(1900);
}

/** Baja a oscuras, más abajo de donde nadie quiere mirar. */
async function cesta(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_pozo');
    const cuerda = cine.add.rectangle(0, -150, 6, 1200, 0x9a7a48).setOrigin(0.5, 1);
    const bajada = cine.add.container(640, 200, [
      cuerda,
      cine.poner(-10, -30, 'maestra', 0.86),
      cine.poner(40, -26, 'lechera', 0.6),
      cine.poner(0, 0, 'cesta', 1.05),
    ]);
    cine.meter(bajada);
    cine.tweens.add({ targets: bajada, y: 760, duration: 3600, ease: 'Sine.in' });
    const sombra = cine.meter(cine.add.rectangle(640, 360, 1800, 900, 0x0a0710, 0.1));
    cine.tweens.add({ targets: sombra, fillAlpha: 0.86, duration: 3600 });
    cine.encuadre({ y: 330, zoom: 1.15 }, { y: 400, zoom: 1.3 }, 3800);
  });
  await cine.decir(RELATO.siesta.cesta);
  sonido.efecto('valvula');
  await cine.esperar(2300);
  sonido.efecto('aullidito');
  cine.onda(640, 640, MORADO, 5, 1100);
  await cine.esperar(1300);
}

/** Al fondo había alguien muy pequeño, y muerto de hambre. */
async function abajo(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let lechera!: Phaser.GameObjects.Image;
  let cuenco!: Phaser.GameObjects.Image;
  let cachorro!: Phaser.GameObjects.Image;
  let sombra!: Phaser.GameObjects.Image;
  const TAMANO = 1.05;
  await cine.plano(() => {
    cine.meter(cine.add.rectangle(640, 360, 2000, 1200, 0x15101c));
    cine.meter(cine.add.rectangle(640, 660, 2000, 200, 0x0d0911));
    const vela = cine.poner(500, 420, 'destello', 7).setTint(COLOR.luz).setBlendMode('ADD');
    vela.setAlpha(0.42);
    cine.tweens.add({ targets: vela, alpha: 0.32, duration: 230, yoyo: true, repeat: -1 });
    // En la pared, su sombra ya es más grande que él.
    sombra = cine.poner(900, 640, 'cachorro_no', 1.4).setTint(0x000000).setAlpha(0);
    cine.poner(330, 566, 'vela', 0.8);
    maestra = cine.poner(450, 566, 'maestra', 1.25);
    lechera = cine.poner(560, 566, 'lechera', 1.05);
    cachorro = cine.poner(980, 566, 'cachorro_si', TAMANO).setTint(0x2c2436).setAlpha(0);
    cuenco = cine.poner(672, 574, 'cuenco_no', 1.1);
    cine.encuadre({ x: 640, y: 400, zoom: 1.12 }, { x: 680, y: 420, zoom: 1.32 }, 9500);
  });
  await cine.decir(RELATO.siesta.cachorro);
  await cine.esperar(500);
  cine.tweens.add({ targets: lechera, x: 624, y: 506, angle: 62, duration: 600 });
  await cine.esperar(620);
  sonido.efecto('agua');
  cambiarPieza(cuenco, 'cuenco_si');
  await cine.esperar(600);
  cine.tweens.add({ targets: lechera, x: 560, y: 566, angle: 0, duration: 500 });
  await cine.esperar(500);
  sonido.efecto('aullidito');
  cine.onda(980, 480, MORADO, 4, 900);
  cine.tweens.add({ targets: cachorro, alpha: 1, duration: 700 });
  await cine.esperar(1200);
  // Se acerca a saltitos.
  for (const x of [900, 830, 776]) {
    cine.tweens.add({ targets: cachorro, x, duration: 260 });
    cine.tweens.add({ targets: cachorro, y: 552, duration: 130, yoyo: true, ease: 'Quad.out' });
    sonido.efecto('boton');
    await cine.esperar(360);
  }
  cachorro.setTint(0xb9a8c8);
  await cine.esperar(300);
  cambiarPieza(cachorro, 'cachorro_no');
  cambiarPieza(cuenco, 'cuenco_no');
  sonido.efecto('agua');
  cine.tweens.add({ targets: maestra, angle: 9, x: 500, duration: 600, ease: 'Sine.inOut' });
  await cine.esperar(1100);
  await cine.decir(RELATO.siesta.crece);
  // ...y la sombra crece, y crece.
  sonido.efecto('latido');
  cine.tweens.add({
    targets: sombra,
    alpha: 0.62,
    scale: 4.6 / DENSIDAD,
    y: 860,
    duration: 2600,
    ease: 'Sine.in',
  });
  await cine.esperar(1500);
  sonido.efecto('latido');
  await cine.esperar(1500);
}

/** El niño oye algo debajo y abre un ojo. Ella no está. */
async function despierta(cine: Cine): Promise<void> {
  let nino!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    ({ nino } = montarBarriga(cine));
    cine.meter(cine.add.rectangle(1230, 360, 1800, 900, 0x1c1838, 0.42));
    cine.encuadre({ x: 1180, y: 400, zoom: 1.6 }, { x: 1160, y: 440, zoom: 1.95 }, 5200);
  });
  await cine.decir(RELATO.siesta.noche);
  await cine.esperar(900);
  sonido.efecto('aullidito');
  cine.onda(1180, 640, MORADO, 9, 1500);
  await cine.esperar(700);
  cine.tweens.killTweensOf(nino);
  cine.tweens.add({ targets: nino, angle: 0, y: 482, duration: 320, ease: 'Back.out' });
  await cine.esperar(900);
  // Mira a un lado, mira al otro.
  nino.setFlipX(true);
  await cine.esperar(800);
  nino.setFlipX(false);
  await cine.esperar(600);
  sonido.efecto('aullido');
  cine.sacudir(900, 0.004);
  cine.onda(1180, 660, MORADO, 16, 1700);
  await cine.esperar(1500);
}
