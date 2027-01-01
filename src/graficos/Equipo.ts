import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import { CABEN_EN_DUELO, OFICIOS, type IdCompanero } from '../datos/companeros';
import type { IdCriatura } from '../datos/criaturas';
import { Boton } from './Boton';
import { oscurecer } from './Eleccion';
import { ANCHO, borde, COLOR, DENSIDAD, pieza, resplandor } from './piezas';
import { zonaTactil } from './zona';

const RETRATO = { y: 372, paso: 206, escala: 1.12, sube: 46, zona: 190 };
const OFICIO = { x: 58, y: 62 };
const APAGADO = 0x6f655a;
const LISTO = { x: 0, y: 606 };

/** Con quién se entró la última vez, para no tener que repetirlo si se pierde. */
const ultimo = new Map<IdCriatura, readonly IdCompanero[]>();

/**
 * Antes de un combate, si viajan más compañeros de los que caben, se escoge con quién se entra. Los que van
 * dan un paso al frente; al tocar a otro, el que más tiempo llevaba le deja el sitio.
 */
export async function formarEquipo(
  scene: Phaser.Scene,
  criatura: IdCriatura,
  candidatos: readonly IdCompanero[],
): Promise<readonly IdCompanero[]> {
  if (candidatos.length <= CABEN_EN_DUELO) return candidatos;
  const centro = borde(scene) + ANCHO / 2;
  const capa: Phaser.GameObjects.GameObject[] = [oscurecer(scene).setInteractive()];
  const anterior = ultimo.get(criatura)?.filter((quien) => candidatos.includes(quien)) ?? [];
  let van: readonly IdCompanero[] =
    anterior.length === CABEN_EN_DUELO ? anterior : candidatos.slice(0, CABEN_EN_DUELO);

  const retratos = candidatos.map((quien, i) => {
    const x = centro + (i - (candidatos.length - 1) / 2) * RETRATO.paso;
    const luz = resplandor(scene, 0, 0, 170, COLOR.luz);
    const cara = pieza(scene, 0, 0, `boton_${quien}`).setScale(RETRATO.escala / DENSIDAD);
    const oficio = pieza(scene, OFICIO.x, OFICIO.y, `oficio_${OFICIOS[criatura][quien]!}`);
    const marco = scene.add.container(x, RETRATO.y + 60, [luz, cara, oficio]).setAlpha(0);
    scene.tweens.add({ targets: marco, alpha: 1, delay: 120 + i * 80, duration: 260 });
    capa.push(marco);
    return { quien, x, luz, cara, marco };
  });
  const colocar = (ms: number): void => {
    for (const { quien, luz, cara, marco } of retratos) {
      const va = van.includes(quien);
      cara.setTint(va ? 0xffffff : APAGADO);
      scene.tweens.add({ targets: luz, alpha: va ? 0.75 : 0, duration: ms });
      scene.tweens.add({
        targets: marco,
        y: RETRATO.y - (va ? RETRATO.sube : 0),
        scale: va ? 1.08 : 0.92,
        duration: ms,
        ease: 'Back.out',
      });
    }
  };
  colocar(420);
  sonido.efecto('llamada');

  let listo!: Boton;
  await new Promise<void>((seguir) => {
    for (const { quien, x } of retratos) {
      const zona = zonaTactil(scene, x, RETRATO.y - 10, RETRATO.zona, 260);
      zona.on(Phaser.Input.Events.POINTER_UP, () => {
        if (van.includes(quien)) return;
        sonido.efecto('llamada');
        van = [...van.slice(1), quien];
        colocar(260);
      });
      capa.push(zona);
    }
    listo = new Boton(scene, centro + LISTO.x, LISTO.y, { icono: 'si', alPulsar: seguir });
  });
  sonido.efecto('acierto');
  listo.destroy();
  ultimo.set(criatura, van);
  await new Promise<void>((seguir) => {
    scene.tweens.add({ targets: capa, alpha: 0, duration: 240, onComplete: () => seguir() });
  });
  for (const cosa of capa) cosa.destroy();
  return candidatos.filter((quien) => van.includes(quien));
}
