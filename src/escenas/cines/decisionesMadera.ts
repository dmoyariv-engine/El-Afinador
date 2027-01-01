import type * as Phaser from 'phaser';
import { sonido } from '../../audio/sonido';
import type { Desenlace, Opcion } from '../../datos/aventura';
import { textoDe } from '../../datos/textos';
import { Afinador } from '../../graficos/Afinador';
import { montarCamara, NIDO, REGISTRO } from '../../graficos/camara';
import { Criatura } from '../../graficos/Criatura';
import { pasearVecinos, SITIO_RIVAL, SUELO } from '../../graficos/escenario';
import { Guardiana } from '../../graficos/Guardiana';
import { COLOR, DENSIDAD } from '../../graficos/piezas';
import { montarPuente } from '../../graficos/puente';
import { montarTaller } from '../../graficos/taller';
import { Zancuda } from '../../graficos/Zancuda';
import { nuevaPartida, type Partida } from '../../logica/partida';
import type { Cine, Guion } from '../Cine';

const CAMINO = 606;
const FRAGUA = { x: 836, tamano: 0.75 };
const VACIO = 1028;
const CLARABOYA = { x: 675, y: 14 };
const CAMPANA = { x: 560, y: 292 };
const MONTACARGAS = { x: 1174, y: 494 };
const ESCALA = { x: 206, y: 152 };
const VECINOS = ['paseante_a', 'paseante_b', 'paseante_c'] as const;

/** La pantalla como estaba justo antes de decidir. */
const antes = (cine: Cine, cambio: Partial<Partida>): Partida => ({
  ...(cine.partida ?? nuevaPartida()),
  ...cambio,
});

/** Lo que provoca cada decisión del primer barrio. */
export const decisionesMadera: Record<
  Desenlace<'carcoma' | 'vapor' | 'zancuda' | 'nido'>,
  Guion
> = {
  carcoma_seQueda: { grupo: 'barrio1', fondos: ['fondo_taller'], contar: fragua },
  carcoma_acompana: { grupo: 'barrio1', fondos: ['fondo_taller'], contar: encoger },
  vapor_casas: {
    grupo: 'barrio1',
    fondos: ['fondo_ciudad', 'ciudad_luces_a', 'ciudad_luces_b', 'ciudad_luces_c', 'fondo_galeria'],
    contar: calor,
  },
  vapor_organo: {
    grupo: 'barrio1',
    fondos: ['fondo_sotano', 'fondo_calle_lejos', 'fondo_calle'],
    contar: montacargas,
  },
  zancuda_seQueda: { grupo: 'barrio1', fondos: ['fondo_puente'], contar: puente },
  zancuda_acompana: {
    grupo: 'barrio1',
    fondos: ['fondo_puente', 'fondo_desvan'],
    contar: claraboya,
  },
  nido_campana: { grupo: 'barrio1', fondos: ['fondo_camara'], contar: (c) => nido(c, 'campana') },
  nido_viaje: { grupo: 'barrio1', fondos: ['fondo_camara'], contar: (c) => nido(c, 'viaje') },
  nido_tubo: { grupo: 'barrio1', fondos: ['fondo_camara'], contar: (c) => nido(c, 'tubo') },
};

/** Carcoma se pone a soplar donde siempre, y el taller se enciende. */
async function fragua(cine: Cine): Promise<void> {
  const [pasa, queda] = textoDe('carcoma', 'seQueda').pasa;
  let carcoma!: Criatura;
  let encender!: (ms: number) => void;
  await cine.plano(() => {
    ({ encender } = cine.montar(() => montarTaller(cine, antes(cine, { carcoma: null }))));
    carcoma = cine.animar(new Criatura(cine, 640, SUELO, 'afinada').setScale(-1, 1));
    cine.encuadre({ x: 723, y: 360, zoom: 1.15 }, { x: 870, y: 390, zoom: 1.56 }, 7600);
  });
  await cine.decir(pasa);
  cine.tweens.add({
    targets: carcoma,
    x: FRAGUA.x,
    scaleX: -FRAGUA.tamano,
    scaleY: FRAGUA.tamano,
    duration: 1000,
    ease: 'Sine.inOut',
  });
  await cine.esperar(1150);
  for (let i = 0; i < 2; i++) {
    carcoma.mostrar('inflarse');
    sonido.gesto('inflarse');
    await cine.esperar(750);
    carcoma.mostrar('afinada');
    sonido.efecto('fragua');
    if (!i) encender(700);
    cine.onda(1010, 460, COLOR.luz, 4, 900);
    await cine.esperar(900);
  }
  await cine.decir(queda);
  sonido.concierto(1, 1);
  await cine.esperar(3000);
}

/** Se desinfla hasta caber detrás del afinador y se marchan juntos. La fragua, a oscuras. */
async function encoger(cine: Cine): Promise<void> {
  const [pasa, tocala] = textoDe('carcoma', 'acompana').pasa;
  let carcoma!: Criatura;
  let afinador!: Afinador;
  await cine.plano(() => {
    cine.montar(() => montarTaller(cine, antes(cine, { carcoma: null })));
    carcoma = cine.animar(new Criatura(cine, SITIO_RIVAL, SUELO, 'afinada'));
    afinador = cine.meter(new Afinador(cine, 470, CAMINO).setScale(1.3).llevarDiapason());
    cine.encuadre({ x: 640, y: 380, zoom: 1.1 }, { x: 680, y: 420, zoom: 1.35 }, 5200);
  });
  await cine.decir(pasa);
  await cine.esperar(500);
  carcoma.mostrar('aflojarse');
  sonido.gesto('aflojarse');
  cine.tweens.add({
    targets: carcoma,
    scale: 0.5,
    x: 330,
    y: CAMINO - 14,
    duration: 1000,
    ease: 'Back.in',
  });
  await cine.esperar(1050);
  carcoma.mostrar('afinada');
  carcoma.scaleX = -0.5;
  sonido.efecto('acierto');
  void afinador.hacer('saludo');
  await cine.esperar(1300);
  await cine.decir(tocala);
  await pasear(cine, afinador, carcoma, 700, 3000);
}

/** El afinador echa a andar hacia la derecha y quien va con él lo sigue. */
async function pasear(
  cine: Cine,
  afinador: Afinador,
  companero: Phaser.GameObjects.Container,
  lejos: number,
  ms: number,
): Promise<void> {
  const { y } = companero;
  afinador.mirarA(afinador.x + lejos);
  afinador.andar();
  cine.tweens.add({ targets: [afinador, companero], x: `+=${lejos}`, duration: ms });
  cine.tweens.add({
    targets: companero,
    y: y - 9,
    duration: 170,
    yoyo: true,
    repeat: Math.floor(ms / 340) - 1,
    ease: 'Quad.out',
  });
  await cine.esperar(ms);
  afinador.parar();
}

/** Las ventanas se encienden con el vapor, y los vecinos descuelgan una escala. */
async function calor(cine: Cine): Promise<void> {
  const [pasa, escala] = textoDe('vapor', 'casas').pasa;
  const luces: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_ciudad');
    cine.poner(0, 0, 'ciudad_luces_a');
    for (const parte of ['b', 'c'] as const) {
      luces.push(cine.poner(0, 0, `ciudad_luces_${parte}`).setAlpha(0));
    }
    cine.encuadre({ x: 700, y: 520, zoom: 1.5 }, { x: 640, y: 380, zoom: 1.2 }, 5200);
  });
  await cine.decir(pasa);
  sonido.efecto('vapor');
  // Por las chimeneas sale lo que sobra.
  const CHIMENEAS = [
    [386, 438],
    [590, 468],
    [770, 486],
    [1096, 444],
    [940, 330],
  ] as const;
  for (let i = 0; i < 15; i++) {
    const [x, y] = CHIMENEAS[i % CHIMENEAS.length]!;
    const nube = cine.poner(x, y, 'vapor', 0.5).setAlpha(0);
    cine.tweens.add({
      targets: nube,
      y: y - 130,
      x: x + 30,
      scale: 1.5 / DENSIDAD,
      alpha: { from: 0.8, to: 0 },
      delay: i * 230,
      duration: 1700,
    });
  }
  for (const luz of luces) {
    await cine.esperar(1000);
    sonido.efecto('farol');
    cine.tweens.add({ targets: luz, alpha: 1, duration: 500 });
  }
  sonido.concierto(1, 1);
  await cine.esperar(1500);

  let baja!: Phaser.GameObjects.Image;
  let afinador!: Afinador;
  const vecinos: Phaser.GameObjects.Image[] = [];
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_galeria');
    baja = cine.poner(ESCALA.x, ESCALA.y - 420, 'escala');
    afinador = cine.meter(new Afinador(cine, 430, CAMINO).setScale(1.3).llevarDiapason());
    VECINOS.forEach((nombre, i) => {
      vecinos.push(cine.poner(600 + i * 96, CAMINO + (i % 2) * 14, nombre, 1.2));
    });
    cine.encuadre({ x: 512, y: 380, zoom: 1.25 }, { x: 470, y: 400, zoom: 1.4 }, 5200);
  });
  await cine.decir(escala);
  afinador.mirarA(ESCALA.x);
  await cine.esperar(500);
  sonido.efecto('carraca');
  cine.tweens.add({ targets: baja, y: ESCALA.y, duration: 900, ease: 'Bounce.out' });
  await cine.esperar(900);
  for (const vecino of vecinos) {
    cine.tweens.add({ targets: vecino, y: '-=22', duration: 220, yoyo: true, repeat: 5 });
  }
  void afinador.hacer('saludo');
  sonido.efecto('acierto');
  await cine.esperar(2400);
}

/** El ascensor de carga arranca. En la calle, sin ventanas encendidas, los vecinos tiritan. */
async function montacargas(cine: Cine): Promise<void> {
  const [pasa, frio] = textoDe('vapor', 'organo').pasa;
  let caja!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_sotano');
    const luz = cine.poner(MONTACARGAS.x, 400, 'destello', 3.4).setTint(COLOR.luz);
    luz.setBlendMode('ADD').setAlpha(0.3);
    cine.tweens.add({ targets: luz, alpha: 0.8, duration: 600, yoyo: true, repeat: -1 });
    caja = cine.poner(MONTACARGAS.x, MONTACARGAS.y, 'montacargas');
    cine.encuadre({ x: 640, y: 360, zoom: 1.1 }, { x: 850, y: 380, zoom: 1.5 }, 2600);
  });
  await cine.decir(pasa);
  sonido.efecto('vapor');
  for (let i = 0; i < 8; i++) {
    const nube = cine.poner(330 + (i % 3) * 40, 90, 'vapor', 0.9);
    cine.tweens.add({
      targets: nube,
      x: '+=520',
      y: 60,
      scale: 1.9 / DENSIDAD,
      alpha: 0,
      delay: i * 260,
      duration: 1500,
    });
  }
  await cine.esperar(1700);
  sonido.efecto('carraca');
  cine.sacudir(500, 0.004);
  cine.tweens.add({ targets: caja, y: '-=620', duration: 2600, ease: 'Sine.in' });
  await cine.esperar(2500);

  await cine.plano(() => {
    cine.poner(0, -90, 'fondo_calle_lejos', 1.34);
    cine.poner(0, 0, 'fondo_calle');
    cine.meter(cine.add.rectangle(1280, 360, 2700, 900, 0x12142c, 0.5));
    // Bien juntos, que es lo único que calienta.
    (['paseante_a', 'paseante_c', 'paseante_b', 'paseante_a', 'paseante_b'] as const).forEach(
      (nombre, i) => {
        const vecino = cine.poner(1120 + i * 40, 596 + (i % 2) * 12, nombre, 1.25);
        cine.tweens.add({
          targets: vecino,
          x: '+=4',
          duration: 55 + i * 6,
          yoyo: true,
          repeat: -1,
        });
      },
    );
    cine.encuadre({ x: 1200, y: 400, zoom: 1.3 }, { x: 1200, y: 490, zoom: 1.9 }, 4600);
  });
  await cine.decir(frio);
  sonido.efecto('viento');
  await cine.esperar(3600);
}

/** Se planta en el hueco, baja el tablero y los vecinos cruzan. Al otro lado, la reja. */
async function puente(cine: Cine): Promise<void> {
  const [pasa, reja] = textoDe('zancuda', 'seQueda').pasa;
  let zancuda!: Zancuda;
  let tablero!: Phaser.GameObjects.Image;
  await cine.plano(() => {
    ({ tablero } = cine.montar(() => montarPuente(cine, antes(cine, { zancuda: null }))));
    zancuda = cine.animar(new Zancuda(cine, SITIO_RIVAL, SUELO, 'afinada'));
    cine.encuadre({ x: 720, y: 380, zoom: 1.15 }, { x: 804, y: 390, zoom: 1.35 }, 5200);
  });
  await cine.decir(pasa);
  cine.tweens.add({ targets: zancuda, x: VACIO, duration: 1100, ease: 'Sine.inOut' });
  await cine.esperar(1150);
  zancuda.mostrar('puente');
  await cine.esperar(300);
  sonido.efecto('porton');
  cine.tweens.add({ targets: tablero, angle: 0, duration: 800, ease: 'Bounce.out' });
  await cine.esperar(600);
  sonido.concierto(1, 1);
  cine.montar(() => pasearVecinos(cine, 1240, 640, SUELO - 4));
  await cine.esperar(3600);
  cine.acercar({ x: 930, y: 420, zoom: 1.85 }, 1400);
  await cine.decir(reja);
  await cine.esperar(1300);
  sonido.efecto('golpeSeco');
  cine.onda(1208, 400, COLOR.crema, 3, 900);
  await cine.esperar(2200);
}

/** El tablero se queda levantado. En el desván, la claraboya por la que los subirá. */
async function claraboya(cine: Cine): Promise<void> {
  const [pasa, desvan] = textoDe('zancuda', 'acompana').pasa;
  let zancuda!: Zancuda;
  let afinador!: Afinador;
  const acompanar = (x: number): void => {
    afinador = cine.meter(new Afinador(cine, x, CAMINO).setScale(1.3).llevarDiapason());
  };
  await cine.plano(() => {
    cine.montar(() => montarPuente(cine, antes(cine, { zancuda: null })));
    zancuda = cine.animar(new Zancuda(cine, SITIO_RIVAL, SUELO, 'afinada'));
    acompanar(470);
    cine.encuadre({ x: 760, y: 370, zoom: 1.1 }, { x: 560, y: 410, zoom: 1.35 }, 5200);
  });
  await cine.decir(pasa);
  await cine.esperar(600);
  sonido.efecto('acierto');
  cine.tweens.add({
    targets: zancuda,
    x: 640,
    y: CAMINO - 14,
    scale: 0.5,
    duration: 1100,
    ease: 'Sine.inOut',
  });
  await cine.esperar(1200);
  void afinador.hacer('saludo');
  await cine.esperar(2200);

  await cine.plano(() => {
    cine.poner(0, 0, 'fondo_desvan');
    cine.poner(CLARABOYA.x, CLARABOYA.y, 'claraboya');
    const luz = cine.poner(CLARABOYA.x, 70, 'destello', 5).setTint(0xc8f0c0).setBlendMode('ADD');
    cine.tweens.add({ targets: luz, alpha: 0.5, duration: 800, yoyo: true, repeat: -1 });
    zancuda = cine.animar(new Zancuda(cine, 800, CAMINO - 14, 'afinada').setScale(0.5));
    acompanar(610);
    cine.encuadre({ x: 690, y: 480, zoom: 1.5 }, { x: 680, y: 300, zoom: 1.2 }, 3600);
  });
  await cine.decir(desvan);
  await cine.esperar(700);
  afinador.atender({ x: CLARABOYA.x, y: 60 });
  await cine.esperar(900);
  // Se estira cuanto puede: llega de sobra.
  sonido.efecto('carraca');
  cine.tweens.add({ targets: zancuda, scaleY: 0.95, duration: 900, yoyo: true, ease: 'Back.out' });
  cine.onda(CLARABOYA.x, 60, COLOR.crema, 4, 1000);
  await cine.esperar(2300);
}

/** El nido acaba donde se ha decidido, y queda a la vista el trapo rojo del registro. */
async function nido(cine: Cine, cual: Opcion<'nido'>): Promise<void> {
  const [pasa, falta] = textoDe('nido', cual).pasa;
  let guardiana!: Guardiana;
  let cesto!: Phaser.GameObjects.Container;
  let campana: Phaser.GameObjects.Image | null = null;
  let afinador!: Afinador;
  await cine.plano(() => {
    ({ nido: cesto } = cine.montar(() => montarCamara(cine, antes(cine, { nido: null }))));
    if (cual === 'campana') {
      campana = cine.poner(CAMPANA.x, -240, 'campana_sol', 1.5);
      cesto.parentContainer.bringToTop(cesto);
    }
    guardiana = cine.animar(new Guardiana(cine, 820, SUELO, 'afinada'));
    afinador = cine.meter(new Afinador(cine, 470, CAMINO).setScale(1.3).llevarDiapason());
    cine.encuadre(
      { x: 850, y: 400, zoom: 1.5 },
      { x: cual === 'tubo' ? 766 : 660, y: 390, zoom: 1.25 },
      3800,
    );
  });
  await cine.decir(pasa);
  await cine.esperar(400);
  const mover = async (x: number, y: number, scale: number): Promise<void> => {
    cesto.parentContainer.bringToTop(cesto);
    cine.tweens.add({ targets: cesto, x, scale, duration: 1200, ease: 'Sine.inOut' });
    cine.tweens.add({ targets: cesto, y, duration: 1200, ease: 'Back.in' });
    await cine.esperar(1250);
    sonido.efecto('polluelo');
  };
  if (campana) {
    sonido.efecto('porton');
    cine.tweens.add({ targets: campana, y: CAMPANA.y - 252, duration: 900, ease: 'Bounce.out' });
    await cine.esperar(950);
    await mover(CAMPANA.x, CAMPANA.y, 0.7);
  } else if (cual === 'viaje') {
    await mover(afinador.sitioCaja.x, afinador.sitioCaja.y - 6, 0.62);
    cesto.setVisible(false);
    afinador.llevarNido();
    guardiana.mostrar('inflarse');
    cine.tweens.add({
      targets: guardiana,
      x: 640,
      y: CAMINO - 14,
      scale: 0.5,
      duration: 800,
      ease: 'Back.in',
    });
    await cine.esperar(850);
    guardiana.mostrar('afinada');
  } else {
    cine.tweens.add({
      targets: guardiana,
      x: NIDO.x,
      y: NIDO.y - 14,
      scale: 0.42,
      duration: 1300,
      ease: 'Sine.inOut',
    });
    await cine.esperar(1350);
  }
  for (let i = 0; i < 3; i++) {
    sonido.efecto('polluelo');
    await cine.esperar(520);
  }
  cine.acercar({ x: 400, y: 430, zoom: 1.6 }, 1300);
  await cine.decir(falta);
  afinador.mirarA(REGISTRO.x);
  await cine.esperar(1300);
  sonido.efecto('tela');
  cine.onda(REGISTRO.x, REGISTRO.y, 0xd8452e, 3, 1000);
  await cine.esperar(2000);
}
