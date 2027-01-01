import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { Criatura } from '../../graficos/Criatura';
import { Guardiana } from '../../graficos/Guardiana';
import { cambiarPieza, COLOR, DENSIDAD } from '../../graficos/piezas';
import { Zancuda } from '../../graficos/Zancuda';
import type { Cine, Guion } from '../Cine';

const DICE = RELATO.origen;

/**
 * Lo que hay que saber para jugar: qué es la ciudad, quién era la Maestra, quién eres tú, qué pasó y a qué
 * vuelves.
 */
export const origen: Guion = {
  grupo: 'barrio1',
  fondos: [
    'fondo_nave',
    'fondo_ciudad',
    'ciudad_luces_a',
    'ciudad_luces_b',
    'ciudad_luces_c',
    'fondo_plaza',
    'plaza_luces',
    'fondo_correo',
    'fondo_mesa',
  ],
  async contar(cine) {
    await nave(cine);
    await ciudad(cine);
    await plaza(cine);
    await correo(cine);
    await apagon(cine);
    await locos(cine);
    await mesa(cine);
    await vuelta(cine);
  },
};

/** El órgano, abandonado en su nave. En un tubo hay una ventana encendida. */
async function nave(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_nave');
    const luz = cine.poner(640, 338, 'destello', 0.5).setTint(COLOR.luz).setBlendMode('ADD');
    cine.tweens.add({ targets: luz, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    cine.encuadre({ zoom: 1 }, { x: 640, y: 338, zoom: 3.4 }, 6200, 'Cubic.in');
  }, 900);
  sonido.efecto('latido');
  await cine.esperar(700);
  await cine.decir(DICE.nave);
  await cine.esperar(1900);
  sonido.concierto(3);
  await cine.esperar(3400);
}

/** Dentro hay una ciudad entera. */
async function ciudad(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    for (const parte of ['a', 'b', 'c'] as const) cine.poner(0, 0, `ciudad_luces_${parte}`);
    cine.encuadre({ x: 480, y: 440, zoom: 1.6 }, { x: 780, y: 320, zoom: 1.35 }, 6200);
  });
  await cine.decir(DICE.oficios);
  await cine.esperar(5400);
}

const MAESTRA = { x: 640, y: 470 };
const NINO = { x: 734, y: 556 };

/** La Maestra da la nota y cada uno hace su oficio. A su lado está el niño que será el protagonista. */
async function plaza(cine: Cine): Promise<void> {
  const criaturas: { mostrar(pose: 'oculto'): void; x: number; y: number }[] = [];
  const bailan: Phaser.GameObjects.Image[] = [];
  let velas!: Phaser.GameObjects.Image;
  let foco!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_plaza');
    velas = cine.poner(0, 0, 'plaza_luces').setBlendMode('ADD');
    const carcoma = cine.animar(new Criatura(cine, 236, 560, 'afinada').setScale(0.62));
    const zancuda = cine.animar(new Zancuda(cine, 1046, 560, 'afinada').setScale(0.86));
    const guardiana = cine.animar(new Guardiana(cine, 452, 338, 'afinada').setScale(0.42));
    for (const criatura of [carcoma, zancuda, guardiana]) cine.meter(criatura);
    criaturas.push(carcoma, zancuda, guardiana);
    (['paseante_a', 'paseante_b', 'paseante_c', 'paseante_a', 'paseante_c'] as const).forEach(
      (nombre, i) => {
        const vecino = cine.poner([420, 520, 790, 880, 372][i]!, 596 + (i % 2) * 26, nombre, 0.9);
        bailan.push(vecino);
        cine.tweens.add({
          targets: vecino,
          y: '-=18',
          angle: { from: -9, to: 9 },
          duration: 310,
          delay: i * 60,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut',
        });
      },
    );
    cine.poner(MAESTRA.x, MAESTRA.y, 'maestra', 1.2);
    foco = cine.poner(NINO.x, NINO.y - 40, 'destello', 2.6).setTint(COLOR.luz);
    foco.setBlendMode('ADD').setAlpha(0);
    const nino = cine.poner(NINO.x, NINO.y, 'nino', 1.15);
    cine.tweens.add({ targets: nino, y: NINO.y - 14, duration: 310, yoyo: true, repeat: -1 });
    cine.encuadre({ x: 640, y: 380, zoom: 1.08 }, { x: 640, y: 390, zoom: 1.5 }, 3600);
  });
  await cine.decir(DICE.maestra);
  for (let i = 0; i < 3; i++) {
    cine.onda(700, 262, i % 2 ? COLOR.crema : COLOR.luz, 12, 1500);
    await cine.esperar(1240);
  }
  // Y este de aquí, el de las rodillas inquietas, eres tú.
  await cine.decir(DICE.nino);
  cine.acercar({ x: 724, y: 486, zoom: 2.7 }, 1100);
  cine.tweens.add({ targets: foco, alpha: 0.8, duration: 500 });
  for (let i = 0; i < 3; i++) {
    cine.onda(NINO.x, NINO.y - 46, COLOR.crema, 2.2, 900);
    await cine.esperar(900);
  }
  cine.tweens.add({ targets: foco, alpha: 0, duration: 400 });
  cine.acercar({ zoom: 1.04 }, 1100);
  await cine.esperar(1100);
  // Desde muy abajo llega un aullido, y se apagan las velas.
  await cine.decir(DICE.aullido);
  sonido.callar();
  sonido.efecto('aullido');
  cine.sacudir(2600, 0.006);
  for (const vecino of bailan) {
    cine.tweens.killTweensOf(vecino);
    cine.tweens.add({ targets: vecino, angle: 0, scaleY: 0.72 / DENSIDAD, duration: 260 });
  }
  for (const criatura of criaturas) criatura.mostrar('oculto');
  for (let i = 0; i < 4; i++) {
    cine.onda(640, 760, 0x6a5a8c, 22, 1700);
    await cine.esperar(420);
  }
  sonido.efecto('apagon');
  cine.tweens.add({ targets: velas, alpha: 0, duration: 700 });
  const noche = cine.meter(cine.add.rectangle(640, 360, 2000, 1200, 0x0d0a16, 0));
  cine.tweens.add({ targets: noche, fillAlpha: 0.72, duration: 900 });
  await cine.esperar(1700);
}

/** Corta su capa, abriga al niño y lo manda fuera de la ciudad. */
async function correo(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let nino!: Phaser.GameObjects.Image;
  let capsula!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_correo');
    const vela = cine.poner(262, 402, 'destello', 3.4).setTint(COLOR.luz).setBlendMode('ADD');
    cine.tweens.add({ targets: vela, alpha: 0.7, duration: 190, yoyo: true, repeat: -1 });
    maestra = cine.poner(520, 566, 'maestra', 1.55);
    nino = cine.poner(706, 566, 'nino', 1.5);
    capsula = cine.poner(934, 560, 'capsula');
    cine.encuadre({ x: 600, y: 420, zoom: 1.4 }, { x: 640, y: 390, zoom: 1.12 }, 9000);
  });
  sonido.nana();
  await cine.decir(DICE.capa);
  await cine.esperar(1700);
  sonido.efecto('tijera');
  await cine.esperar(420);
  sonido.efecto('tijera');
  cambiarPieza(maestra, 'maestra_corta');
  const jiron = cine.poner(560, 470, 'jiron', 1.5);
  cine.tweens.add({
    targets: jiron,
    x: 706,
    y: 500,
    angle: 200,
    duration: 900,
    ease: 'Sine.inOut',
  });
  await cine.esperar(920);
  jiron.destroy();
  cambiarPieza(nino, 'nino_bufanda');
  sonido.efecto('tela');
  cine.onda(706, 500, COLOR.luz, 3, 700);
  await cine.esperar(500);
  // Un abrazo.
  cine.tweens.add({ targets: maestra, x: 610, angle: 7, duration: 900, ease: 'Sine.inOut' });
  await cine.esperar(2100);
  await cine.decir(DICE.adios);
  cine.tweens.add({ targets: maestra, x: 540, angle: 0, duration: 700, ease: 'Sine.inOut' });
  cine.tweens.add({ targets: nino, x: 934, duration: 1100, ease: 'Sine.inOut' });
  cine.tweens.add({ targets: nino, y: 548, scale: 1.2 / DENSIDAD, delay: 700, duration: 400 });
  await cine.esperar(1200);
  nino.destroy();
  cambiarPieza(capsula, 'capsula_llena');
  sonido.efecto('golpeSeco');
  await cine.esperar(700);
  // Otro aullido: no queda tiempo.
  sonido.callar();
  sonido.efecto('aullido');
  cine.sacudir(1500, 0.005);
  await cine.esperar(900);
  sonido.efecto('capsula');
  cine.tweens.add({ targets: capsula, y: -240, duration: 620, ease: 'Quad.in' });
  for (let i = 0; i < 5; i++) {
    const nube = cine.poner(934 + (i - 2) * 24, 540, 'nube');
    cine.tweens.add({ targets: nube, y: 440, alpha: 0, delay: i * 60, duration: 800 });
  }
  await cine.esperar(1600);
}

/** Se apagan las ventanas y ella baja, sola, hacia el ruido. */
async function apagon(cine: Cine): Promise<void> {
  const luces: Phaser.GameObjects.Image[] = [];
  let punto!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    for (const parte of ['a', 'b', 'c'] as const) {
      luces.push(cine.poner(0, 0, `ciudad_luces_${parte}`));
    }
    punto = cine.poner(850, 250, 'maestra_corta', 0.34);
    cine.encuadre({ x: 770, y: 300, zoom: 1.3 }, { x: 800, y: 420, zoom: 1.5 }, 7000);
  });
  cine.tweens.add({ targets: punto, y: 760, duration: 6400, ease: 'Sine.in' });
  await cine.decir(DICE.baja);
  for (const luz of luces) {
    await cine.esperar(1300);
    sonido.efecto('apagon');
    cine.tweens.add({ targets: luz, alpha: 0, duration: 240 });
  }
  await cine.esperar(700);
  sonido.efecto('latido');
  await cine.esperar(1300);
}

/** Sin nadie que los afine, los mismos que tocaban en la plaza ya no saben lo que hacen. */
async function locos(cine: Cine): Promise<void> {
  let carcoma!: Criatura;
  let zancuda!: Zancuda;
  let guardiana!: Guardiana;
  const vecinos: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_plaza');
    cine.meter(cine.add.rectangle(640, 360, 2000, 1200, 0x0d0a16, 0.5));
    (['paseante_a', 'paseante_b', 'paseante_c', 'paseante_b'] as const).forEach((nombre, i) => {
      vecinos.push(cine.poner([500, 590, 690, 780][i]!, 610 + (i % 2) * 20, nombre, 0.9));
    });
    carcoma = cine.animar(new Criatura(cine, 236, 572, 'oculto').setScale(0.72));
    zancuda = cine.animar(new Zancuda(cine, 1046, 572, 'oculto').setScale(0.9));
    guardiana = cine.animar(new Guardiana(cine, 452, 330, 'oculto').setScale(0.46));
    for (const criatura of [guardiana, carcoma, zancuda]) cine.meter(criatura);
    cine.encuadre({ x: 640, y: 380, zoom: 1.05 }, { x: 640, y: 420, zoom: 1.28 }, 5200);
  });
  await cine.decir(DICE.locos);
  await cine.esperar(300);
  for (const [loca, gesto] of [
    [carcoma, 'embestir'],
    [guardiana, 'chirriar'],
    [zancuda, 'embestir'],
  ] as const) {
    loca.mostrar(gesto);
    sonido.gesto(gesto);
    cine.sacudir(260, 0.005);
    // Los vecinos se apartan de un salto y se juntan.
    for (const vecino of vecinos) {
      cine.tweens.add({
        targets: vecino,
        x: vecino.x + (640 - vecino.x) * 0.24,
        duration: 240,
        ease: 'Quad.out',
      });
      cine.tweens.add({ targets: vecino, y: '-=24', duration: 120, yoyo: true });
    }
    await cine.esperar(1150);
  }
  await cine.esperar(500);
}

/** Años después, un hilo rojo cae sobre la mesa del afinador. */
async function mesa(cine: Cine): Promise<void> {
  let hilo!: Phaser.GameObjects.Image;
  let hombre!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_mesa');
    const vela = cine.poner(330, 300, 'destello', 4.2).setTint(COLOR.luz).setBlendMode('ADD');
    cine.tweens.add({ targets: vela, alpha: 0.75, duration: 210, yoyo: true, repeat: -1 });
    hombre = cine.poner(760, 520, 'afinador_sentado', 1.7);
    cine.tweens.add({
      targets: hombre,
      scaleY: 1.73 / DENSIDAD,
      duration: 1300,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
    hilo = cine.poner(560, -160, 'hilo', 1.1);
    cine.encuadre({ x: 640, y: 360, zoom: 1.04 }, { x: 610, y: 350, zoom: 1.4 }, 9000);
  });
  await cine.decir(DICE.mesa);
  await cine.esperar(2600);
  sonido.nana();
  cine.tweens.add({ targets: hilo, y: 436, duration: 2600, ease: 'Sine.out' });
  cine.tweens.add({
    targets: hilo,
    angle: { from: -14, to: 14 },
    duration: 650,
    yoyo: true,
    repeat: 3,
    ease: 'Sine.inOut',
  });
  await cine.esperar(2700);
  // Lo compara con su bufanda: es la misma tela.
  await cine.decir(DICE.hilo);
  cambiarPieza(hombre, 'afinador_mira');
  await cine.esperar(1500);
  cine.onda(560, 440, 0xd8452e, 4, 900);
  cine.onda(716, 372, 0xd8452e, 4, 900);
  await cine.esperar(1900);
  sonido.efecto('diapason');
  await cine.esperar(1500);
}

/** Vuelve, diminuto, a la nave del principio. */
async function vuelta(cine: Cine): Promise<void> {
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_nave');
    const luz = cine.poner(640, 338, 'destello', 0.5).setTint(COLOR.luz).setBlendMode('ADD');
    cine.tweens.add({ targets: luz, alpha: 0.5, duration: 700, yoyo: true, repeat: -1 });
    // Lleva una luz consigo: es lo único que se mueve en toda la nave.
    const farol = cine.poner(190, 628, 'destello', 1.5).setTint(COLOR.luz).setBlendMode('ADD');
    const quien = cine.meter(new Afinador(cine, 190, 652).setScale(0.3));
    quien.andar();
    cine.tweens.add({
      targets: [quien, farol],
      x: 520,
      duration: 8600,
      onComplete: () => quien.parar(),
    });
    cine.encuadre({ x: 250, y: 600, zoom: 3 }, { x: 640, y: 372, zoom: 1.06 }, 7600);
  }, 800);
  await cine.decir(DICE.vuelta);
  sonido.concierto(1);
  await cine.esperar(4600);
  await cine.decir(DICE.afinar);
  await cine.esperar(3600);
}
