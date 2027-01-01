import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { BARRIOS, PASOS, type Pantalla } from '../datos/aventura';
import { barrio, hayPaso, puedeEntrar, type Partida } from '../logica/partida';
import { ALTO, ANCHO, borde, DENSIDAD, pieza, traerGrupo } from './piezas';
import { zonaTactil } from './zona';

/** Cada pantalla en su sitio del barrio: arriba lo alto y abajo lo hondo. */
const SITIO: Record<Pantalla, readonly [x: number, y: number]> = {
  llegada: [140, 470],
  calle: [380, 470],
  tejados: [380, 250],
  taller: [620, 370],
  galeria: [860, 370],
  sotano: [860, 580],
  desvan: [740, 170],
  pasarela: [1110, 470],
  puente: [1110, 300],
  camara: [980, 130],
  pozo: [500, 104],
  curtiduria: [190, 262],
  plaza: [500, 262],
  entonadores: [900, 262],
  mina: [410, 446],
  columnas: [1010, 446],
  garganta: [720, 610],
  muralla: [190, 480],
  patio: [470, 480],
  banda: [470, 300],
  palomar: [470, 120],
  fundicion: [760, 480],
  torre: [790, 230],
  bastion: [1050, 300],
};
const FICHA = { ancho: 196, alto: 116 };
/** Por dónde se pasa de un barrio al de arriba o al de abajo. */
const FLECHA = { x: 1206, arriba: 190, abajo: 620 };

/** Una pantalla en pequeño, con su marco. Hace falta haber traído el grupo del mapa. */
export function miniatura(
  scene: Phaser.Scene,
  pantalla: Pantalla,
  aqui = false,
): Phaser.GameObjects.Container {
  return scene.add.container(0, 0, [
    scene.add
      .rectangle(0, 0, FICHA.ancho, FICHA.alto, aqui ? 0xf3e2b8 : 0x6a4826)
      .setStrokeStyle(4, 0x1a0f07),
    pieza(scene, 0, 0, `mini_${pantalla}`),
  ]);
}

/** Enseña las zonas conocidas y sus caminos. Devuelve a cuál se quiere ir, o null si se cierra. */
export async function abrirMapa(scene: Phaser.Scene, partida: Partida): Promise<Pantalla | null> {
  await traerGrupo(scene, 'mapa');
  const izquierda = borde(scene);
  const sombra = scene.add
    .rectangle(izquierda + ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.86)
    .setDepth(2)
    .setAlpha(0);
  scene.tweens.add({ targets: sombra, alpha: 1, duration: 200 });
  let cual = barrio(partida);
  for (;;) {
    const elegida = await elegirEnBarrio(scene, partida, cual);
    sonido.efecto('boton');
    if (typeof elegida === 'number') {
      cual = elegida;
      continue;
    }
    scene.tweens.add({
      targets: sombra,
      alpha: 0,
      duration: 180,
      onComplete: () => sombra.destroy(),
    });
    return elegida;
  }
}

/** Un barrio cada vez. Un número es el barrio que se quiere ver. */
async function elegirEnBarrio(
  scene: Phaser.Scene,
  partida: Partida,
  cual: number,
): Promise<Pantalla | number | null> {
  const conocida = (pantalla: Pantalla): boolean => partida.visitadas.includes(pantalla);
  const abierta = (pantalla: Pantalla): boolean => puedeEntrar(partida, pantalla);
  const suyas = BARRIOS[cual]!.pantallas;
  const izquierda = borde(scene);
  const caminos = scene.add.graphics();
  const capa = scene.add.container(izquierda, 0, [caminos]).setDepth(2).setAlpha(0);

  for (const [a, , b] of PASOS) {
    if (!hayPaso(partida, a, b)) continue;
    const dentro = [a, b].filter((p) => suyas.includes(p));
    if (!dentro.length) continue;
    const [ax, ay] = SITIO[dentro[0]!];
    // Lo que sale del barrio se pierde por arriba o por abajo.
    const [bx, by] = dentro[1] ? SITIO[dentro[1]] : [ax, suyas.includes(a) ? ALTO + 20 : -20];
    for (const [ancho, color] of [
      [16, 0x1a0f07],
      [8, 0xa5823f],
    ] as const) {
      caminos.lineStyle(ancho, color).lineBetween(ax, ay, bx, by);
    }
  }
  const pantallas = suyas.filter((p) => conocida(p) || abierta(p));
  for (const pantalla of pantallas) {
    const [x, y] = SITIO[pantalla];
    const aqui = pantalla === partida.pantalla;
    if (!conocida(pantalla)) {
      capa.add(pieza(scene, x, y, 'pista_oculta'));
      continue;
    }
    capa.add(miniatura(scene, pantalla, aqui).setPosition(x, y));
    if (aqui) capa.add(pieza(scene, x + 4, y + 56, 'afinador_cabeza').setScale(1.1 / DENSIDAD));
  }
  const otros = [cual - 1, cual + 1].filter((otro) => BARRIOS[otro]?.pantallas.some(conocida));
  for (const otro of otros) {
    const arriba = otro < cual;
    const flecha = pieza(scene, FLECHA.x, arriba ? FLECHA.arriba : FLECHA.abajo, 'salida');
    capa.add(flecha.setScale(1.3 / DENSIDAD).setAngle(arriba ? -90 : 90));
  }
  scene.tweens.add({ targets: capa, alpha: 1, duration: 200 });

  const elegida = await new Promise<Pantalla | number | null>((resolver) => {
    const zonas = [zonaTactil(scene, izquierda + ANCHO / 2, ALTO / 2, ANCHO, ALTO).setDepth(2)];
    const cerrar = (destino: Pantalla | number | null) => (): void => {
      for (const zona of zonas) zona.destroy();
      resolver(destino);
    };
    zonas[0]!.once(Phaser.Input.Events.POINTER_UP, cerrar(null));
    for (const pantalla of pantallas) {
      if (!conocida(pantalla) || !abierta(pantalla) || pantalla === partida.pantalla) continue;
      const [x, y] = SITIO[pantalla];
      const zona = zonaTactil(scene, izquierda + x, y, FICHA.ancho, FICHA.alto).setDepth(3);
      zonas.push(zona.once(Phaser.Input.Events.POINTER_UP, cerrar(pantalla)));
    }
    for (const otro of otros) {
      const y = otro < cual ? FLECHA.arriba : FLECHA.abajo;
      const zona = zonaTactil(scene, izquierda + FLECHA.x, y, 130, 130).setDepth(3);
      zonas.push(zona.once(Phaser.Input.Events.POINTER_UP, cerrar(otro)));
    }
  });
  scene.tweens.add({
    targets: capa,
    alpha: 0,
    duration: 180,
    onComplete: () => capa.destroy(),
  });
  return elegida;
}
