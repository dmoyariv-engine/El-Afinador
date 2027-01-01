import { DECISIONES, HECHOS, type Decision, type Hecho } from '../../src/datos/aventura';
import {
  completar,
  decidir,
  toca,
  tocaDecidir,
  type Partida,
} from '../../src/logica/partida';

/** Todas las partidas a las que se llega desde una, sin pasar de cierto hecho ni contar la pantalla. */
export function todas(inicio: Partida, hasta: Hecho): readonly Partida[] {
  const posibles = HECHOS.slice(0, HECHOS.indexOf(hasta) + 1);
  const clave = (p: Partida): string =>
    JSON.stringify([
      [...p.hechos].sort(),
      ...(Object.keys(DECISIONES) as Decision[]).map((decision) => p[decision]),
    ]);
  const vistas = new Map([[clave(inicio), inicio]]);
  for (const partida of vistas.values()) {
    const siguientes = [
      ...posibles.filter((cual) => toca(partida, cual)).map((cual) => completar(partida, cual)),
      ...(Object.keys(DECISIONES) as Decision[])
        .filter((decision) => tocaDecidir(partida, decision))
        .flatMap((decision) =>
          DECISIONES[decision].map((opcion) => decidir(partida, decision, opcion)),
        ),
    ];
    for (const siguiente of siguientes) {
      if (!vistas.has(clave(siguiente))) vistas.set(clave(siguiente), siguiente);
    }
  }
  return [...vistas.values()];
}
