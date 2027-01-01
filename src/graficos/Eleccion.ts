import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { DECISIONES, type Decision, type Opcion } from '../datos/aventura';
import { DILEMAS, ROTULO, textoDe } from '../datos/textos';
import { Boton } from './Boton';
import { escribir, TINTAS } from './letra';
import { ALTO, ANCHO, borde, DENSIDAD, pieza, traerGrupo, type NombrePieza } from './piezas';
import { zonaTactil } from './zona';

/** Por encima de todo lo de la pantalla, también de sus botones. */
const ENCIMA = 20;
const CARTA = { y: 340, alto: 500, lamina: 204, titulo: 352, textos: 384, lineas: 100 };
const LAMINA = 0.7;
const MADERA = { fondo: 0x20150c, borde: 0x6b4a2a, elegida: 0x38230f };
const PIE = 652;

interface Carta {
  readonly marco: Phaser.GameObjects.Rectangle;
  readonly lamina: Phaser.GameObjects.Image;
  readonly capa: Phaser.GameObjects.Container;
}

/**
 * Una carta por opción: qué es, qué se gana y qué se pierde. Tocar una la escoge y el botón de abajo la
 * confirma, porque no se puede deshacer.
 */
export async function elegir<D extends Decision>(
  scene: Phaser.Scene,
  decision: D,
): Promise<Opcion<D>> {
  return (await preguntar(scene, decision, null))!;
}

/**
 * Cuando la opción ya está puesta en el propio puzle: se enseña junto a las demás y se pide un sí. Devuelve
 * si se ha confirmado.
 */
export async function confirmar<D extends Decision>(
  scene: Phaser.Scene,
  decision: D,
  puesta: Opcion<D>,
): Promise<boolean> {
  return (await preguntar(scene, decision, puesta)) !== null;
}

async function preguntar<D extends Decision>(
  scene: Phaser.Scene,
  decision: D,
  puesta: Opcion<D> | null,
): Promise<Opcion<D> | null> {
  await traerGrupo(scene, 'decisiones');
  const opciones: readonly Opcion<D>[] = DECISIONES[decision];
  const centro = borde(scene) + ANCHO / 2;
  const ancho = opciones.length > 2 ? 400 : 560;
  const lugar = (i: number): number => centro + (i - (opciones.length - 1) / 2) * (ancho + 18);

  const sombra = scene.add
    .rectangle(centro, ALTO / 2, ANCHO + 400, ALTO + 200, 0x120c07, 0.86)
    .setInteractive()
    .setDepth(ENCIMA);
  const todo: Phaser.GameObjects.GameObject[] = [sombra];
  const poner = <T extends Phaser.GameObjects.Components.Depth & Phaser.GameObjects.GameObject>(
    objeto: T,
  ): T => {
    objeto.setDepth(ENCIMA + 1);
    todo.push(objeto);
    return objeto;
  };
  scene.tweens.add({ targets: sombra, alpha: { from: 0, to: 1 }, duration: 300 });
  poner(escribir(scene, centro, 46, DILEMAS[decision].pregunta, { tamano: 42 }));
  const cartas = opciones.map((opcion, i) => {
    const carta = montarCarta(scene, lugar(i), ancho, decision, opcion);
    poner(carta.capa);
    scene.tweens.add({
      targets: carta.capa,
      alpha: { from: 0, to: 1 },
      y: { from: CARTA.y + 40, to: CARTA.y },
      delay: 200 + i * 160,
      duration: 380,
      ease: 'Back.out',
    });
    return carta;
  });
  const aviso = poner(escribir(scene, centro, PIE, ROTULO.toca, { tamano: 34, color: TINTAS.luz }));
  const latido = scene.tweens.add({
    targets: aviso,
    alpha: 0.45,
    duration: 700,
    yoyo: true,
    repeat: -1,
  });

  const marcar = (cual: number): void => {
    cartas.forEach(({ marco, lamina, capa }, i) => {
      const es = i === cual;
      marco.setStrokeStyle(es ? 7 : 3, es ? 0xffb347 : MADERA.borde);
      marco.setFillStyle(es ? MADERA.elegida : MADERA.fondo, 1);
      scene.tweens.killTweensOf(capa);
      capa.setY(CARTA.y);
      scene.tweens.add({ targets: capa, alpha: es ? 1 : 0.6, duration: 200 });
      scene.tweens.add({
        targets: lamina,
        scale: (es ? LAMINA * 1.07 : LAMINA) / DENSIDAD,
        duration: 220,
        ease: 'Back.out',
      });
    });
  };

  // Un momento para que nadie escoja sin querer con el toque anterior.
  await new Promise<void>((seguir) => scene.time.delayedCall(700, seguir));
  const elegida = await new Promise<Opcion<D> | null>((resolver) => {
    let cual: number | null = null;
    const ofrecer = (): void => {
      latido.stop();
      aviso.setVisible(false);
      const dudas = puesta !== null;
      if (dudas) ponerRespuesta(centro - 300, 'cerrar', ROTULO.otra, null, () => resolver(null));
      ponerRespuesta(centro + (dudas ? 40 : -150), 'si', ROTULO.decide, ROTULO.aviso, () => {
        if (cual !== null) resolver(opciones[cual]!);
      });
    };
    const ponerRespuesta = (
      x: number,
      icono: 'si' | 'cerrar',
      texto: string,
      debajo: string | null,
      alPulsar: () => void,
    ): void => {
      poner(new Boton(scene, x, PIE, { icono, lado: 116, escala: 0.74, alPulsar }));
      const letrero = poner(
        escribir(scene, x + 62, debajo ? PIE - 16 : PIE, texto, {
          tamano: 36,
          color: TINTAS.luz,
        }).setOrigin(0, 0.5),
      );
      if (debajo) {
        poner(escribir(scene, x + 62, PIE + 20, debajo, { tamano: 26 }).setOrigin(0, 0.5));
      }
      const zona = zonaTactil(scene, x + 66 + letrero.width / 2, PIE, letrero.width, 100);
      poner(zona).on(Phaser.Input.Events.POINTER_UP, alPulsar);
    };
    const escoger = (i: number): void => {
      const primera = cual === null;
      if (cual === i) return;
      cual = i;
      sonido.efecto('boton');
      marcar(i);
      if (primera) ofrecer();
    };
    if (puesta !== null) {
      escoger(opciones.indexOf(puesta));
      return;
    }
    opciones.forEach((_, i) => {
      const zona = zonaTactil(scene, lugar(i), CARTA.y, ancho, CARTA.alto);
      poner(zona).on(Phaser.Input.Events.POINTER_UP, () => escoger(i));
    });
  });
  sonido.efecto(elegida === null ? 'boton' : 'acierto');
  for (const objeto of todo) {
    if (objeto instanceof Phaser.GameObjects.Zone || objeto instanceof Boton) objeto.destroy();
  }
  const quedan = todo.filter((objeto) => objeto.active);
  scene.tweens.add({
    targets: quedan,
    alpha: 0,
    delay: elegida === null ? 0 : 250,
    duration: 260,
    onComplete: () => {
      for (const objeto of quedan) objeto.destroy();
    },
  });
  return elegida;
}

function montarCarta<D extends Decision>(
  scene: Phaser.Scene,
  x: number,
  ancho: number,
  decision: D,
  opcion: Opcion<D>,
): Carta {
  const { titulo, gana, pierde } = textoDe(decision, opcion);
  const capa = scene.add.container(x, CARTA.y);
  const tamano = ancho > 500 ? 29 : 26;
  const etiquetas = tamano * 4.15;
  const y = (enPantalla: number): number => enPantalla - CARTA.y;
  const marco = scene.add
    .rectangle(0, 0, ancho, CARTA.alto, MADERA.fondo)
    .setStrokeStyle(3, MADERA.borde);
  const lamina = pieza(scene, 0, y(CARTA.lamina), `vineta_${decision}_${opcion}` as NombrePieza);
  lamina.setScale(LAMINA / DENSIDAD);
  capa.add([
    marco,
    lamina,
    escribir(scene, 0, y(CARTA.titulo), titulo, { tamano: 34, color: TINTAS.luz }),
  ]);
  for (const [i, [etiqueta, texto, color]] of (
    [
      [ROTULO.gana, gana, TINTAS.gana],
      [ROTULO.pierde, pierde, TINTAS.pierde],
    ] as const
  ).entries()) {
    const alto = y(CARTA.textos) + i * CARTA.lineas;
    const izquierda = -ancho / 2 + 18;
    capa.add([
      escribir(scene, izquierda, alto, etiqueta, { tamano, color }).setOrigin(0),
      escribir(scene, izquierda + etiquetas, alto, texto, {
        tamano,
        ancho: ancho - etiquetas - 30,
        alinear: 'left',
      }).setOrigin(0),
    ]);
  }
  return { marco, lamina, capa };
}

export function oscurecer(scene: Phaser.Scene): Phaser.GameObjects.Rectangle {
  const sombra = scene.add
    .rectangle(borde(scene) + ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.72)
    .setAlpha(0);
  scene.tweens.add({ targets: sombra, alpha: 1, duration: 300 });
  return sombra;
}
