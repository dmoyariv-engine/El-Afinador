import * as Phaser from 'phaser';
import { sonido } from '../audio/sonido';
import {
  cabe,
  casillas,
  CORTE_INICIAL,
  cortado,
  dePano,
  PIEL,
  poner,
  soluciones,
  type Casilla,
  type Corte,
} from '../logica/cuero';
import { Boton } from './Boton';
import { Mano } from './Mano';
import { ALTO, ANCHO, cambiarPieza, DENSIDAD, pieza, type NombrePieza } from './piezas';
import { zonaTactil } from './zona';

/** Esquina de la primera casilla y lado de cada una. */
const PIEL_EN = { x: 96, y: 150, lado: 84 };
/** Donde esperan los patrones que aún no están puestos. */
const BANDEJA: readonly (readonly [x: number, y: number])[] = [
  [936, 190],
  [1130, 330],
  [936, 500],
];
const EN_BANDEJA = 0.62;
/** El paño que sobró del nido, doblado junto a la bandeja. */
const PANO = { x: 1122, y: 122, tamano: 2.3, ancho: 116, alto: 92, patron: 0.44 };
const ROJO = 0xd8604a;
/** Moverse menos que esto es un toque. */
const TOQUE = 14;
const ESPERA_AYUDA = 45000;

const centro = ([x, y]: Casilla): { readonly x: number; readonly y: number } => ({
  x: PIEL_EN.x + (x + 0.5) * PIEL_EN.lado,
  y: PIEL_EN.y + (y + 0.5) * PIEL_EN.lado,
});

/**
 * La mesa de cortar, vista de cerca. Los patrones se arrastran y con un toque giran; el que se suelta sobre
 * el paño sale de él. Devuelve si se han cortado los tres; al cerrarla, los que estaban puestos se quedan
 * como estaban.
 */
export async function cortarCuero(
  scene: Phaser.Scene,
  recuerdo: { corte: Corte },
  conPano = false,
): Promise<boolean> {
  let corte = recuerdo.corte;
  const giros = corte.map(({ giro }) => giro);
  const capa = scene.add.container(0, 0).setDepth(2).setAlpha(0);
  capa.add([
    scene.add.rectangle(ANCHO / 2, ALTO / 2, ANCHO, ALTO, 0x120c07, 0.8).setInteractive(),
    pieza(scene, PIEL_EN.x, PIEL_EN.y, 'piel_mesa'),
  ]);
  if (conPano) capa.add(pieza(scene, PANO.x, PANO.y, 'pano').setScale(PANO.tamano / DENSIDAD));
  const luces = Array.from({ length: 5 }, () =>
    pieza(scene, 0, 0, 'casilla_luz').setVisible(false),
  );
  capa.add(luces);
  const patrones = PIEL.patrones.map((_, i) => pieza(scene, 0, 0, `patron_${i}` as NombrePieza));
  capa.add(patrones);
  scene.tweens.add({ targets: capa, alpha: 1, duration: 220 });
  const mano = new Mano(scene);
  mano.imagen.setDepth(4);

  /** Encogido y centrado sobre el paño, para que se vea entero. */
  const enPano = (i: number): { readonly x: number; readonly y: number } => {
    const suyas = casillas(i, { en: [0, 0], giro: giros[i]! });
    const medio = (eje: 0 | 1): number => {
      const lados = suyas.map((casilla) => casilla[eje]);
      return ((Math.min(...lados) + Math.max(...lados)) / 2) * PIEL_EN.lado * PANO.patron;
    };
    return { x: PANO.x - medio(0), y: PANO.y - medio(1) };
  };
  const colocar = (i: number, ms: number): void => {
    const { en, pano } = corte[i]!;
    const [x, y] = BANDEJA[i]!;
    const donde = en ? centro(en) : pano ? enPano(i) : { x, y };
    scene.tweens.add({
      targets: patrones[i]!,
      ...donde,
      scale: (en ? 1 : pano ? PANO.patron : EN_BANDEJA) / DENSIDAD,
      duration: ms,
      ease: 'Quad.out',
    });
  };
  patrones.forEach((patron, i) => {
    patron.setAngle(giros[i]! * 90);
    colocar(i, 0);
  });

  /** Casilla sobre la que está la primera del patrón. */
  const bajo = (i: number): Casilla => [
    Math.floor((patrones[i]!.x - PIEL_EN.x) / PIEL_EN.lado),
    Math.floor((patrones[i]!.y - PIEL_EN.y) / PIEL_EN.lado),
  ];
  const alumbrar = (i: number | null): void => {
    for (const luz of luces) luz.setVisible(false);
    if (i === null) return;
    const puesto = { en: bajo(i), giro: giros[i]! };
    if (!cabe(corte, i, puesto)) return;
    casillas(i, puesto).forEach((casilla, n) => {
      const { x, y } = centro(casilla);
      luces[n]!.setPosition(x, y).setVisible(true);
    });
  };
  const quitar = (i: number): void => {
    corte = corte.map((antes, n) => (n === i ? { en: null, giro: antes.giro } : antes));
  };
  const sobrePano = (i: number): boolean =>
    conPano &&
    Math.abs(patrones[i]!.x - PANO.x) < PANO.ancho &&
    Math.abs(patrones[i]!.y - PANO.y) < PANO.alto;
  const senalar = (): void => {
    // La primera pieza que falta, camino de donde cabe con las que ya están puestas.
    const falta = corte.findIndex(({ en, pano }) => en === null && !pano);
    const meta = soluciones(corte)[0] ?? soluciones(CORTE_INICIAL)[0]!;
    const estorba = soluciones(corte).length ? -1 : corte.findIndex(({ en }) => en !== null);
    const cual = estorba >= 0 ? estorba : falta;
    if (cual < 0) return;
    if (estorba >= 0 || giros[cual] === meta[cual]!.giro) {
      const destino = estorba >= 0 ? null : meta[cual]!.en;
      mano.señalar(destino ? centro(destino) : patrones[cual]!);
    } else mano.señalar(patrones[cual]!);
  };

  let ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);
  const cerrado = await new Promise<boolean>((resolver) => {
    let cogido: {
      i: number;
      dx: number;
      dy: number;
      x: number;
      y: number;
      movido: boolean;
    } | null = null;
    const lienzo = zonaTactil(scene, ANCHO / 2, ALTO / 2, ANCHO, ALTO).setDepth(2);
    const cerrar = new Boton(scene, 1186, 630, {
      icono: 'cerrar',
      escala: 0.7,
      alPulsar: () => acabar(false),
    }).setDepth(3);
    const acabar = (listo: boolean): void => {
      lienzo.destroy();
      cerrar.destroy();
      resolver(listo);
    };
    const suelta = (): void => {
      if (!cogido) return;
      const { i, movido } = cogido;
      cogido = null;
      alumbrar(null);
      if (!movido) {
        // Un toque: un cuarto de vuelta. Si estaba puesto y girado ya no cabe, vuelve a la bandeja.
        giros[i] = (giros[i]! + 1) % 4;
        sonido.efecto('boton');
        scene.tweens.add({ targets: patrones[i]!, angle: '+=90', duration: 140 });
        scene.time.delayedCall(150, () => patrones[i]!.setAngle(giros[i]! * 90));
      }
      const en = movido ? bajo(i) : antes;
      const puesto = { en, giro: giros[i]! };
      if (movido ? sobrePano(i) : eraPano) {
        // Solo da para uno: si había otro, vuelve a la bandeja.
        const otro = corte.findIndex(({ pano }) => pano);
        corte = dePano(
          corte.map((suyo, n) => (n === i ? puesto : suyo)),
          i,
        );
        sonido.efecto('tela');
        if (otro >= 0) colocar(otro, 260);
      } else if (en && cabe(corte, i, puesto)) {
        corte = poner(corte, i, puesto);
        sonido.efecto('golpeSeco');
      } else {
        corte = corte.map((otro, n) => (n === i ? { en: null, giro: giros[i]! } : otro));
        if (movido) sonido.efecto('tela');
      }
      colocar(i, 160);
      if (cortado(corte)) acabar(true);
    };
    let antes: Casilla | null = null;
    let eraPano = false;
    lienzo.on(Phaser.Input.Events.POINTER_DOWN, (dedo: Phaser.Input.Pointer) => {
      if (cogido) return;
      ayuda.remove();
      mano.señalar(null);
      ayuda = scene.time.delayedCall(ESPERA_AYUDA, senalar);
      const cual = tocado(dedo.worldX, dedo.worldY);
      if (cual < 0) return;
      antes = corte[cual]!.en;
      eraPano = corte[cual]!.pano ?? false;
      quitar(cual);
      const patron = patrones[cual]!;
      scene.tweens.killTweensOf(patron);
      patron.setAngle(giros[cual]! * 90);
      capa.bringToTop(patron);
      cogido = {
        i: cual,
        dx: patron.x - dedo.worldX,
        dy: patron.y - dedo.worldY,
        x: dedo.worldX,
        y: dedo.worldY,
        movido: false,
      };
    });
    /** El patrón que hay bajo el dedo, con margen para no fallar. */
    const tocado = (x: number, y: number): number => {
      const distancias = patrones.map((patron, i) => {
        const escala = patron.scaleX * DENSIDAD * PIEL_EN.lado;
        const suyas = casillas(i, { en: [0, 0], giro: giros[i]! });
        return Math.min(
          ...suyas.map(([cx, cy]) =>
            Math.hypot(x - patron.x - cx * escala, y - patron.y - cy * escala),
          ),
        );
      });
      const cerca = Math.min(...distancias);
      return cerca < PIEL_EN.lado * 0.75 ? distancias.indexOf(cerca) : -1;
    };
    lienzo.on(Phaser.Input.Events.POINTER_MOVE, (dedo: Phaser.Input.Pointer) => {
      if (!cogido) return;
      const { i, x, y } = cogido;
      const patron = patrones[i]!;
      if (!cogido.movido) {
        if (Math.hypot(dedo.worldX - x, dedo.worldY - y) < TOQUE) return;
        cogido.movido = true;
        // Al cogerlo crece hasta su tamaño de verdad, sin escaparse del dedo.
        const crece = 1 / DENSIDAD / patron.scaleX;
        cogido.dx *= crece;
        cogido.dy *= crece;
        patron.setScale(1 / DENSIDAD);
      }
      patron.setPosition(dedo.worldX + cogido.dx, dedo.worldY + cogido.dy);
      alumbrar(i);
    });
    lienzo.on(Phaser.Input.Events.POINTER_UP, suelta);
    lienzo.on(Phaser.Input.Events.POINTER_OUT, suelta);
  });
  ayuda.remove();
  mano.señalar(null);
  recuerdo.corte = corte;
  if (cerrado) {
    await new Promise<void>((seguir) => scene.time.delayedCall(260, seguir));
    for (const [i, patron] of patrones.entries()) {
      sonido.efecto('tijera');
      cambiarPieza(patron, `corte_${i}` as NombrePieza);
      if (corte[i]!.pano) patron.setTint(ROJO);
      scene.tweens.add({ targets: patron, y: patron.y - 16, duration: 200, ease: 'Back.out' });
      await new Promise<void>((seguir) => scene.time.delayedCall(420, seguir));
    }
    await new Promise<void>((seguir) => scene.time.delayedCall(500, seguir));
  }
  scene.tweens.add({ targets: capa, alpha: 0, duration: 220, onComplete: () => capa.destroy() });
  mano.imagen.destroy();
  return cerrado;
}
