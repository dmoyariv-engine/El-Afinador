# Estado

**Fase actual:** bloque 1 del juego completo: menú, cinemática inicial y acto I. La demo está publicada en https://dmoyariv-engine.github.io/El-Afinador/.

**Siguiente paso:** que David valide el diseño de `docs/JUEGO.md`.

## Encargo del juego completo (David, 27/12/2026)
La demo le gusta («Está bien como demo»), pero los puzles son algo simples y el combate es idéntico en todos los casos. Pide:
- Un juego mucho más largo y detallado, con la misma estética.
- Una pequeña cinemática al comienzo y el menú de inicio completo.
- Investigar Machinarium y otros juegos del género. Está en `docs/INVESTIGACION.md`.
- Puzles más complejos, una historia más profunda y personajes con recorrido.
- Que los monstruos aparezcan antes de su combate: en el fondo, en los puzles o como forma de acceso.
- Un mapa más extenso y enrevesado, que dé la sensación de una ciudad dentro de un instrumento.
- Cinemáticas que transformen el escenario al conseguir objetos o llegar a ciertos puntos.

## Qué hay hecho
- **Aventura:** ocho pantallas, cinco puzles, tres combates, cuatro decisiones y tres finales. `datos/aventura.ts` define hechos, decisiones, mapa y pistas. `logica/partida.ts` dice qué puede ocurrir, qué pasos están abiertos, qué lleva la caja y qué final toca.
- **Puzles:** `logica/secuencia.ts` (tubos, válvulas y campanas), `logica/balanza.ts` y `logica/caldera.ts`.
- **Pantallas:** `escenas/Exploracion.ts` reúne lo común: caminar, tocar, pedir pistas, caja, mapa y compañeros. Un objeto declara en `con` qué pasa al tocarlo con algo en la mano.
- **Combate 3:** el patrón se invierte al llegar a dos campanas. `ayudas(partida)` traduce las decisiones a ventajas.
- **Finales:** `escenas/Final.ts` monta la misma plaza según las decisiones. Al llegar se borra la partida y se anota el final visto.
- **Sonido:** la melodía del mural suena de fondo, incompleta y desafinada, y se arregla al avanzar. El inicio tiene un botón para silenciar.
- **Guardado:** en localStorage, tras cada hecho y cada cambio de pantalla. Las partidas de las fases 2 y 3 siguen valiendo.

## Decisiones
Aprobadas por David el 26/12/2026:
- Tras fallar, el gesto queda a la vista y acertar en el segundo intento suma +1 a la cadena.
- Patrón del combate 1: Inflarse, Aflojarse, Chirriar. Los cuatro botones se ven desde el principio. Embestir se reserva para el combate 2.
- Perder el combate 1 devuelve al taller. Carcoma sigue tapando la salida y se la toca para repetir.
- La dirección artística se adelanta a la fase 1, con Machinarium como referencia de tono. David comparó la muestra dibujada por código con una ilustración por IA y eligió la dibujada por código.
- El combate se enseña sin texto. Una mano señala qué tocar en la primera vuelta y en el primer turno sin escuchar, hasta la primera victoria. Una fila de medallones muestra el patrón en orden y destapa cada gesto al verlo, así que ya no hace falta memorizar.

- El guion, sus reglas de herramientas, patrón invertido, medallones y compañeros, y el orden de fases.

Tomadas por Claude el 26/12/2026, con el encargo de David de seguir sin preguntarle hasta la versión final:
- Mapa abierto con la galería como cruce, objetos entre zonas y cuatro decisiones. `docs/GUION.md` lo detalla.
- Tres finales en vez de dos: el silencio da peso a la última decisión.
- Las ayudas de cada decisión no son necesarias: todos los combates se ganan sin ellas.
- Cuando algo deja de servir por una decisión, desaparece de la caja. Así no queda ningún objeto inútil.
- El huevo es lo único opcional.

De implementación, fáciles de cambiar:
- Un gesto oído con el diapasón conserva la cadena, pero no suma, como al escuchar. Si se aplaza con el fuelle ese segundo gesto, después cuenta con normalidad.
- Carcoma, si acompaña, enseña el primer gesto del combate 2 sin que cuente como escuchar.
- En el combate 2, Usar escenario deja caer un saco de contrapeso.
- Pedir una segunda pista en el puzle 1 muestra la solución, para que nadie se quede atascado.
- Tras 14 segundos sin tocar nada, el afinador piensa una viñeta vacía que invita a preguntarle.
- No hay botón de pasar turno: un turno sin acierto es el que agota sus acciones fallando.
- No se puede escuchar un gesto que ya está a la vista, para no gastar un uso en balde.
- La guía del combate 1 no bloquea los demás botones y acompaña hasta ganarlo.
- El botón de cada respuesta lleva el color del gesto que afina, para enseñar la relación sin texto.

## Simulador (1.000 partidas por estrategia)
Objetivo: menos del 15 % al azar y más del 90 % escuchando y memorizando. Se cumple en los tres combates, sin ayudas y con todas las combinaciones de ayudas.

| Estrategia, sin ayudas | Carcoma | Zancuda | Guardiana |
| --- | --- | --- | --- |
| Al azar | 10,2 % | 2,6 % | 2,7 % |
| Al azar, con escuchar y herramientas | 7,4 % | 1,0 % | 1,0 % |
| Escuchar, memorizar y responder | 100 % | 100 % | 100 % |
| Lo mismo, usando herramientas | 100 % | 100 % | 100 % |
| Tanteo: no escuchar nunca y memorizar lo que revela cada respuesta | 100 % | 100 % | 100 % |

## Comprobado
- Tests: desde cualquier estado alcanzable se puede llegar a un final, y las 24 combinaciones de decisiones terminan.
- Chromium con tamaño de móvil (844x390 y 568x320): los tres finales y las dos opciones de Carcoma, vapor y Zancuda, sin errores.

## Ajustes posibles
- **Escuchar es prescindible.** El tanteo gana siempre, con unos 2 de temple de sobra en los combates 2 y 3.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y bloqueo del zoom en un teléfono real.
- La duración de 15-20 minutos con jugadores.
