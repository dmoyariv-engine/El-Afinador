import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import { RELATO } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { DENSIDAD, type NombrePieza } from '../../graficos/piezas';
import type { Cine, Guion } from '../Cine';

const BARRIGA = { x: 1230, y: 560 };

/** La cesta baja por el hueco y se abre el barrio de los Fuelles, dormido sobre un suelo que respira. */
export const descenso: Guion = {
  grupo: 'barrio2',
  fondos: ['fondo_abismo', 'fondo_fuelles_lejos', 'fondo_fuelles', 'panza'],
  async contar(cine) {
    await bajada(cine);
    await barrio(cine);
  },
};

/** El afinador en su cesta, colgado de la cuerda. */
function montarCesta(
  cine: Cine,
  x: number,
  y: number,
  tamano: number,
): Phaser.GameObjects.Container {
  const cuerda = cine.add.rectangle(0, -150, 6, 1700, 0x9a7a48).setOrigin(0.5, 1);
  const afinador = new Afinador(cine, 0, -34).setScale(0.9);
  afinador.llevado = true;
  const cesta = cine.poner(0, 0, 'cesta');
  return cine.meter(cine.add.container(x, y, [cuerda, afinador, cesta]).setScale(tamano));
}

/** A mitad de camino, alguien con una capa cada vez más corta se esconde al verlo pasar. */
async function bajada(cine: Cine): Promise<void> {
  let maestra!: Phaser.GameObjects.Image;
  let lechera!: Phaser.GameObjects.Image;
  let cesta!: Phaser.GameObjects.Container;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_abismo');
    cine.meter(cine.add.rectangle(960, 812, 230, 12, 0x2a1b0e));
    maestra = cine.poner(930, 806, 'maestra_jiron', 0.9).setFlipX(true);
    lechera = cine.poner(990, 806, 'lechera', 0.9);
    cesta = montarCesta(cine, 600, 250, 0.9);
    cine.encuadre({ y: 370 }, { y: 1080 }, 7600);
  });
  await cine.decir(RELATO.descenso.cesta);
  sonido.efecto('valvula');
  cine.tweens.add({ targets: cesta, y: 1240, duration: 7600, ease: 'Sine.inOut' });
  cine.tweens.add({
    targets: cesta,
    angle: { from: -1.6, to: 1.6 },
    duration: 1100,
    yoyo: true,
    repeat: -1,
    ease: 'Sine.inOut',
  });
  await cine.esperar(2900);
  // Se vuelve, lo ve... y se aparta de la luz.
  maestra.setFlipX(false);
  sonido.efecto('escuchar');
  await cine.esperar(620);
  maestra.setFlipX(true);
  await cine.esperar(260);
  sonido.efecto('tela');
  const jiron = cine.poner(900, 700, 'jiron', 0.7);
  cine.tweens.add({ targets: [maestra, lechera], x: '+=170', alpha: 0, duration: 700 });
  cine.tweens.add({ targets: jiron, x: 690, duration: 2600, ease: 'Sine.inOut' });
  cine.tweens.add({ targets: jiron, y: 1230, angle: 420, duration: 2600, ease: 'Sine.in' });
  await cine.esperar(2300);
  sonido.efecto('ronquido');
  await cine.esperar(900);
}

/** Todo el barrio duerme. Un bostezo va saltando de uno a otro, y el suelo sube y baja. */
async function barrio(cine: Cine): Promise<void> {
  const vecinos: Phaser.GameObjects.Image[] = [];
  let panza!: Phaser.GameObjects.Image;
  let nariz!: Phaser.GameObjects.Image;
  let regidor!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.meter(cine.add.rectangle(1100, 360, 3200, 1500, 0x8a6a44));
    cine.poner(0, 0, 'fondo_fuelles_lejos');
    cine.poner(1500, 0, 'fondo_fuelles_lejos');
    cine.poner(0, 0, 'fondo_fuelles');
    const cesta = montarCesta(cine, 330, 60, 0.8);
    cine.tweens.add({ targets: cesta, y: 556, duration: 2600, ease: 'Sine.out' });
    regidor = cine.poner(1150, 212, 'regidor', 0.62);
    panza = cine.poner(BARRIGA.x, BARRIGA.y, 'panza');
    const lugares: readonly (readonly [NombrePieza, number, number])[] = [
      ['aguadora', 900, 0.62],
      ['minero', 1070, 0.8],
      ['farolero', 1240, 0.62],
      ['hermano_mayor', 1420, 0.8],
      ['curtidora', 1590, 0.66],
    ];
    for (const [nombre, x, tamano] of lugares) vecinos.push(cine.poner(x, 512, nombre, tamano));
    nariz = cine.poner(1764, 566, 'nariz');
    cine.encuadre({ x: 640, y: 372, zoom: 1.02 }, { x: 1520, y: 400, zoom: 1.12 }, 9800);
  });
  await cine.decir(RELATO.descenso.barrio);
  const respirar = (): void => {
    cine.tweens.add({
      targets: panza,
      scaleY: 1.55 / DENSIDAD,
      duration: 1300,
      yoyo: true,
      ease: 'Sine.inOut',
    });
    cine.tweens.add({
      targets: vecinos,
      y: '-=16',
      duration: 1300,
      yoyo: true,
      ease: 'Sine.inOut',
    });
  };
  await cine.esperar(1500);
  sonido.efecto('inspira');
  respirar();
  await cine.esperar(1300);
  sonido.efecto('espira');
  await cine.esperar(900);
  await cine.decir(RELATO.descenso.sueno);
  for (const vecino of vecinos) {
    sonido.efecto('bostezo');
    const onda = cine.poner(vecino.x + 26, vecino.y - 74, 'bostecillo', 0.9);
    cine.tweens.add({
      targets: onda,
      x: '+=54',
      alpha: 0,
      duration: 800,
      onComplete: () => onda.destroy(),
    });
    cine.tweens.add({ targets: vecino, scaleY: '*=1.12', duration: 260, yoyo: true });
    await cine.esperar(560);
  }
  await cine.decir(RELATO.descenso.regidor);
  // El Regidor pide silencio: él sabe encima de qué viven.
  cine.tweens.add({
    targets: regidor,
    angle: { from: -7, to: 7 },
    duration: 130,
    yoyo: true,
    repeat: 3,
    onComplete: () => regidor.setAngle(0),
  });
  sonido.efecto('vapor');
  await cine.esperar(700);
  sonido.efecto('ronquido');
  cine.tweens.add({ targets: nariz, scaleX: 1.12 / DENSIDAD, duration: 420, yoyo: true });
  for (const dx of [-34, 40]) {
    const aire = cine.poner(1764 + dx, 530, 'vapor', 1.2);
    cine.tweens.add({ targets: aire, y: 400, scale: 2.8 / DENSIDAD, alpha: 0, duration: 1200 });
  }
  await cine.esperar(1500);
}
