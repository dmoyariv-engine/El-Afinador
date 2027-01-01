import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import {
  contestacion,
  HONDO,
  nota,
  pistonesPara,
  SIN_APRETAR,
  tocarCorneta,
  TOQUES,
  type EstadoToques,
  type Pistones,
} from '../logica/toques';
import { Boton } from './Boton';
import { Mano } from './Mano';
import { ALTO, ANCHO, cambiarPieza, DENSIDAD, pieza, resplandor } from './piezas';
import { Soldado } from './Soldado';
import { zonaTactil } from './zona';

const VARAS = { x: 700, y: 424, paso: 190, escala: 1.4 };
const CORNETA = { x: 500, y: 596, escala: 1.5 };
const PISTON = 54 * CORNETA.escala;
const CENTINELA = { x: 150, y: 436, escala: 1.5 };
const SOPLAR = { x: 990, y: 596 };
/** El aro del centinela y el suyo van algo separados, para que se vean si coinciden. */
const LADO = 15;
const ESPERA_AYUDA = 40000;

/** Altura de una nota en una vara: cuanto más baja, más abajo. */
export const alturaEnVara = (nota: number, escala: number): number =>
  -(26 + (HONDO - nota) * 28) * escala;

/**
 * El centinela da un toque y hay que contestarle. En cada vara, el aro rojo es lo que ha tocado él; el azul
 * baja y sube con los pistones y enseña lo que sonará al soplar. Devuelve si se ha contestado a todo.
 */
export async function contestarAlCentinela(
  scene: Phaser.Scene,
  recuerdo: { toques: EstadoToques },
): Promise<boolean> {
  const { scrollX, scrollY } = scene.cameras.main;
  const izquierda = scrollX + (ANCHO * (DENSIDAD - 1)) / 2;
  const arriba = scrollY + (ALTO * (DENSIDAD - 1)) / 2;
  const capa = scene.add.container(izquierda, arriba).setDepth(2).setAlpha(0);
  const esperar = (ms: number): Promise<void> =>
    new Promise((seguir) => scene.time.delayedCall(ms, seguir));
  let pistones: Pistones = SIN_APRETAR;
  let ocupado = true;

  const centinela = new Soldado(scene, CENTINELA.x, CENTINELA.y, CENTINELA.escala);
  const luz = resplandor(scene, 0, 0, 96).setAlpha(0);
  const varas = scene.add.container(0, 0);
  const llaves = [0, 1, 2].map((i) =>
    pieza(
      scene,
      CORNETA.x + (i - 1) * PISTON,
      CORNETA.y - 32 * CORNETA.escala,
      'piston_alto',
    ).setScale(CORNETA.escala / DENSIDAD),
  );
  capa.add([
    scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x140a08, 0.86).setInteractive(),
    luz,
    centinela,
    varas,
    ...llaves,
    pieza(scene, CORNETA.x, CORNETA.y, 'corneta_grande').setScale(CORNETA.escala / DENSIDAD),
  ]);
  scene.tweens.add({ targets: capa, alpha: 1, duration: 220 });
  const mano = new Mano(scene);
  mano.imagen.setDepth(4);

  type Vara = {
    readonly x: number;
    readonly rojo: Phaser.GameObjects.Image;
    readonly azul: Phaser.GameObjects.Image;
  };
  let puestas: readonly Vara[] = [];
  const toque = (): readonly number[] => TOQUES[recuerdo.toques.ronda] ?? [];

  const plantar = (): void => {
    varas.removeAll(true);
    const cuantas = toque().length;
    puestas = toque().map((_, i) => {
      const x = VARAS.x + (i - (cuantas - 1) / 2) * VARAS.paso;
      const medio = VARAS.y + alturaEnVara(HONDO / 2, VARAS.escala);
      varas.add(pieza(scene, x, VARAS.y, 'vara_toques').setScale(VARAS.escala / DENSIDAD));
      const aros = (['aro_rojo', 'aro_azul'] as const).map((cual, n) =>
        pieza(scene, x + (n ? LADO : -LADO), medio, cual)
          .setScale(VARAS.escala / DENSIDAD)
          .setAlpha(0),
      );
      varas.add(aros);
      return { x, rojo: aros[0]!, azul: aros[1]! };
    });
  };
  const subir = (aro: Phaser.GameObjects.Image, a: number, ms = 170): void => {
    scene.tweens.add({
      targets: aro,
      alpha: 1,
      y: VARAS.y + alturaEnVara(a, VARAS.escala),
      duration: ms,
      ease: 'Back.out',
    });
  };
  /** El aro azul de la vara que toca sube y baja con los pistones. */
  const apuntar = (): void => {
    const { dadas } = recuerdo.toques;
    puestas.forEach(({ x, azul }, i) => {
      if (i === dadas) {
        luz.setPosition(x, VARAS.y - 180).setAlpha(0.42);
        subir(azul, nota(pistones));
      } else if (i > dadas) azul.setAlpha(0);
    });
    llaves.forEach((llave, i) => cambiarPieza(llave, pistones[i] ? 'piston_bajo' : 'piston_alto'));
  };
  const llamar = async (): Promise<void> => {
    ocupado = true;
    luz.setAlpha(0);
    await esperar(300);
    for (const [i, grave] of toque().entries()) {
      centinela.saludar(260);
      sonido.corneta(grave);
      subir(puestas[i]!.rojo, grave);
      await esperar(470);
    }
    apuntar();
    ocupado = false;
  };
  const senalar = (): void => {
    const buenos = pistonesPara(recuerdo.toques);
    if (!buenos) return;
    const falta = buenos.findIndex((apretado, i) => apretado !== pistones[i]);
    const a = falta < 0 ? SOPLAR : { x: CORNETA.x + (falta - 1) * PISTON, y: CORNETA.y - 90 };
    mano.señalar({ x: izquierda + a.x, y: arriba + a.y });
  };
  let ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);
  const tocado = (): void => {
    mano.señalar(null);
    ayuda.remove();
    ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);
  };

  const contestado = await new Promise<boolean>((resolver) => {
    const zonas = [0, 1, 2].map((i) =>
      zonaTactil(
        scene,
        izquierda + CORNETA.x + (i - 1) * PISTON,
        arriba + CORNETA.y - 34,
        PISTON - 2,
        170,
      )
        .setDepth(3)
        .on(Phaser.Input.Events.POINTER_DOWN, () => {
          if (ocupado) return;
          tocado();
          pistones = pistones.map((estaba, n) =>
            n === i ? !estaba : estaba,
          ) as unknown as Pistones;
          sonido.efecto('valvula');
          apuntar();
        }),
    );
    // Tocar al centinela hace que lo repita.
    const otra = zonaTactil(scene, izquierda + CENTINELA.x, arriba + 330, 170, 260)
      .setDepth(3)
      .on(Phaser.Input.Events.POINTER_UP, () => {
        if (ocupado) return;
        tocado();
        void llamar();
      });
    const soplar = new Boton(scene, izquierda + SOPLAR.x, arriba + SOPLAR.y, {
      icono: 'corneta',
      lado: 150,
      escala: 0.95,
      alPulsar: () => {
        if (ocupado) return;
        tocado();
        void contestar();
      },
    }).setDepth(3);
    const cerrar = new Boton(scene, izquierda + 1186, arriba + 630, {
      icono: 'cerrar',
      escala: 0.7,
      alPulsar: () => {
        if (!ocupado) acabar(false);
      },
    }).setDepth(3);
    const acabar = (listo: boolean): void => {
      for (const zona of [...zonas, otra]) zona.destroy();
      soplar.destroy();
      cerrar.destroy();
      resolver(listo);
    };
    const contestar = async (): Promise<void> => {
      ocupado = true;
      const { dadas } = recuerdo.toques;
      const suya = nota(pistones);
      const debida = toque()[dadas]!;
      const { estado, efecto } = tocarCorneta(recuerdo.toques, pistones);
      recuerdo.toques = estado;
      sonido.corneta(suya);
      const { azul } = puestas[dadas]!;
      scene.tweens.add({ targets: azul, scale: '*=1.25', duration: 110, yoyo: true });
      await esperar(420);
      if (efecto === 'mal') {
        centinela.negar();
        sonido.efecto('carraca');
        // Enseña dónde quedaba lo suyo respecto a la mitad: cuanto se aleja uno, se aleja el otro.
        sonido.corneta(debida, 0.06);
        await esperar(620);
        apuntar();
        ocupado = false;
        return;
      }
      if (efecto === 'bien') {
        centinela.taconear();
        apuntar();
        ocupado = false;
        return;
      }
      luz.setAlpha(0);
      centinela.saludar(900);
      sonido.efecto(efecto === 'pasa' ? 'fanfarria' : 'acierto');
      puestas.forEach(({ rojo, azul: otro }) =>
        scene.tweens.add({
          targets: [rojo, otro],
          y: '-=18',
          duration: 160,
          yoyo: true,
          repeat: 1,
        }),
      );
      await esperar(1000);
      if (efecto === 'pasa') {
        acabar(true);
        return;
      }
      pistones = SIN_APRETAR;
      plantar();
      await llamar();
    };
    plantar();
    // Lo que ya había contestado en esta ronda se queda puesto.
    puestas.slice(0, recuerdo.toques.dadas).forEach(({ azul }, i) => {
      subir(azul, contestacion(toque()[i]!));
    });
    void llamar();
  });
  ayuda.remove();
  scene.tweens.add({ targets: capa, alpha: 0, duration: 220, onComplete: () => capa.destroy() });
  mano.imagen.destroy();
  return contestado;
}
