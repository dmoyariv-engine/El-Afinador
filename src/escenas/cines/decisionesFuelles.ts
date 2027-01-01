import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import type { Desenlace, Opcion } from '../../datos/aventura';
import { textoDe } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { cambiarPieza, COLOR, DENSIDAD } from '../../graficos/piezas';
import { Polillas } from '../../graficos/Polillas';
import type { Cine, Guion } from '../Cine';

const NEGRO = 0x0a0710;
const FARO = { x: 1076, y: 202 };
const NUBE = { x: 1070, y: 152 };
const LABIO = { x: 640, y: 452 };
const OJOS = { y: 118, x: [300, 980] } as const;
const PALANCA = { x: 1990, y: 562 };
const VECINOS = ['aguadora', 'farolero', 'curtidora'] as const;

/** Lo que provoca cada decisión del segundo barrio. */
export const decisionesFuelles: Record<Desenlace<'polillas' | 'bostezo'>, Guion> = {
  polillas_seQueda: {
    grupo: 'barrio2',
    fondos: ['fondo_mina', 'fondo_fuelles_lejos', 'fondo_fuelles', 'fuelles_luces'],
    contar: faro,
  },
  polillas_acompana: { grupo: 'barrio2', fondos: ['fondo_mina'], contar: enjambre },
  bostezo_pulmon: {
    grupo: 'barrio2',
    fondos: ['fondo_garganta', 'fondo_fuelles_lejos', 'fondo_fuelles'],
    contar: (cine) => bostezo(cine, 'pulmon'),
  },
  bostezo_libre: {
    grupo: 'barrio2',
    fondos: ['fondo_garganta', 'fondo_fuelles_lejos', 'fondo_fuelles'],
    contar: (cine) => bostezo(cine, 'libre'),
  },
};

interface Mina {
  readonly faro: Phaser.GameObjects.Image;
  readonly nube: Polillas;
  readonly sombra: Phaser.GameObjects.Rectangle;
  readonly minero: Phaser.GameObjects.Image;
}

function montarMina(cine: Cine): Mina {
  cine.poner(0, 0, 'fondo_mina');
  const faro = cine.poner(FARO.x, FARO.y, 'faro_no', 0.62);
  const minero = cine.poner(1118, 334, 'minero', 0.5);
  const sombra = cine.meter(cine.add.rectangle(640, 360, 2000, 1200, NEGRO, 0.72));
  const nube = cine.animar(new Polillas(cine, NUBE.x, NUBE.y, 14, 58, 0.36));
  return { faro, nube, sombra, minero };
}

/** Entran en el faro, y de la mina sube la luz hasta la plaza. */
async function faro(cine: Cine): Promise<void> {
  const [pasa, plaza] = textoDe('polillas', 'seQueda').pasa;
  let mina!: Mina;
  await cine.plano(() => {
    mina = montarMina(cine);
    cine.encuadre({ x: 1000, y: 210, zoom: 2.3 }, { x: 780, y: 330, zoom: 1.2 }, 6000);
  });
  await cine.decir(pasa);
  await cine.esperar(900);
  cambiarPieza(mina.faro, 'faro_si');
  sonido.efecto('farol');
  mina.nube.ensanchar(76, 800);
  const luz = cine.poner(FARO.x, FARO.y - 60, 'destello', 1).setTint(COLOR.luz);
  luz.setBlendMode('ADD');
  cine.tweens.add({ targets: luz, scale: 9 / DENSIDAD, alpha: 0.6, duration: 1500 });
  cine.tweens.add({ targets: mina.sombra, fillAlpha: 0, duration: 2000 });
  cine.tweens.add({ targets: mina.minero, y: '-=16', duration: 150, yoyo: true, repeat: 7 });
  await cine.esperar(500);
  sonido.concierto(1, 2);
  await cine.esperar(3600);

  let noche!: Phaser.GameObjects.Rectangle;
  let luces!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.meter(cine.add.rectangle(1100, 360, 3400, 1700, 0x8a6a44));
    cine.poner(0, 0, 'fondo_fuelles_lejos');
    cine.poner(1500, 0, 'fondo_fuelles_lejos');
    cine.poner(0, 0, 'fondo_fuelles');
    noche = cine.meter(cine.add.rectangle(1100, 360, 3400, 1700, 0x0d0a16, 0.55));
    luces = cine.poner(0, 0, 'fuelles_luces').setAlpha(0);
    VECINOS.forEach((nombre, i) => cine.poner(1120 + i * 110, 512, nombre, 0.7));
    cine.encuadre({ x: 1240, y: 420, zoom: 1.35 }, { x: 1220, y: 370, zoom: 1.05 }, 4600);
  });
  await cine.decir(plaza);
  await cine.esperar(500);
  sonido.efecto('farol');
  cine.tweens.add({ targets: luces, alpha: 1, duration: 900 });
  cine.tweens.add({ targets: noche, fillAlpha: 0, duration: 1400 });
  await cine.esperar(3000);
}

/** Dejan el faro y se van con el afinador: donde él va, hay luz. */
async function enjambre(cine: Cine): Promise<void> {
  const [pasa, atras] = textoDe('polillas', 'acompana').pasa;
  let mina!: Mina;
  let afinador!: Afinador;
  let halo!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    mina = montarMina(cine);
    halo = cine.poner(1000, 160, 'destello', 2.4).setTint(COLOR.luz).setBlendMode('ADD');
    halo.setAlpha(0.2);
    afinador = cine.meter(new Afinador(cine, 1000, 192).setScale(0.46).llevarDiapason());
    afinador.mirarA(1200);
    cine.encuadre({ x: 1040, y: 180, zoom: 2.2 }, { x: 1000, y: 190, zoom: 2.5 }, 2600);
  });
  await cine.decir(pasa);
  await cine.esperar(700);
  sonido.efecto('aleteo');
  void mina.nube.volar(1000, 130, 900);
  await cine.esperar(950);
  cine.tweens.add({ targets: halo, alpha: 0.75, duration: 500 });
  sonido.efecto('acierto');
  void afinador.hacer('asombro');
  await cine.esperar(1500);
  // Por la galería de abajo, con su luz encima.
  await cine.decir(atras);
  afinador.mirarA(700);
  afinador.andar();
  const MS = 3600;
  cine.tweens.add({ targets: afinador, x: 840, y: 196, duration: MS });
  cine.tweens.add({ targets: halo, x: 840, y: 164, duration: MS });
  cine.tweens.add({ targets: mina.nube, x: 840, y: 134, duration: MS });
  cine.acercar({ x: 920, y: 200, zoom: 1.9 }, MS);
  await cine.esperar(MS);
  afinador.parar();
  await cine.esperar(500);
}

/** Dice que sí con la cara entera, o sueña con la luz. Después, lo único que falta: la palanca. */
async function bostezo(cine: Cine, cual: Opcion<'bostezo'>): Promise<void> {
  const [pasa, falta] = textoDe('bostezo', cual).pasa;
  const cara: Phaser.GameObjects.Image[] = [];
  const ojos: Phaser.GameObjects.Image[] = [];
  let sueno!: Phaser.GameObjects.Container;
  let quien!: Phaser.GameObjects.Image;
  let afinador!: Afinador;
  await cine.plano(() => {
    cara.push(cine.poner(0, 0, 'fondo_garganta'));
    for (const x of OJOS.x) ojos.push(cine.poner(x, OJOS.y, 'parpado_cara_no'));
    cara.push(...ojos, cine.poner(LABIO.x, LABIO.y, 'boca_cerrada'));
    quien = cine.poner(96, -52, 'bostezo_anda', 0.3);
    const luz = cine.poner(-46, -108, 'signo_sol', 0.95);
    cine.tweens.add({ targets: luz, angle: 20, duration: 700, yoyo: true, repeat: -1 });
    sueno = cine.add.container(584, 346, [cine.poner(0, 0, 'pensamiento'), luz, quien]);
    cine.meter(sueno.setScale(0));
    afinador = cine.meter(new Afinador(cine, 640, 612).setScale(0.7).llevarDiapason());
    cine.encuadre({ x: 640, y: 420, zoom: 1.25 }, { x: 640, y: 346, zoom: 1.02 }, 3000);
  });
  await cine.decir(pasa);
  await cine.esperar(500);
  for (const ojo of ojos) cambiarPieza(ojo, 'parpado_cara_si');
  sonido.efecto('despertar');
  cine.sacudir(400, 0.004);
  await cine.esperar(600);
  if (cual === 'pulmon') {
    for (let i = 0; i < 2; i++) {
      cine.tweens.add({
        targets: cara,
        y: '+=26',
        duration: 260,
        yoyo: true,
        ease: 'Sine.inOut',
      });
      sonido.efecto(i ? 'acierto' : 'inspira');
      await cine.esperar(640);
    }
    void afinador.hacer('saludo');
    await cine.esperar(1700);
  } else {
    sonido.nana();
    cine.tweens.add({ targets: sueno, scale: 1.25, duration: 500, ease: 'Back.out' });
    await cine.esperar(500);
    cine.tweens.add({ targets: quien, x: -14, scale: 0.16 / DENSIDAD, duration: 2600 });
    cine.tweens.add({ targets: quien, y: -62, duration: 220, yoyo: true, repeat: 5 });
    await cine.esperar(2700);
  }

  await cine.plano(() => {
    cine.meter(cine.add.rectangle(1100, 360, 3400, 1700, 0x8a6a44));
    cine.poner(0, 0, 'fondo_fuelles_lejos');
    cine.poner(1500, 0, 'fondo_fuelles_lejos');
    cine.poner(0, 0, 'fondo_fuelles');
    cine.poner(PALANCA.x, PALANCA.y, 'palancon').setAngle(-26);
    cine.encuadre({ x: 1500, y: 400, zoom: 1.2 }, { x: 1828, y: 440, zoom: 1.75 }, 3400);
  });
  await cine.decir(falta);
  await cine.esperar(2200);
  for (let i = 0; i < 2; i++) {
    sonido.efecto('boton');
    cine.onda(PALANCA.x - 60, PALANCA.y - 150, COLOR.luz, 3, 900);
    await cine.esperar(800);
  }
}
