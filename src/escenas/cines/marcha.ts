import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { cambiarPieza, DENSIDAD } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

const FAROLAS = [1360, 1560, 1790, 1970];
const PIE = 570;

/** Cuatro farolas de la calle levantan el pie: eran las patas de alguien que dormía en los tejados. */
export const marcha: Guion = {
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
    await tejados(cine);
  },
};

async function calle(cine: Cine): Promise<void> {
  const patas: Phaser.GameObjects.Container[] = [];
  const vecinos: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, -90, 'fondo_calle_lejos', 1.34);
    cine.poner(0, 0, 'fondo_calle');
    cine.poner(0, 0, 'calle_luces');
    for (const x of FAROLAS) {
      const pata = cine.meter(cine.add.container(x, PIE));
      const poste = cine.poner(0, 0, 'farola_poste');
      const luz = cine.poner(56, -320, 'farolillo_si');
      pata.add([poste, luz]);
      patas.push(pata);
    }
    (
      [
        [1290, 'paseante_a'],
        [1470, 'paseante_b'],
        [1680, 'paseante_c'],
        [1880, 'paseante_a'],
      ] as const
    ).forEach(([x, nombre]) => vecinos.push(cine.poner(x, 610, nombre, 1.2)));
    cine.encuadre({ x: 1640 }, { x: 1660, y: 380, zoom: 1.06 }, 9000);
  });
  await cine.decir(RELATO.marcha.farolas);
  await cine.esperar(700);
  for (let i = 0; i < 2; i++) {
    for (const pata of patas)
      cambiarPieza(pata.getAt(1) as Phaser.GameObjects.Image, 'farolillo_no');
    await cine.esperar(150);
    for (const pata of patas)
      cambiarPieza(pata.getAt(1) as Phaser.GameObjects.Image, 'farolillo_si');
    await cine.esperar(260);
  }
  // Una a una prueban a moverse...
  for (const pata of patas) {
    sonido.efecto('pasoGigante');
    cine.sacudir(200, 0.005);
    cine.tweens.add({
      targets: pata,
      y: PIE - 90,
      angle: 5,
      duration: 260,
      yoyo: true,
      ease: 'Quad.out',
    });
    for (const vecino of vecinos) {
      cine.tweens.add({ targets: vecino, y: 560, duration: 180, yoyo: true, ease: 'Quad.out' });
    }
    await cine.esperar(620);
  }
  await cine.esperar(300);
  await cine.decir(RELATO.marcha.patas);
  // ...y se van por arriba.
  for (const [i, pata] of patas.entries()) {
    sonido.efecto('despertar');
    cine.tweens.add({
      targets: pata,
      y: -120,
      x: pata.x + 120 + i * 30,
      angle: 14,
      duration: 900,
      ease: 'Back.in',
    });
    await cine.esperar(420);
    cine.sacudir(260, 0.007);
  }
  await cine.esperar(900);
}

/** Zancuda cruza los tejados a pasos gigantes y tumba una chimenea, que queda de puente. */
async function tejados(cine: Cine): Promise<void> {
  let cuerpo!: Phaser.GameObjects.Image;
  let gigante!: Phaser.GameObjects.Container;
  let chimenea!: Phaser.GameObjects.Image;
  const patas: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(320, -120, 'fondo_ciudad', 1.52);
    cine.poner(320, -120, 'ciudad_luces_a', 1.52);
    gigante = cine.meter(cine.add.container(960, 560));
    for (const x of [-96, -34, 34, 96]) {
      const pata = cine.poner(x, 130, 'farola_poste', 0.92).setAngle(x / 24);
      patas.push(pata);
    }
    cuerpo = cine.poner(0, -90, 'zcuerpo_oculto', 1.42);
    const pupilas = [
      [-36, -216],
      [8, -220],
    ].map(([x, y]) => cine.poner(x!, y!, 'pupila', 1.4));
    gigante.add([...patas, cuerpo, ...pupilas]);
    cine.poner(0, 0, 'fondo_tejados');
    cine.poner(1420, 212, 'torre_ojos');
    chimenea = cine.poner(1992, 486, 'chimenea');
    cine.encuadre({ x: 960, y: 330, zoom: 1.12 }, { x: 1600, y: 350, zoom: 1.08 }, 7600);
  });
  await cine.decir(RELATO.marcha.puente);
  // Se levanta por detrás de las casas.
  sonido.efecto('despertar');
  cine.tweens.add({ targets: gigante, y: 400, duration: 1000, ease: 'Back.out' });
  await cine.esperar(1500);
  const PASOS = 6;
  for (let i = 0; i < PASOS; i++) {
    cine.tweens.add({ targets: gigante, x: gigante.x + 178, duration: 700, ease: 'Sine.inOut' });
    cine.tweens.add({ targets: gigante, y: 356, duration: 350, yoyo: true, ease: 'Sine.out' });
    patas.forEach((pata, n) => {
      const adelante = (n + i) % 2 ? 13 : -11;
      cine.tweens.add({ targets: pata, angle: adelante, duration: 680, ease: 'Sine.inOut' });
    });
    await cine.esperar(690);
    sonido.efecto('pasoGigante');
    cine.sacudir(240, 0.006);
  }
  await cine.decir(RELATO.marcha.chimenea);
  cambiarPieza(cuerpo, 'zcuerpo_embestir').setScale(1.42 / DENSIDAD);
  sonido.efecto('porton');
  cine.tweens.add({ targets: chimenea, angle: 80, duration: 900, ease: 'Bounce.out' });
  await cine.esperar(360);
  sonido.efecto('golpeSeco');
  cine.sacudir(500, 0.009);
  for (const x of [2140, 2200, 2250]) {
    const nube = cine.poner(x, 440, 'nube', 0.6);
    cine.tweens.add({ targets: nube, y: 400, scale: 1.8 / DENSIDAD, alpha: 0, duration: 1100 });
  }
  cine.tweens.add({ targets: gigante, x: 2700, y: 380, duration: 1500, ease: 'Quad.in' });
  for (let i = 0; i < 3; i++) {
    await cine.esperar(620);
    sonido.efecto('pasoGigante');
    cine.sacudir(200, 0.004 - i * 0.001);
  }
  await cine.esperar(900);
}
