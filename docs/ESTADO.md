# Estado

**Fase actual:** que se entienda la historia en lo ya hecho, a petición de David (01/01/2027). Los barrios nuevos y los finales siguen en pausa hasta que lo diga. En https://dmoyariv-engine.github.io/El-Afinador/ están publicados los bloques 1 y 2; lo posterior está en el pull request, sin fusionar hasta que David diga que se publica.

**Siguiente paso, cuando David lo retome:**
1. Aplicar lo que valga la pena del informe sobre el tercer barrio, que todavía no se ha tocado.
2. Construir el cuarto barrio, La Caja de Ecos. Las reglas de sus seis puzles y de su combate están escritas, sin pantallas ni dibujos, y no están en esta rama porque aún no compilan.
3. El quinto barrio, los finales y un repaso general, con más rondas de evaluación.

## Encargo de claridad (David, 01/01/2027)
«Es difícil comprender la historia, así como qué decisiones estás tomando en cada momento. Creo que deberíamos representar cada decisión con una pequeña cinemática, o incluso algún texto corto. La cinemática de inicio tampoco me aclara mucho acerca de la historia. Creo que es todo bastante confuso, en general.»

Se ha leído así: se aplica al comienzo y a los tres barrios hechos, y vale para los siguientes. Se permiten frases cortas; los personajes siguen sin hablar y los puzles, sin explicarse. Lo hecho:
- **Cinemática de inicio nueva:** quién es el afinador, qué le pasó a la ciudad y por qué vuelve.
- **Una frase por plano** en las demás cinemáticas.
- **Decisiones:** la pregunta, qué se gana y qué se pierde con cada opción, y una cinemática por opción con lo que ha provocado. Son 17.
- **Criaturas:** quién es cada una, qué le ha pasado y qué hay que hacer, antes de su combate.
- **A qué se va:** una tira al entrar en cada pantalla y cuando cambia. «Ahora» no salta: sigue hasta acabarlo. Si en la pantalla hay otra cosa que hacer, lo dice «Aquí».
- **Libreta:** lo que se busca, lo que se sabe y lo que se ha decidido.
- **Leído por alguien que no conocía la historia:** la entiende, y el giro del cachorro funciona. Lo que no quedaba claro está corregido (`docs/EVALUACIONES.md`, ronda 2).

## Encargo de la versión final (David, 28/12/2026)
«Me gusta. Continúa con el juego hasta tener la versión final. Si consideras que necesita alguna mejora o cambio, siéntete libre de hacerlo.» Pide además que otros Claude lo evalúen en hilos nuevos y sin sesgo, que propongan mejoras y que se actúe en consecuencia, una y otra vez, hasta tener una versión terminada que enseñarle. Sustituye a esperar su aprobación entre bloques. No dice que se publique: `main` se queda como está.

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

## Encargo de los tres sistemas (David, 27/12/2026)
Dejar de momento de enriquecer los escenarios y concentrar la siguiente actualización en:
1. **Progresión del afinador**, con habilidades que se desbloquean.
2. **Compañeros funcionales**, que cambien la exploración y los enfrentamientos.
3. **Puzles con otras soluciones**, según las decisiones anteriores.

Se ha leído así: habilidades son maneras nuevas de actuar, sin niveles ni puntos, y valen para los dos barrios hechos antes de seguir con el tercero. El diseño está en `docs/SISTEMAS.md`.

## Qué hay hecho
- **Aventura:** 24 pantallas en tres barrios y seis combates. `docs/GUION.md`, `docs/GUION-FUELLES.md` y `docs/GUION-TROMPETERIA.md` los describen con sus soluciones.
- **Habilidades:** cinco, una de cada criatura afinada (Oreja, Zancada, Quieto, Chispa y Aguante). Cada una deja una chapa en el gorro. Aguante se estrena en el tercer barrio.
- **Compañeros:** Carcoma, Zancuda, la Guardiana y las Polillas obedecen órdenes en las pantallas y en los combates.
- **Otras soluciones:** casi todos los puzles tienen al menos una más, y hay cuatro objetos opcionales (aceite, cuña de hierro, paño rojo y vela). La de siempre funciona en cualquier partida.
- **Combates:** cada uno con sus reglas: memoria (`logica/combate.ts`), posición (`logica/zancos.ts`), sigilo (`logica/acecho.ts`), rutas (`logica/enjambre.ts`), presión (`logica/pulmones.ts`) y rebotes (`logica/rebote.ts`).
- **Cinemáticas:** 27, en `escenas/cines/`: la de inicio, nueve de la historia y 17 de las decisiones. Se pueden saltar, y las de la historia se vuelven a ver en el menú.
- **Ambiente:** cada pantalla tiene su color, sus detalles pintados y cosas que se mueven solas: ventiladores, relojes, ropa tendida, pájaros, caracoles, goteras, hojas, un globo a lo lejos. En primer término hay siluetas desenfocadas que se apartan cuando el afinador pasa por detrás. Lo que se puede tocar se sacude y suena, sin dar pistas ni progreso.
- **Afinador nuevo, pendiente de que David lo pruebe:** un títere con huesos. El maletín cuelga de su mano, los pies no resbalan, trepa agarrado a los travesaños con el maletín a la espalda, pone la mano en lo que toca, golpea con el mazo, apunta con el fuelle y hace sonar el diapasón. También en los combates.
- **Gestos:** 27, en `graficos/ademanes.ts`. Al pararse mira lo que tiene cerca (se quita el gorro ante la estatua, se seca la frente ante el horno); si no hay nada, se coloca el gorro, examina el mazo, silba, se impacienta, bosteza y acaba sentado en la caja. En los combates también se entretiene si se tarda en decidir, y en el menú de inicio, mientras espera.
- **Menú:** continuar, partida nueva, recuerdos, ajustes, pantalla completa y pausa desde cualquier pantalla.
- **Mapa:** una hoja por barrio. Una flecha pasa de una a otra.
- **Libreta:** junto al mapa, desde el principio.
- **Respuesta a los toques:** si algo no sirve, el afinador lo prueba, niega con la cabeza y lo guarda. La caja se remueve mientras tenga dentro algo que no se ha visto.
- **Pistas:** al tocar al afinador, en pasos: dónde mirar, qué usar y cómo. Si lo que falta está lejos, enseña el dibujo del sitio y luego señala la salida. La mano solo aparece sola tras unos 22 segundos sin avanzar y 5 sin tocar nada. Salen del buscador de soluciones (`logica/busqueda.ts`), así que valen desde cualquier estado del puzle o del combate.
- **Sonido:** cada barrio tiene su música, hecha con la misma melodía, que empieza incompleta y desafinada y se arregla al avanzar. Cada criatura tiene su tema, que se va afinando durante el combate. Cada pantalla tiene su eco y su rumor de fondo. En las cinemáticas de cierre suena el himno con las voces recuperadas: una por barrio. Los sonidos graves llevan armónicos para que se oigan en el altavoz de un móvil, y hacen vibrar.
- **Sin conexión:** se puede añadir a la pantalla de inicio y jugar sin red. Si falla la red a media carga, se avisa con un icono y se reintenta; si falla una pantalla, vuelve a empezar desde lo guardado.
- **Guardado:** en localStorage, en cada paso. Las partidas de los bloques 1 y 2 siguen valiendo: al continuar, el afinador aprende lo que le faltaba. Las de la demo, no.

## Fallos corregidos
- 01/01/2027: en la balanza de la pasarela, subido al plato, la caja del nuevo afinador tapaba el barril, y tocar donde señalaba la mano guardaba el fuelle en vez de soplar.
- 28/12/2026: si se perdía contra Bostezo, o se cerraba el juego antes de ganarle, no se podía volver a entrar en el combate. La zona de la boca quedaba por debajo de la de caminar. Las partidas que se quedaron ahí siguen sin perder nada.

## Decisiones
De David:
- 01/01/2027: el protagonista se rehace. Señaló que el maletín flotaba, que subía escaleras sin agarrarse, que usaba el fuelle siempre en horizontal y que le faltaba detalle. Comparó el dibujado por código con uno hecho con IA y eligió el primero: «Con el tuyo, llévalo al juego». No se publica hasta que lo pruebe.
- 26/12/2026: tras fallar en el combate 1, el gesto queda a la vista y acertar en el segundo intento suma.
- 26/12/2026: la dirección artística es la dibujada por código, con Machinarium como referencia de tono.
- 26/12/2026: el combate se enseña con una mano que señala y medallones con el patrón.
- 01/01/2027: textos cortos donde hagan falta para entender la historia y las decisiones. Hasta entonces no había ninguno.
- 27/12/2026: `docs/JUEGO.md`, con ocho combates de reglas distintas.

De Claude, fáciles de cambiar:
- Los combates 2 a 5 no tienen nada oculto: se ve lo que va a pasar y hay que planear. Tocar al afinador da una pista cada vez más clara, y a la tercera enseña la jugada.
- Las decisiones dan un compañero, un uso más de una herramienta o una clavija más. Los compañeros ya no ayudan solos: hay que llamarlos, y cuesta una acción.
- Cada habilidad se aprende afinando a la criatura, decida lo que decida el jugador. Lo que cambia con la decisión es la compañía.
- Las pistas al tocar al afinador enseñan primero la solución de siempre y después las otras que tenga a mano en esa partida. Los objetos opcionales están para quien explora: nada obliga a cogerlos.
- Al terminar cada barrio se vuelve al menú, y «Continuar» deja seguir paseando por el barrio arreglado.
- El farol de Los Fuelles se enciende en la caldera del primer barrio, para que haya que volver.
- El mapa se puede usar desde que se afina a Carcoma.
- La mano de la primera ronda de cada combate se queda: es la guía que eligió David el 26/12/2026.

## Simulador
Objetivo: menos del 15 % jugando al azar y más del 90 % jugando bien. Se cumple en los seis combates, sin ayudas. Con compañeros y habilidades, al azar no se gana más del 8 % en ninguno.

| Estrategia | Carcoma | Zancuda | Guardiana | Polillas | Bostezo | Trompetón |
| --- | --- | --- | --- | --- | --- | --- |
| Al azar | 3,6 % | 0 % | 0 % | 0 % | 0 % | 1,5 % |
| Jugando bien | 100 % (escucha y memoriza) | 99 % | 100 % | 100 % | 100 % | 100 % |
| Siguiendo las pistas | — | 100 % | 100 % | 100 % | 100 % | 100 % |
| Sin escuchar nunca | 100 % | — | — | — | — | — |

Al azar y en Carcoma son 1.000 partidas. En los demás, jugar bien es pensar dos turnos, y son 100 partidas.

## Comprobado
- 397 tests: desde cualquier estado alcanzable se puede terminar y hay una meta escrita que se puede cumplir ya; todos los puzles y combates tienen solución, la de siempre vale sin ayuda y ninguna ayuda alarga el camino; ningún texto se pasa de largo; el afinador no resbala y todo gesto se puede dejar a medias.
- Chromium con tamaño de móvil: el robot ha jugado los tres barrios enteros por dos rutas (con todos en su casa y con todos de viaje), desde el menú, sin errores. También ha perdido y retomado los seis combates, y ha abierto la libreta en las 24 pantallas. Cinemáticas, decisiones, fichas y libreta, revisadas a la vista.

## Asuntos abiertos
- **Escuchar es prescindible en el combate 1.** Se gana siempre memorizando lo que revela cada respuesta. Las reglas son del encargo original: solo se cambian si David quiere.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y pantalla completa en un teléfono real.
- Cuánto dura cada barrio con jugadores.
