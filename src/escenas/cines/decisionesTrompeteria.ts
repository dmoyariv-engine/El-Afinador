import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import type { Desenlace, Opcion } from '../../datos/aventura';
import { textoDe } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { COLOR, DENSIDAD } from '../../graficos/piezas';
import { Soldado } from '../../graficos/Soldado';
import { Trompeton } from '../../graficos/Trompeton';
import type { Cine, Guion } from '../Cine';

const HORNO = { x: 198, y: 462 };
const CANONES = [946, 1086] as const;
const HORCA = { x: 1204, y: 518 };
const LOSA_Y = 546;
const CAMINO = 606;
const MORADO = 0x6a5a8c;
const PARTES = ['a', 'b', 'c'] as const;

/** Lo que provoca cada decisión del tercer barrio. */
export const decisionesTrompeteria: Record<Desenlace<'metal' | 'trompeton'>, Guion> = {
  metal_canones: {
    grupo: 'barrio3',
    fondos: ['fondo_fundicion', 'fondo_patio_lejos', 'fondo_patio'],
    contar: (cine) => fundir(cine, 'canones'),
  },
  metal_campana: {
    grupo: 'barrio3',
    fondos: ['fondo_fundicion', 'fondo_patio_lejos', 'fondo_patio'],
    contar: (cine) => fundir(cine, 'campana'),
  },
  trompeton_seQueda: {
    grupo: 'barrio3',
    fondos: ['fondo_bastion', 'fondo_ciudad', 'ciudad_luces_a', 'ciudad_luces_b', 'ciudad_luces_c'],
    contar: (cine) => manana(cine, 'seQueda'),
  },
  trompeton_acompana: {
    grupo: 'barrio3',
    fondos: ['fondo_bastion', 'fondo_ciudad', 'ciudad_luces_a'],
    contar: (cine) => manana(cine, 'acompana'),
  },
};

/** El metal cae al horno. En el patio queda el hueco, y lo que sale en él. */
async function fundir(cine: Cine, cual: Opcion<'metal'>): Promise<void> {
  const [pasa, patio] = textoDe('metal', cual).pasa;
  const llamas: Phaser.GameObjects.Image[] = [];
  let luz!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_fundicion');
    luz = cine.poner(HORNO.x, HORNO.y - 60, 'destello', 4.4).setTint(0xff9a3c);
    luz.setBlendMode('ADD').setAlpha(0.7);
    for (const [i, dx] of [-34, 0, 34].entries()) {
      const llama = cine.poner(HORNO.x + dx, HORNO.y, 'fuego', [1.1, 1.5, 1.2][i]!);
      cine.tweens.add({
        targets: llama,
        scaleY: '*=1.25',
        duration: 150 + i * 40,
        yoyo: true,
        repeat: -1,
      });
      llamas.push(llama);
    }
    const afinador = cine.meter(new Afinador(cine, 520, CAMINO).setScale(1.3));
    afinador.mirarA(HORNO.x);
    cine.encuadre({ x: 514, y: 380, zoom: 1.25 }, { x: 430, y: 410, zoom: 1.5 }, 4200);
  });
  await cine.decir(pasa);
  await cine.esperar(700);
  for (let i = 0; i < (cual === 'canones' ? 2 : 1); i++) {
    const cosa = cine.poner(
      HORNO.x + 260,
      -60,
      cual === 'canones' ? 'canon_patio' : 'campana_alarma',
      0.8,
    );
    sonido.efecto('silbido');
    cine.tweens.add({
      targets: cosa,
      x: HORNO.x,
      y: HORNO.y - 30,
      angle: 200,
      duration: 800,
      ease: 'Quad.in',
      onComplete: () => cosa.destroy(),
    });
    await cine.esperar(810);
    sonido.efecto(cual === 'canones' ? 'derrumbe' : 'sol');
    cine.sacudir(160, 0.005);
    cine.onda(HORNO.x, HORNO.y - 50, COLOR.luz, 5, 700);
    cine.tweens.add({ targets: luz, scale: '*=1.35', duration: 160, yoyo: true });
    await cine.esperar(700);
  }
  sonido.efecto('colar');
  await cine.esperar(1000);

  const flores: Phaser.GameObjects.Image[] = [];
  const soldados: Soldado[] = [];
  await cine.plano(() => {
    cine.poner(160, 0, 'fondo_patio_lejos');
    cine.poner(0, 0, 'fondo_patio');
    for (const x of CANONES) {
      const cosa = cine.poner(x, LOSA_Y + 4, cual === 'canones' ? 'curena_flores' : 'canon_patio');
      if (cual === 'canones') flores.push(cosa.setScale(1 / DENSIDAD, 0.1 / DENSIDAD));
    }
    cine.poner(HORCA.x, HORCA.y, 'horca_campana');
    if (cual === 'canones') cine.poner(HORCA.x + 72, HORCA.y - 232, 'campana_alarma', 0.8);
    for (const x of [820, 1180]) {
      const soldado = new Soldado(cine, x, LOSA_Y + 20, 0.84);
      soldados.push(soldado);
      cine.meter(soldado);
    }
    cine.encuadre(
      { x: 1050, y: 420, zoom: 1.3 },
      cual === 'canones' ? { x: 1016, y: 470, zoom: 1.75 } : { x: 1180, y: 380, zoom: 1.6 },
      4200,
    );
  });
  await cine.decir(patio);
  await cine.esperar(600);
  for (const flor of flores) {
    sonido.efecto('tintineo');
    cine.tweens.add({ targets: flor, scaleY: 1 / DENSIDAD, duration: 800, ease: 'Back.out' });
    await cine.esperar(350);
  }
  for (const soldado of soldados) {
    if (cual === 'canones') soldado.taconear(14);
    else soldado.negar();
    await cine.esperar(300);
  }
  await cine.esperar(2200);
}

/** Con la voz de vuelta: o da la hora a la ciudad, o se marcha y la ciudad se queda en silencio. */
async function manana(cine: Cine, cual: Opcion<'trompeton'>): Promise<void> {
  const [pasa, ciudad] = textoDe('trompeton', cual).pasa;
  let trompeton!: Trompeton;
  let afinador!: Afinador;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_bastion');
    cine.meter(cine.add.rectangle(640, 360, 2000, 1200, 0xffc070, 0.1));
    trompeton = cine.animar(new Trompeton(cine, 900, 604).arreglar());
    afinador = cine.meter(new Afinador(cine, 560, CAMINO).setScale(1.3).llevarDiapason());
    afinador.mirarA(900);
    cine.encuadre({ x: 760, y: 460, zoom: 1.25 }, { x: 790, y: 450, zoom: 1.45 }, 4200);
  });
  trompeton.mirar('izquierda');
  await cine.decir(pasa);
  await cine.esperar(600);
  if (cual === 'seQueda') {
    trompeton.mirar('derecha', 300);
    trompeton.hinchar(0.2, 500);
    await cine.esperar(540);
    trompeton.hinchar(-0.04, 1500);
    for (const peldano of [0, 2, 4, 6]) {
      sonido.corneta(peldano);
      cine.onda(966, 484, COLOR.crema, 7, 900);
      await cine.esperar(300);
    }
    void afinador.hacer('asombro');
    await cine.esperar(1500);
  } else {
    cine.tweens.add({
      targets: trompeton,
      x: 400,
      y: CAMINO - 14,
      scale: 0.5,
      duration: 1100,
      ease: 'Sine.inOut',
    });
    await cine.esperar(1150);
    trompeton.mirar('derecha');
    afinador.mirarA(1200);
    await afinador.hacer('saludo');
    afinador.andar();
    cine.tweens.add({ targets: [afinador, trompeton], x: '+=620', duration: 2600 });
    await cine.esperar(2300);
  }

  const luces: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    for (const parte of cual === 'seQueda' ? PARTES : (['a'] as const)) {
      luces.push(cine.poner(0, 0, `ciudad_luces_${parte}`).setAlpha(0));
    }
    cine.encuadre({ x: 620, y: 440, zoom: 1.35 }, { x: 660, y: 330, zoom: 1.15 }, 4200);
  });
  await cine.decir(ciudad);
  await cine.esperar(cual === 'seQueda' ? 300 : 1800);
  for (const [i, luz] of luces.entries()) {
    if (cual === 'seQueda') sonido.corneta([0, 4, 6][i]!, 0.2);
    sonido.efecto('farol');
    cine.tweens.add({ targets: luz, alpha: 1, duration: 420 });
    await cine.esperar(700);
  }
  if (cual === 'seQueda') {
    await cine.esperar(500);
    sonido.efecto('aullidito');
    cine.onda(660, 620, MORADO, 14, 1500);
  }
  await cine.esperar(1500);
}
