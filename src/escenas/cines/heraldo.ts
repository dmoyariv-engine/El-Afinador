import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { COLOR, DENSIDAD } from '../../graficos/piezas';
import { Soldado } from '../../graficos/Soldado';
import { Trompeton } from '../../graficos/Trompeton';
import type { Cine, Guion } from '../Cine';

const MORADO = 0x6a5a8c;
const ALMENA = { x: 1000, y: 610 };

/**
 * Lo que Trompetón recuerda: cada mañana despertaba al barrio, y cada mañana, muy abajo, a alguien le
 * dolía. Una noche, la Maestra le quitó la lengüeta mientras dormía.
 */
export const heraldo: Guion = {
  grupo: 'barrio3',
  fondos: ['fondo_patio', 'fondo_patio_lejos', 'fondo_abismo', 'fondo_bastion'],
  async contar(cine) {
    await manana(cine);
    await debajo(cine);
    await noche(cine);
    await despertar(cine);
  },
};

/** Entonces se le entendía. */
async function manana(cine: Cine): Promise<void> {
  let trompeton!: Trompeton;
  const soldados: Soldado[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_patio_lejos');
    cine.poner(0, 0, 'fondo_patio');
    for (let i = 0; i < 9; i++) {
      const soldado = new Soldado(cine, 380 + i * 88, 560, 0.84);
      soldados.push(soldado);
      cine.meter(soldado);
    }
    trompeton = cine.animar(new Trompeton(cine, 780, 640).arreglar()).setScale(0.9);
    cine.meter(trompeton);
    // Color de recuerdo.
    cine.meter(cine.add.rectangle(960, 360, 2200, 900, 0xffb060, 0.13));
    cine.encuadre({ x: 780, y: 520, zoom: 1.7 }, { x: 760, y: 440, zoom: 1.25 }, 5200);
  }, 800);
  await cine.decir(RELATO.heraldo.manana);
  trompeton.mirar('derecha');
  await cine.esperar(700);
  trompeton.hinchar(0.2, 500);
  await cine.esperar(520);
  trompeton.hinchar(-0.04, 1500);
  for (const [i, peldano] of [0, 2, 4, 6, 4, 6].entries()) {
    sonido.corneta(peldano);
    cine.onda(846, 520, COLOR.crema, 6, 800);
    soldados[(i * 2) % 9]!.taconear(14);
    await cine.esperar(i > 3 ? 380 : 240);
  }
  sonido.efecto('fanfarria');
  soldados.forEach((soldado, i) => cine.time.delayedCall(i * 60, () => soldado.saludar(900)));
  for (let i = 0; i < 14; i++) {
    const papel = cine.poner(420 + i * 62, 120, 'papel', 0.7).setAngle(i * 40);
    cine.tweens.add({
      targets: papel,
      y: 560,
      x: '+=50',
      angle: '+=300',
      delay: i * 70,
      duration: 1500,
    });
  }
  await cine.esperar(1700);
}

/** Pero el toque bajaba por el hueco, y abajo había alguien con las orejas muy grandes. */
async function debajo(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let cachorro!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    cine.meter(cine.add.rectangle(640, 1010, 460, 14, 0x2a1b0e));
    cachorro = cine.poner(790, 1004, 'cachorro_si', 1.05).setTint(0xdccfe8);
    // Aún lleva la capa entera: esto fue antes de la noche en que se marchó.
    maestra = cine.poner(530, 1004, 'maestra', 0.95);
    cine.encuadre({ y: 940, zoom: 1.5 }, { x: 680, y: 960, zoom: 1.9 }, 4200);
  });
  await cine.decir(RELATO.heraldo.debajo);
  await cine.esperar(500);
  for (let i = 0; i < 3; i++) {
    sonido.corneta(6, 0.12);
    const { x, y } = { x: 640, y: 720 };
    cine.onda(x, y, COLOR.crema, 8, 700);
    cine.tweens.add({
      targets: cachorro,
      scaleY: 1.12 / DENSIDAD,
      angle: i % 2 ? 8 : -8,
      duration: 130,
      yoyo: true,
    });
    await cine.esperar(330);
    sonido.efecto('aullidito');
    cine.onda(770, 930, MORADO, 5, 800);
    if (i === 1) {
      // Ella le tapa las orejas con lo que tiene a mano.
      cine.tweens.add({ targets: maestra, x: 620, angle: 8, duration: 420, ease: 'Sine.out' });
      sonido.efecto('tela');
    }
    await cine.esperar(420);
  }
  await cine.esperar(600);
}

function montarNoche(cine: Cine): void {
  cine.poner(0, 0, 'fondo_bastion');
  cine.meter(cine.add.rectangle(640, 360, 2000, 1200, 0x161434, 0.62));
}

/** Sube despacio, le abre la bocina y se lleva la lengüeta. Le deja un trozo de capa por manta. */
async function noche(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let lengueta!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    montarNoche(cine);
    const dormido = cine.animar(new Trompeton(cine, ALMENA.x, ALMENA.y).arreglar());
    dormido.mirar('abajo', 1);
    cine.meter(dormido);
    lengueta = cine.poner(ALMENA.x - 20, ALMENA.y - 70, 'lengueta', 0.7).setAlpha(0);
    maestra = cine.poner(300, 610, 'maestra_corta', 1.05);
    cine.encuadre({ x: 700, y: 470, zoom: 1.35 }, { x: 910, y: 490, zoom: 1.75 }, 6400);
  });
  await cine.decir(RELATO.heraldo.noche);
  sonido.nana();
  cine.tweens.add({ targets: maestra, x: 850, duration: 3000, ease: 'Sine.inOut' });
  await cine.esperar(3100);
  cine.tweens.add({ targets: maestra, angle: 9, duration: 500, ease: 'Sine.inOut' });
  await cine.esperar(700);
  sonido.efecto('corcho');
  cine.tweens.add({ targets: lengueta, alpha: 1, x: 900, y: 440, duration: 700, ease: 'Sine.out' });
  await cine.esperar(1000);
  // Se la queda mirando. No parece que le guste lo que ha hecho.
  cine.tweens.add({ targets: maestra, angle: 0, duration: 400 });
  await cine.esperar(600);
  cine.tweens.add({ targets: lengueta, y: 520, scale: 0.4 / DENSIDAD, alpha: 0, duration: 400 });
  sonido.efecto('tela');
  maestra.setFlipX(true);
  await cine.esperar(500);
  cine.tweens.add({ targets: maestra, x: 380, duration: 2200, ease: 'Sine.in' });
  await cine.esperar(1500);
}

/** Por la mañana coge aire, como siempre. */
async function despertar(cine: Cine): Promise<void> {
  let trompeton!: Trompeton;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_bastion');
    trompeton = cine.animar(new Trompeton(cine, ALMENA.x, ALMENA.y, 'triste'));
    cine.meter(trompeton);
    cine.encuadre({ x: 900, y: 470, zoom: 1.7 }, { x: 955, y: 480, zoom: 2 }, 5200);
  });
  await cine.decir(RELATO.heraldo.despertar);
  trompeton.mirar('izquierda');
  await cine.esperar(500);
  trompeton.hinchar(0.2, 600);
  await cine.esperar(640);
  trompeton.hinchar(-0.05, 300);
  sonido.efecto('soplido');
  await cine.esperar(900);
  // Nada. Otra vez, más fuerte.
  trompeton.hinchar(0.28, 700);
  await cine.esperar(760);
  trompeton.estar('loca');
  await trompeton.gritar(() => {
    sonido.efecto('trompetazo');
    cine.sacudir(700, 0.01);
    cine.onda(934, 474, COLOR.crema, 12, 900);
  });
  await cine.esperar(1300);
}
