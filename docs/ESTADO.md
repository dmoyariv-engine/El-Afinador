# Estado

**Fase actual:** bloque 2 del juego completo: acto II, Los Fuelles. Está terminado en su pull request, sin fusionar. En https://dmoyariv-engine.github.io/El-Afinador/ está publicado el bloque 1, que David aprobó el 27/12/2026.

**Siguiente paso:** que David pruebe el bloque 2 y diga si lo aprueba. Hasta entonces no se fusiona ni se empieza el bloque 3 (La Trompetería).

## Encargo del juego completo (David, 27/12/2026)
La demo le gusta («Está bien como demo»), pero los puzles son algo simples y el combate es idéntico en todos los casos. Pide:
- Un juego mucho más largo y detallado, con la misma estética.
- Una pequeña cinemática al comienzo y el menú de inicio completo.
- Investigar Machinarium y otros juegos del género. Está en `docs/INVESTIGACION.md`.
- Puzles más complejos, una historia más profunda y personajes con recorrido.
- Que los monstruos aparezcan antes de su combate: en el fondo, en los puzles o como forma de acceso.
- Un mapa más extenso y enrevesado, que dé la sensación de una ciudad dentro de un instrumento.
- Cinemáticas que transformen el escenario al conseguir objetos o llegar a ciertos puntos.

Ese día aprobó `docs/JUEGO.md` como guía del juego completo, y tras probar el bloque 1: «Todo bien hasta ahora. Seguimos».

## Opinión de David tras jugar los dos barrios (27/12/2026)
Está aplicada en los dos y vale para los siguientes:
1. **Riqueza visual:** superficies menos uniformes, vegetación, objetos abandonados, mecanismos en movimiento y más profundidad. «Quiero sentir que esa ciudad existía antes de que llegase el protagonista.»
2. **Color:** el marrón es la identidad, pero cada zona lleva su color secundario.
3. **Ayudas:** la mano no señala nada más llegar. «Parte del placer de una aventura gráfica está en descubrir qué demonios tienes que hacer.»
4. **Protagonista:** gestos espontáneos, para que sea memorable.

## Qué hay hecho
- **Aventura:** 17 pantallas en dos barrios, 14 puzles, cinco combates y seis decisiones. `docs/GUION.md` y `docs/GUION-FUELLES.md` los describen con sus soluciones.
- **Combates:** cada uno con sus reglas: memoria (`logica/combate.ts`), posición (`logica/zancos.ts`), sigilo (`logica/acecho.ts`), rutas (`logica/enjambre.ts`) y presión (`logica/pulmones.ts`).
- **Cinemáticas:** siete, en `escenas/cines/`. Se pueden saltar y volver a ver en el menú.
- **Ambiente:** cada pantalla tiene su color, sus detalles pintados y cosas que se mueven solas: ventiladores, relojes, ropa tendida, pájaros, caracoles, goteras, hojas, un globo a lo lejos. En primer término hay siluetas desenfocadas que se apartan cuando el afinador pasa por detrás. Lo que se puede tocar se sacude y suena, sin dar pistas ni progreso.
- **Afinador:** 19 gestos en `graficos/ademanes.ts`. Al pararse mira lo que tiene cerca (se quita el gorro ante la estatua, se seca la frente ante el horno); si no hay nada, se coloca el gorro, examina el mazo, silba, se impacienta, bosteza y acaba sentado en la caja. En los combates también se entretiene si se tarda en decidir, y en el menú de inicio, mientras espera.
- **Menú:** continuar, partida nueva, recuerdos, ajustes, pantalla completa y pausa desde cualquier pantalla.
- **Mapa:** una hoja por barrio. Una flecha pasa de una a otra.
- **Pistas:** al tocar al afinador. La mano solo aparece sola tras unos 22 segundos sin avanzar y 5 sin tocar nada. Salen del buscador de soluciones (`logica/busqueda.ts`), así que valen desde cualquier estado del puzle o del combate.
- **Sonido:** la melodía empieza incompleta y desafinada en cada barrio, y se arregla al avanzar.
- **Guardado:** en localStorage, en cada paso. Las partidas del bloque 1 siguen valiendo; las de la demo, no.

## Fallos corregidos
- 28/12/2026: si se perdía contra Bostezo, o se cerraba el juego antes de ganarle, no se podía volver a entrar en el combate. La zona de la boca quedaba por debajo de la de caminar. Las partidas que se quedaron ahí siguen sin perder nada.

## Decisiones
De David:
- 26/12/2026: tras fallar en el combate 1, el gesto queda a la vista y acertar en el segundo intento suma.
- 26/12/2026: la dirección artística es la dibujada por código, con Machinarium como referencia de tono.
- 26/12/2026: el combate se enseña sin texto, con una mano que señala y medallones con el patrón.
- 27/12/2026: `docs/JUEGO.md`, con ocho combates de reglas distintas.

De Claude, fáciles de cambiar:
- Los combates 2 a 5 no tienen nada oculto: se ve lo que va a pasar y hay que planear. Tocar al afinador enseña la siguiente jugada.
- Las decisiones dan un uso más de una herramienta, una clavija más o paran el primer golpe.
- Al terminar cada barrio se vuelve al menú, y «Continuar» deja seguir paseando por el barrio arreglado.
- El farol de Los Fuelles se enciende en la caldera del primer barrio, para que haya que volver.
- El mapa se puede usar desde que se afina a Carcoma.
- La mano de la primera ronda de cada combate se queda: es la guía que eligió David el 26/12/2026.

## Simulador
Objetivo: menos del 15 % jugando al azar y más del 90 % jugando bien. Se cumple en los cinco combates, sin ayudas.

| Estrategia | Carcoma | Zancuda | Guardiana | Polillas | Bostezo |
| --- | --- | --- | --- | --- | --- |
| Al azar | 10,2 % | 0 % | 0 % | 0 % | 0 % |
| Jugando bien | 100 % (escucha y memoriza) | 99 % | 100 % | 100 % | 100 % |
| Siguiendo las pistas | — | 100 % | 100 % | 100 % | 100 % |
| Sin escuchar nunca | 100 % | — | — | — | — |

Al azar y en Carcoma son 1.000 partidas. En los demás, jugar bien es pensar dos turnos, y son 100 partidas.

## Comprobado
- 191 tests: desde cualquier estado alcanzable se puede terminar, y todos los puzles y combates tienen solución.
- Chromium con tamaño de móvil: un robot ha jugado los dos barrios enteros tocando la pantalla, por tres rutas que cubren todas las opciones de las seis decisiones, sin errores. Pantallas, combates y cinemáticas, revisados a la vista.

## Asuntos abiertos
- **Protagonista nuevo, por aprobar.** El 01/01/2027 David señaló que el maletín flota, que sube escaleras sin agarrarse, que usa el fuelle siempre en horizontal y que le falta detalle. En `muestras/protagonista/` hay una propuesta que se puede tocar. No está en el juego: falta que David la apruebe.
- **Escuchar es prescindible en el combate 1.** Se gana siempre memorizando lo que revela cada respuesta. Las reglas son del encargo original: solo se cambian si David quiere.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y pantalla completa en un teléfono real.
- Cuánto dura cada barrio con jugadores.
