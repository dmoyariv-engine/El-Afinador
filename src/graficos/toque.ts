import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import {
  afinada,
  LENGUETA_INICIAL,
  planLengueta,
  rascar,
  ZONAS,
  type EstadoLengueta,
  type Zona,
} from '../logica/lengueta';
import { Boton } from './Boton';
import { Mano } from './Mano';
import { ALTO, ANCHO, COLOR, DENSIDAD, pieza, resplandor } from './piezas';
import { zonaTactil } from './zona';

const BANCO = { x: 300, y: 668 };
/** Donde descansa la rasqueta entre pasada y pasada. */
const REPISA = { x: 560, y: 520 };
/** A qué altura se rasca cada zona, y dónde se apoya la rasqueta. */
const ALTURA: Record<Zona, number> = { punta: 204, medio: 364, base: 516 };
const ONDA = { x: 540, ancho: 640, crestas: 9, alto: 46 };
const DIAPASON_Y = 210;
const LENGUETA_Y = 360;
const ESPERA_AYUDA = 40000;

/**
 * Afinar la lengüeta en el tornillo de banco. Arriba, la onda del diapasón; abajo, la de la lengüeta: hay
 * que rascar hasta que tengan las mismas crestas. Devuelve si se ha afinado.
 */
export async function afinarLengueta(scene: Phaser.Scene): Promise<boolean> {
  let estado: EstadoLengueta = LENGUETA_INICIAL;
  let visto = estado.desvio;
  let fase = 0;
  let ocupado = false;
  const capa = scene.add.container(0, 0).setDepth(2).setAlpha(0);
  const rasqueta = pieza(scene, REPISA.x, REPISA.y, 'rasqueta').setScale(2.4 / DENSIDAD);
  const ondas = scene.add.graphics();
  const sitioDe = (zona: Zona): { readonly x: number; readonly y: number } => ({
    x: BANCO.x,
    y: ALTURA[zona],
  });
  capa.add([
    scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x140a06, 0.86).setInteractive(),
    resplandor(scene, BANCO.x, 330, 330).setAlpha(0.35),
    pieza(scene, BANCO.x, BANCO.y, 'lengueta_grande'),
    rasqueta,
    pieza(scene, ONDA.x - 24, DIAPASON_Y + 6, 'diapason').setScale(1.1 / DENSIDAD),
    pieza(scene, ONDA.x - 24, LENGUETA_Y, 'lengueta').setScale(0.9 / DENSIDAD),
    ondas,
  ]);
  scene.tweens.add({ targets: capa, alpha: 1, duration: 220 });
  const mano = new Mano(scene);
  mano.imagen.setDepth(4);
  const esperar = (ms: number): Promise<void> =>
    new Promise((seguir) => scene.time.delayedCall(ms, seguir));

  /** Una cuerda que ondula con tantas crestas. */
  const onda = (y: number, crestas: number, color: number): void => {
    const puntos = Array.from({ length: 121 }, (_, i) => {
      const t = i / 120;
      const cierra = Math.min(1, t * 9, (1 - t) * 9);
      return new Phaser.Math.Vector2(
        ONDA.x + 20 + t * ONDA.ancho,
        y + Math.sin(t * crestas * Math.PI * 2 - fase) * ONDA.alto * cierra,
      );
    });
    ondas.lineStyle(12, 0x0d0704, 0.9).strokePoints(puntos);
    ondas.lineStyle(6, color).strokePoints(puntos);
  };
  const pintar = (_tiempo: number, delta: number): void => {
    fase += delta * 0.004;
    visto += (estado.desvio - visto) * (1 - Math.exp(-delta / 130));
    ondas.clear();
    onda(DIAPASON_Y, ONDA.crestas, 0xe8c46a);
    onda(LENGUETA_Y, ONDA.crestas + visto, afinada(estado) ? 0xe8c46a : 0xe0834a);
  };
  scene.events.on(Phaser.Scenes.Events.UPDATE, pintar);

  const senalar = (): void => {
    const zona = planLengueta(estado)?.[0];
    if (zona) mano.señalar(sitioDe(zona));
  };
  let ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);

  const lista = await new Promise<boolean>((resolver) => {
    const limar = async (zona: Zona): Promise<void> => {
      if (ocupado) return;
      ocupado = true;
      mano.señalar(null);
      ayuda.remove();
      ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);
      const { x, y } = sitioDe(zona);
      scene.tweens.add({ targets: rasqueta, x, y, duration: 130 });
      await esperar(140);
      sonido.efecto('lima');
      scene.tweens.add({ targets: rasqueta, x: x + 30, duration: 65, yoyo: true, repeat: 2 });
      for (let i = 0; i < 4; i++) {
        const viruta = scene.add.circle(x + 26, y + 10, 5, i % 2 ? 0xf0a85a : 0xc96a34);
        capa.add(viruta);
        scene.tweens.add({
          targets: viruta,
          x: x + 60 + i * 22,
          y: y + 90 + i * 14,
          alpha: 0,
          delay: i * 60,
          duration: 420,
          onComplete: () => viruta.destroy(),
        });
      }
      await esperar(400);
      const { estado: nuevo, gastada } = rascar(estado, zona);
      if (gastada) {
        // Se ha quedado en nada: otro baño de metal y a empezar.
        sonido.efecto('fallo');
        scene.tweens.add({ targets: capa, x: 8, duration: 50, yoyo: true, repeat: 3 });
        await esperar(420);
        sonido.efecto('colar');
      }
      estado = nuevo;
      sonido.batido(estado.desvio);
      scene.tweens.add({ targets: rasqueta, ...REPISA, duration: 200 });
      await esperar(480);
      ocupado = false;
      if (afinada(estado)) acabar(true);
    };
    const zonas = ZONAS.map((zona) =>
      zonaTactil(scene, BANCO.x, ALTURA[zona], 230, 144)
        .setDepth(3)
        .on(Phaser.Input.Events.POINTER_UP, () => void limar(zona)),
    );
    // Tocar las ondas las hace sonar juntas.
    const oir = zonaTactil(scene, 850, 290, 700, 300)
      .setDepth(3)
      .on(Phaser.Input.Events.POINTER_UP, () => {
        if (!ocupado) sonido.batido(estado.desvio);
      });
    const cerrar = new Boton(scene, 1186, 630, {
      icono: 'cerrar',
      escala: 0.7,
      alPulsar: () => {
        if (!ocupado) acabar(false);
      },
    }).setDepth(3);
    const acabar = (bien: boolean): void => {
      for (const zona of [...zonas, oir]) zona.destroy();
      cerrar.destroy();
      resolver(bien);
    };
    sonido.batido(estado.desvio);
  });
  ayuda.remove();
  if (lista) {
    sonido.efecto('diapason');
    for (const y of [DIAPASON_Y, LENGUETA_Y]) {
      const luz = resplandor(scene, 860, y, 200, COLOR.luz).setDepth(3);
      scene.tweens.add({ targets: luz, alpha: 0, duration: 900, onComplete: () => luz.destroy() });
    }
    await esperar(1000);
  }
  scene.events.off(Phaser.Scenes.Events.UPDATE, pintar);
  scene.tweens.add({ targets: capa, alpha: 0, duration: 220, onComplete: () => capa.destroy() });
  mano.imagen.destroy();
  return lista;
}
