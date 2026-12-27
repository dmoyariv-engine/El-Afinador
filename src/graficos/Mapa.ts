import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { PASOS, type Pantalla } from '../datos/aventura';
import { hayPaso, puedeEntrar, type Partida } from '../logica/partida';
import { ALTO, ANCHO, borde, DENSIDAD, pieza } from './piezas';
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
};
const FICHA = { ancho: 196, alto: 116 };

/** Enseña las zonas conocidas y sus caminos. Devuelve a cuál se quiere ir, o null si se cierra. */
export async function abrirMapa(scene: Phaser.Scene, partida: Partida): Promise<Pantalla | null> {
  const conocida = (pantalla: Pantalla): boolean => partida.visitadas.includes(pantalla);
  const abierta = (pantalla: Pantalla): boolean => puedeEntrar(partida, pantalla);
  const sombra = scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.86);
  const caminos = scene.add.graphics();
  const izquierda = borde(scene);
  const capa = scene.add.container(izquierda, 0, [sombra, caminos]).setDepth(2).setAlpha(0);

  for (const [a, , b] of PASOS) {
    if (!hayPaso(partida, a, b)) continue;
    const [ax, ay] = SITIO[a];
    const [bx, by] = SITIO[b];
    for (const [ancho, color] of [
      [16, 0x1a0f07],
      [8, 0xa5823f],
    ] as const) {
      caminos.lineStyle(ancho, color).lineBetween(ax, ay, bx, by);
    }
  }
  const pantallas = (Object.keys(SITIO) as Pantalla[]).filter((p) => conocida(p) || abierta(p));
  for (const pantalla of pantallas) {
    const [x, y] = SITIO[pantalla];
    const aqui = pantalla === partida.pantalla;
    if (!conocida(pantalla)) {
      capa.add(pieza(scene, x, y, 'pista_oculta'));
      continue;
    }
    capa.add([
      scene.add
        .rectangle(x, y, FICHA.ancho, FICHA.alto, aqui ? 0xf3e2b8 : 0x6a4826)
        .setStrokeStyle(4, 0x1a0f07),
      pieza(scene, x, y, `mini_${pantalla}`),
    ]);
    if (aqui) capa.add(pieza(scene, x + 4, y + 56, 'afinador_cabeza').setScale(1.1 / DENSIDAD));
  }
  scene.tweens.add({ targets: capa, alpha: 1, duration: 200 });

  const elegida = await new Promise<Pantalla | null>((resolver) => {
    const zonas = [
      zonaTactil(scene, izquierda + ANCHO / 2, ALTO / 2, ANCHO, ALTO).setDepth(2),
    ];
    const cerrar = (destino: Pantalla | null) => (): void => {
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
  });
  sonido.efecto('boton');
  scene.tweens.add({
    targets: capa,
    alpha: 0,
    duration: 180,
    onComplete: () => capa.destroy(),
  });
  return elegida;
}
