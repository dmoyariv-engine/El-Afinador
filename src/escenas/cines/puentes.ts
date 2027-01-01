import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { COLOR, DENSIDAD, type NombrePieza } from '../../graficos/piezas';
import { Soldado } from '../../graficos/Soldado';
import { Trompeton } from '../../graficos/Trompeton';
import type { Cine, Guion } from '../Cine';

const MORADO = 0x6a5a8c;
const GENTE: readonly NombrePieza[] = ['paseante_a', 'paseante_b', 'paseante_c'];

/**
 * Cierre del tercer acto: Trompetón da el toque y las trompetas de la fachada giran hasta juntar los
 * barrios. Todos cruzan. Y en una ventana cerrada, alguien imita al afinador.
 */
export const puentes: Guion = {
  grupo: 'barrio3',
  fondos: [
    'fondo_bastion',
    'fondo_fuera',
    'fondo_ciudad',
    'ciudad_luces_a',
    'fondo_abismo',
    'lobo_cabeza',
  ],
  async contar(cine) {
    await toque(cine);
    await giran(cine);
    await cruzan(cine);
    await sombra(cine);
  },
};

async function toque(cine: Cine): Promise<void> {
  let trompeton!: Trompeton;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_bastion');
    trompeton = cine.animar(new Trompeton(cine, 640, 606).arreglar()).setScale(1.1);
    cine.meter(trompeton);
    cine.encuadre({ x: 640, y: 480, zoom: 1.5 }, { x: 640, y: 430, zoom: 1.9 }, 3000);
  }, 700);
  await cine.decir(RELATO.puentes.voz);
  trompeton.mirar('derecha');
  await cine.esperar(700);
  trompeton.hinchar(0.24, 700);
  await cine.esperar(720);
  trompeton.hinchar(-0.05, 1400);
  sonido.efecto('fanfarria');
  for (let i = 0; i < 4; i++) {
    cine.onda(720, 456, COLOR.crema, 9, 900);
    await cine.esperar(280);
  }
}

/** Desde fuera: las doce trompetas se levantan a la vez. */
async function giran(cine: Cine): Promise<void> {
  const trompetas: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_fuera');
    // Se tapan las trompetas pintadas con madera de más abajo, porque ahora se van a mover.
    const liso = { x: 256, y: 880, ancho: 768, alto: 106 };
    for (const sube of [178, 90]) {
      cine
        .poner(0, -sube, 'fondo_fuera')
        .setCrop(liso.x * DENSIDAD, liso.y * DENSIDAD, liso.ancho * DENSIDAD, liso.alto * DENSIDAD);
    }
    for (let i = 0; i < 6; i++) {
      const izquierda = i < 3;
      const x = izquierda ? 330 + i * 120 : 950 - (i - 3) * 120;
      const y = 716;
      const trompeta = cine.poner(x, y, 'trompeta_puente', 0.36).setAngle(90);
      // Las tablas, siempre por arriba.
      trompeta.setFlipY(izquierda);
      trompetas.push(trompeta);
    }
    cine.encuadre({ x: 640, y: 740, zoom: 1.75 }, { x: 640, y: 700, zoom: 1.15 }, 5200);
  }, 300);
  await cine.decir(RELATO.puentes.giran);
  sonido.concierto(1, 3);
  await cine.esperar(500);
  trompetas.forEach((trompeta, i) => {
    const izquierda = i < 3;
    cine.tweens.add({
      targets: trompeta,
      angle: izquierda ? 180 - 4 * i : 4 * (i - 3),
      delay: i * 170,
      duration: 1500,
      ease: 'Back.inOut',
      onStart: () => {
        sonido.efecto('carraca');
        cine.sacudir(200, 0.003);
      },
      onComplete: () => {
        sonido.corneta(i, 0.3);
        cine.onda(trompeta.x + (izquierda ? -200 : 200), trompeta.y, COLOR.crema, 4, 700);
      },
    });
  });
  await cine.esperar(3600);
}

/** Los puentes llevan de un barrio a otro. Hacía años que no se veían. */
async function cruzan(cine: Cine): Promise<void> {
  const pasan: { readonly que: Phaser.GameObjects.Components.Transform; readonly ms: number }[] =
    [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    cine.poner(0, 0, 'ciudad_luces_a');
    // Dos trompetas, boca con boca, de lado a lado del hueco.
    cine.poner(-20, 440, 'trompeta_puente', 1.12);
    cine.poner(1300, 440, 'trompeta_puente').setScale(-1.12 / DENSIDAD, 1.12 / DENSIDAD);
    for (let i = 0; i < 5; i++) {
      const soldado = new Soldado(cine, -60 - i * 96, 392, 0.5);
      soldado.marchar();
      cine.meter(soldado);
      pasan.push({ que: soldado, ms: 5200 });
    }
    for (let i = 0; i < 6; i++) {
      const quien = cine.poner(1330 + i * 84, 390, GENTE[i % 3]!, 1).setFlipX(true);
      cine.tweens.add({
        targets: quien,
        y: 380,
        duration: 200 + (i % 3) * 30,
        yoyo: true,
        repeat: -1,
      });
      pasan.push({ que: quien, ms: -6400 });
    }
    cine.encuadre({ x: 640, y: 380, zoom: 1.35 }, { x: 640, y: 370, zoom: 1.08 }, 5200);
  });
  await cine.decir(RELATO.puentes.cruzan);
  for (const { que, ms } of pasan) {
    cine.tweens.add({ targets: que, x: ms > 0 ? '+=1500' : '-=1500', duration: Math.abs(ms) });
  }
  await cine.esperar(2300);
  sonido.efecto('fanfarria');
  await cine.esperar(2300);
}

/**
 * El afinador saluda desde el puente. Enfrente, detrás de una ventana cerrada, alguien de su mismo tamaño
 * hace lo mismo, pero un momento después.
 */
async function sombra(cine: Cine): Promise<void> {
  let afinador!: Afinador;
  let eco!: Afinador;
  let luz!: Phaser.GameObjects.Rectangle;
  const VENTANA = { x: 890, y: 330 };
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    cine.meter(cine.add.rectangle(VENTANA.x, VENTANA.y, 236, 276, 0x1a120d));
    luz = cine.add.rectangle(VENTANA.x, VENTANA.y, 212, 252, 0xc8743a, 0.12);
    cine.meter(luz);
    eco = new Afinador(cine, VENTANA.x, VENTANA.y + 122).setScale(-0.95, 0.95).oscurecer(0x120a08);
    eco.setAlpha(0);
    cine.meter(eco);
    // Persianas: solo se ve lo que cabe entre lama y lama.
    for (let i = 0; i < 9; i++) {
      cine.meter(cine.add.rectangle(VENTANA.x, VENTANA.y - 112 + i * 28, 216, 11, 0x2c1c12));
    }
    cine.poner(-120, 520, 'trompeta_puente', 1);
    afinador = new Afinador(cine, 330, 478).setScale(0.95).llevarDiapason();
    cine.meter(afinador);
    cine.encuadre({ x: 560, y: 380, zoom: 1.2 }, { x: 660, y: 370, zoom: 1.4 }, 7200);
  }, 700);
  await cine.decir(RELATO.puentes.sombra);
  sonido.callar();
  await cine.esperar(1000);
  cine.tweens.add({ targets: luz, fillAlpha: 0.75, duration: 600 });
  cine.tweens.add({ targets: eco, alpha: 1, duration: 600 });
  sonido.efecto('escuchar');
  await cine.esperar(1000);
  afinador.mirarA(900);
  void afinador.hacer('saludo');
  await cine.esperar(1100);
  void eco.hacer('saludo');
  await cine.esperar(1500);
  void afinador.hacer('gorro');
  await cine.esperar(1100);
  void eco.hacer('gorro');
  sonido.efecto('escuchar');
  await cine.esperar(1400);
  // Muy abajo, algo más grande que todo lo que han afinado hasta ahora también ha oído el toque.
  cine.tweens.add({ targets: luz, fillAlpha: 0.05, duration: 140 });
  eco.setAlpha(0);
  sonido.efecto('aullido');
  cine.sacudir(1600, 0.009);
  for (let i = 0; i < 4; i++) {
    cine.onda(560, 760, MORADO, 20, 1500);
    await cine.esperar(330);
  }
  await afinador.hacer('susto');
  await cine.esperar(300);
  let lobo!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    lobo = cine.poner(640, 1180, 'lobo_cabeza', 1.5).setTint(0xb0a2c4);
    cine.encuadre({ y: 760, zoom: 1.1 }, { y: 1110, zoom: 1.25 }, 3600);
  });
  await cine.decir(RELATO.puentes.abajo);
  await cine.esperar(1500);
  sonido.efecto('latido');
  cine.sacudir(1500, 0.006);
  cine.tweens.add({ targets: lobo, angle: 11, x: 690, duration: 1100, ease: 'Sine.inOut' });
  cine.onda(640, 1180, MORADO, 18, 1600);
  await cine.esperar(1300);
  cine.tweens.add({
    targets: lobo,
    angle: -4,
    x: 620,
    y: 1230,
    duration: 1300,
    ease: 'Sine.inOut',
  });
  await cine.esperar(1700);
}
