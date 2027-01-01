import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { cambiarPieza, COLOR, DENSIDAD, type NombrePieza } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

const ALZADO = { x: 1230, y: 640 };
const MORADO = 0x6a5a8c;
const LOBO = { y: 1160, tamano: 1.15, sombra: 0xb0a2c4 };
const VECINOS: readonly (readonly [NombrePieza, number, number])[] = [
  ['aguadora', 820, 0.62],
  ['minero', 940, 0.8],
  ['hermano_mediano', 1060, 0.84],
  ['hermano_mayor', 1160, 0.76],
  ['hermano_pequeno', 1260, 0.92],
  ['farolero', 1380, 0.62],
  ['curtidora', 1520, 0.66],
  ['corcho', 1640, 0.84],
];

/** Cierre del segundo acto: el suelo del barrio abre los ojos y se levanta. */
export const suelo: Guion = {
  grupo: 'barrio2',
  fondos: [
    'fondo_fuelles_lejos',
    'fondo_fuelles',
    'fuelles_luces',
    'panza',
    'bostezo_alzado',
    'bostezo_suelto',
    'hueco_plaza',
    'fondo_ciudad',
    'ciudad_luces_a',
    'ciudad_luces_b',
    'ciudad_luces_c',
    'fondo_abismo',
    'lobo_cabeza',
  ],
  async contar(cine) {
    await parpados(cine);
    if (cine.partida?.bostezo === 'libre') await marcharse(cine);
    else await quedarse(cine);
    await soplo(cine);
    await abajo(cine);
    await culpa(cine);
  },
};

function montarPlaza(cine: Cine, luces: boolean): void {
  cine.meter(cine.add.rectangle(1100, 360, 3400, 1700, 0x8a6a44));
  cine.poner(0, 0, 'fondo_fuelles_lejos');
  cine.poner(1500, 0, 'fondo_fuelles_lejos');
  cine.poner(0, 0, 'fondo_fuelles');
  if (luces) cine.poner(0, 0, 'fuelles_luces');
}

/** Primero se despereza la barriga. Luego, en mitad del suelo, dos ojos. */
async function parpados(cine: Cine): Promise<void> {
  const vecinos: Phaser.GameObjects.Image[] = [];
  let panza!: Phaser.GameObjects.Image;
  const ojos: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    montarPlaza(cine, true);
    panza = cine.poner(1230, 560, 'panza');
    for (const [nombre, x, tamano] of VECINOS) vecinos.push(cine.poner(x, 512, nombre, tamano));
    for (const x of [1080, 1380])
      ojos.push(cine.poner(x, 640, 'parpado_cara_no', 0.95).setAlpha(0));
    cine.encuadre({ x: 1230, y: 380, zoom: 1.04 }, { x: 1230, y: 476, zoom: 1.5 }, 4800);
  });
  await cine.decir(RELATO.suelo.ojos);
  for (let i = 0; i < 2; i++) {
    sonido.efecto('inspira');
    cine.sacudir(700, 0.004 + i * 0.003);
    cine.tweens.add({
      targets: panza,
      scaleY: (1.6 + i * 0.5) / DENSIDAD,
      duration: 700,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    vecinos.forEach((vecino, n) => {
      cine.tweens.add({
        targets: vecino,
        y: '-=44',
        angle: n % 2 ? 8 : -8,
        duration: 340,
        delay: 160 + n * 30,
        yoyo: true,
        ease: 'Quad.out',
      });
    });
    await cine.esperar(1500);
  }
  cine.tweens.add({ targets: ojos, alpha: 1, duration: 600 });
  await cine.esperar(900);
  for (const ojo of ojos) {
    sonido.efecto('corcho');
    cambiarPieza(ojo, 'parpado_cara_si');
    cine.tweens.add({ targets: ojo, scale: 1.08 / DENSIDAD, duration: 130, yoyo: true });
    await cine.esperar(420);
  }
  // Los vecinos miran al suelo. El suelo los mira a ellos.
  sonido.efecto('despertar');
  for (const vecino of vecinos) {
    cine.tweens.add({ targets: vecino, y: '-=30', duration: 150, yoyo: true, repeat: 1 });
  }
  await cine.esperar(1200);
}

function alzar(cine: Cine, nombre: 'bostezo_alzado' | 'bostezo_suelto'): Phaser.GameObjects.Image {
  montarPlaza(cine, true);
  if (nombre === 'bostezo_suelto') cine.poner(ALZADO.x, 560, 'hueco_plaza');
  const bostezo = cine.poner(ALZADO.x, 1300, nombre);
  cine.encuadre({ x: 1230, y: 420, zoom: 1.16 }, { x: 1230, y: 330, zoom: 0.98 }, 4200);
  return bostezo;
}

async function subir(cine: Cine, bostezo: Phaser.GameObjects.Image): Promise<void> {
  sonido.efecto('granBostezo');
  cine.sacudir(1700, 0.009);
  cine.tweens.add({ targets: bostezo, y: ALZADO.y, duration: 1700, ease: 'Back.out' });
  for (let i = 0; i < 7; i++) {
    const nube = cine.poner(790 + i * 150, 600, 'nube', 0.8);
    cine.tweens.add({
      targets: nube,
      y: 520,
      scale: 2.4 / DENSIDAD,
      alpha: 0,
      delay: i * 90,
      duration: 1200,
    });
  }
  await cine.esperar(2100);
}

/** Se queda: con las casas a cuestas, es el pulmón del órgano. */
async function quedarse(cine: Cine): Promise<void> {
  let bostezo!: Phaser.GameObjects.Image;
  await cine.plano(() => (bostezo = alzar(cine, 'bostezo_alzado')));
  await cine.decir(RELATO.suelo.pulmon);
  await subir(cine, bostezo);
  sonido.concierto(2, 2);
  for (let i = 0; i < 3; i++) {
    cine.tweens.add({
      targets: bostezo,
      scaleY: 1.05 / DENSIDAD,
      duration: 480,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    cine.onda(ALZADO.x, 130, i % 2 ? COLOR.crema : COLOR.luz, 13, 1300);
    await cine.esperar(1050);
  }
}

/** Se va: saluda, y por primera vez camina hacia la luz. */
async function marcharse(cine: Cine): Promise<void> {
  let bostezo!: Phaser.GameObjects.Image;
  await cine.plano(() => (bostezo = alzar(cine, 'bostezo_suelto')));
  await subir(cine, bostezo);
  sonido.efecto('acierto');
  cine.tweens.add({ targets: bostezo, angle: 4, duration: 260, yoyo: true, repeat: 1 });
  await cine.esperar(1100);
  await cine.plano(() => {
    montarPlaza(cine, true);
    cine.poner(ALZADO.x, 560, 'hueco_plaza');
    for (const [i, [nombre, , tamano]] of VECINOS.entries()) {
      const vecino = cine.poner(800 + i * 96, 662 + (i % 2) * 10, nombre, tamano * 1.1);
      cine.tweens.add({
        targets: vecino,
        y: '-=22',
        duration: 280,
        yoyo: true,
        repeat: -1,
        delay: i * 70,
      });
    }
    const luz = cine.poner(2080, 380, 'destello', 14).setTint(0xfff0c8).setBlendMode('ADD');
    cine.tweens.add({ targets: luz, alpha: 0.7, duration: 900, yoyo: true, repeat: -1 });
    bostezo = cine.poner(1500, 560, 'bostezo_anda', 1.5);
    cine.encuadre({ x: 1200, y: 380, zoom: 1.02 }, { x: 1540, y: 400, zoom: 1.12 }, 5200);
  });
  await cine.decir(RELATO.suelo.libre);
  for (let i = 0; i < 5; i++) {
    cine.tweens.add({ targets: bostezo, x: '+=150', duration: 620, ease: 'Sine.inOut' });
    cine.tweens.add({ targets: bostezo, y: 530, angle: 3, duration: 310, yoyo: true });
    sonido.efecto('pasoGigante');
    await cine.esperar(650);
    cine.sacudir(180, 0.004);
  }
  cine.tweens.add({ targets: bostezo, alpha: 0, duration: 700 });
  sonido.efecto('bostezo');
  await cine.esperar(900);
}

/** El aire sube por toda la ciudad. */
async function soplo(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    for (const parte of ['a', 'b', 'c'] as const) cine.poner(0, 0, `ciudad_luces_${parte}`);
    for (let i = 0; i < 16; i++) {
      const aire = cine.poner(140 + ((i * 271) % 1020), 760, 'bocanada', 0.9).setAlpha(0.85);
      cine.tweens.add({
        targets: aire,
        y: -80,
        x: '+=60',
        scale: 1.8 / DENSIDAD,
        delay: i * 150,
        duration: 1700,
        ease: 'Sine.in',
      });
    }
    cine.encuadre({ x: 640, y: 460, zoom: 1.4 }, { x: 640, y: 270, zoom: 1.25 }, 4200);
  });
  await cine.decir(RELATO.suelo.aire);
  sonido.efecto('soplido');
  sonido.concierto(1, 2);
  await cine.esperar(3600);
}

/** Pero cuanto mejor suena arriba, más duele abajo. */
async function abajo(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let lechera!: Phaser.GameObjects.Image;
  let lobo!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    lobo = cine
      .poner(640, LOBO.y + 60, 'lobo_cabeza', LOBO.tamano)
      .setTint(LOBO.sombra)
      .setAlpha(0);
    cine.meter(cine.add.rectangle(640, 1010, 210, 12, 0x2a1b0e));
    maestra = cine.poner(630, 1004, 'maestra_jiron', 0.85);
    lechera = cine.poner(700, 1004, 'lechera', 0.8);
    cine.encuadre({ y: 700, zoom: 1.1 }, { y: 1060, zoom: 1.3 }, 5600);
  }, 700);
  await cine.decir(RELATO.suelo.duele);
  sonido.callar();
  // De lo oscuro asoman dos orejas y una cabeza más grande que una casa.
  cine.tweens.add({ targets: lobo, alpha: 1, y: LOBO.y, duration: 1900, ease: 'Sine.out' });
  await cine.esperar(2100);
  sonido.efecto('aullido');
  cine.sacudir(2900, 0.01);
  cine.tweens.add({
    targets: lobo,
    angle: { from: -5, to: 5 },
    duration: 240,
    yoyo: true,
    repeat: 5,
  });
  for (let i = 0; i < 6; i++) {
    cine.onda(640, LOBO.y, MORADO, 20, 1800);
    if (i === 1) {
      // Se tapa como puede con lo que le queda de capa.
      cine.tweens.add({ targets: maestra, scaleY: 0.72 / DENSIDAD, angle: -10, duration: 260 });
      sonido.efecto('tela');
    }
    await cine.esperar(480);
  }
  cine.tweens.add({ targets: maestra, scaleY: 0.85 / DENSIDAD, angle: 0, duration: 700 });
  cine.tweens.add({ targets: lobo, angle: 0, y: LOBO.y + 30, duration: 900, ease: 'Sine.inOut' });
  await cine.esperar(700);
  // Mira atrás un momento, y sigue bajando con la cena.
  maestra.setFlipX(true);
  await cine.esperar(500);
  maestra.setFlipX(false);
  cine.tweens.add({
    targets: [maestra, lechera],
    y: 1500,
    x: '+=70',
    duration: 1200,
    ease: 'Quad.in',
  });
  sonido.efecto('latido');
  await cine.esperar(1300);
}

/** Arriba, él también lo ha oído. Mira el diapasón, que es lo que hace sonar la ciudad. */
async function culpa(cine: Cine): Promise<void> {
  let afinador!: Afinador;
  await cine.plano(() => {
    montarPlaza(cine, true);
    afinador = cine.meter(new Afinador(cine, 760, 640).setScale(1.5).llevarDiapason());
    cine.meter(cine.add.rectangle(1100, 360, 3400, 1700, 0x1c1838, 0.38));
    cine.encuadre({ x: 760, y: 440, zoom: 1.4 }, { x: 770, y: 490, zoom: 1.9 }, 5200);
  });
  await cine.decir(RELATO.suelo.culpa);
  sonido.efecto('latido');
  await cine.esperar(700);
  cine.onda(770, 700, MORADO, 8, 1300);
  await afinador.hacer('susto');
  await cine.esperar(900);
  await afinador.hacer('duda');
  await cine.esperar(900);
}
