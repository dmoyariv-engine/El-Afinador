# Estado

**Fase actual:** bloque 1 del juego completo: menú, cinemáticas y acto I. Está terminado en el PR 8, sin fusionar. En https://dmoyariv-engine.github.io/El-Afinador/ sigue publicada la demo.

**Siguiente paso:** que David pruebe el bloque 1 y diga si lo aprueba. Hasta entonces no se fusiona ni se empieza el bloque 2.

## Encargo del juego completo (David, 27/12/2026)
La demo le gusta («Está bien como demo»), pero los puzles son algo simples y el combate es idéntico en todos los casos. Pide:
- Un juego mucho más largo y detallado, con la misma estética.
- Una pequeña cinemática al comienzo y el menú de inicio completo.
- Investigar Machinarium y otros juegos del género. Está en `docs/INVESTIGACION.md`.
- Puzles más complejos, una historia más profunda y personajes con recorrido.
- Que los monstruos aparezcan antes de su combate: en el fondo, en los puzles o como forma de acceso.
- Un mapa más extenso y enrevesado, que dé la sensación de una ciudad dentro de un instrumento.
- Cinemáticas que transformen el escenario al conseguir objetos o llegar a ciertos puntos.

Ese día aprobó `docs/JUEGO.md` como guía del juego completo.

## Qué hay hecho
- **Aventura:** diez pantallas, dos de ellas más anchas que el móvil, siete puzles, tres combates y cuatro decisiones. `docs/GUION.md` lo describe con sus soluciones.
- **Combates:** cada uno con sus reglas: memoria (`logica/combate.ts`), posición (`logica/zancos.ts`) y sigilo (`logica/acecho.ts`).
- **Cinemáticas:** cuatro, en `escenas/cines/`. Se pueden saltar y volver a ver en el menú.
- **Menú:** continuar, partida nueva, recuerdos, ajustes, pantalla completa y pausa desde cualquier pantalla.
- **Pistas:** al tocar al afinador. Salen del buscador de soluciones (`logica/busqueda.ts`), así que valen desde cualquier estado del puzle o del combate.
- **Sonido:** la melodía suena incompleta y desafinada, y se arregla al avanzar.
- **Guardado:** en localStorage, en cada paso. Las partidas de la demo ya no sirven, porque el barrio ha cambiado por completo.

## Decisiones
De David:
- 26/12/2026: tras fallar en el combate 1, el gesto queda a la vista y acertar en el segundo intento suma.
- 26/12/2026: la dirección artística es la dibujada por código, con Machinarium como referencia de tono.
- 26/12/2026: el combate se enseña sin texto, con una mano que señala y medallones con el patrón.
- 27/12/2026: `docs/JUEGO.md`, con ocho combates de reglas distintas.

De Claude, fáciles de cambiar:
- Los combates 2 y 3 no tienen nada oculto: se ve lo que va a pasar y hay que planear. Tocar al afinador enseña la siguiente jugada.
- Las decisiones sobre Carcoma y el vapor dan un uso más de una herramienta o una clavija más.
- Al terminar el bloque se vuelve al menú, y «Continuar» deja seguir paseando por el barrio arreglado.
- El mapa se puede usar desde que se afina a Carcoma.

## Simulador
Objetivo: menos del 15 % jugando al azar y más del 90 % jugando bien. Se cumple en los tres combates, sin ayudas.

| Estrategia | Carcoma | Zancuda | Guardiana |
| --- | --- | --- | --- |
| Al azar | 10,2 % | 0 % | 0 % |
| Jugando bien | 100 % (escucha y memoriza) | 99 % (piensa dos turnos) | 100 % (piensa dos turnos) |
| Siguiendo las pistas | — | 100 % | 100 % |
| Sin escuchar nunca | 100 % | — | — |

Al azar y en Carcoma son 1.000 partidas; pensando dos turnos, 100.

## Comprobado
- 123 tests: desde cualquier estado alcanzable se puede terminar el bloque, y todos los puzles y combates tienen solución.
- Chromium con tamaño de móvil: un robot ha jugado el bloque entero tocando la pantalla, con las dos opciones de Carcoma, vapor y Zancuda y las tres del nido, sin errores. Menús, combates y cinemáticas, revisados a la vista a 844x390 y 568x320.

## Asuntos abiertos
- **Escuchar es prescindible en el combate 1.** Se gana siempre memorizando lo que revela cada respuesta. Las reglas son del encargo original: solo se cambian si David quiere.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y pantalla completa en un teléfono real.
- Cuánto dura el bloque con jugadores.
