# Evaluaciones

David pidió que otros Claude evalúen el juego en hilos nuevos y sin sesgo. Aquí queda qué se ha hecho con cada propuesta.

## Ronda 1 (28/12/2026), sobre los dos primeros barrios

### Informe de diseño

| Propuesta | Qué se ha hecho |
| --- | --- |
| Rehacer el sonido | Hecho: instrumentos con timbre propio, aire, eco por sala, rumor de cada pantalla, música por barrio y por criatura, y vibración con los graves |
| Que un fallo de red, un error o un guardado roto no pierdan la partida | Hecho: `movil/red.ts`, `movil/averias.ts`, copia de seguridad y rescate de partidas, y juego sin conexión |
| Cargar los dibujos por barrio | Hecho: `arte/grupos.cjs` |
| Acortar el combate de la Guardiana | Hecho: dos telas en vez de tres. De 27 acciones a 18 sin ayudas |
| Ayuda graduada en los combates | Hecho: peligro, meta y jugada |
| Menos botones en los combates y elegir compañía | Hecho: antes de cada combate se eligen dos compañeros, y una chapa enseña qué hace allí cada uno |
| Que lo que se puede usar se distinga | Hecho: si el jugador se queda parado, un brillo discreto recorre lo que se puede tocar |
| Que las decisiones cuesten algo que se vea | Pendiente: en los barrios III a V y en los finales |
| Que el giro final sea que el daño lo hace el propio afinador | Sembrado: cada criatura afinada arranca una queja de abajo, cada vez más fuerte, y el afinador empieza a mirarse el mazo. Se descubre en la Caja de Ecos |
| Rehacer el puzle de los tubos de la galería | Hecho: tubos de distinto tamaño que se pasan todo el aire que cabe, hasta dejarlos en la marca. El orden importa y en cada tubo se ve lo que le cabe |
| Meter el robot de pruebas en el repositorio | Empezado: `robot/` juega entero el tercer barrio en sus dos rutas. Faltan los otros y que lo haga solo en cada cambio |
| Cambiar los toques de corneta y la torre de espejos del barrio III por ser puzles conocidos | No: en los toques no se repite sino que se responde al revés, y los espejos llevan prismas que parten la luz, que es lo que se usa después en el combate |
| Abrir más el mapa entre barrios | En parte: hay recados de vuelta entre barrios, pero cada cierre cambia la ciudad y necesita un orden |
| Probar con personas | Depende de David |

### Informe de un jugador

Jugó los dos primeros barrios de principio a fin, solo con toques.

| Propuesta | Qué se ha hecho |
| --- | --- |
| No se puede volver a entrar en el combate con Bostezo | Arreglado y publicado en la web el 28/12/2026. Un robot pierde y retoma los seis combates (`robot/combates.cjs`) |
| Que el juego conteste cuando algo no sirve | Hecho: prueba la herramienta, niega con la cabeza y la guarda. Si se toca mientras ocurre algo, un aro pequeño dice que el toque se ha notado |
| Habilidades que se quedan elegidas sin querer | Hecho: si no sirven donde se toca, se sueltan |
| No sabía que la caja se abre | Hecho: con algo dentro que no se ha visto, la caja se remueve y brilla hasta que se abre, y lo nuevo late. Al coger algo brilla todo lo que se puede tocar |
| Pistas en tres pasos | Hecho: dónde mirar, qué usar y cómo. Las campanas tienen un paso más antes de la solución. Los dibujos de los tubos, la farola, el ritmo, el farol y la garganta son nuevos |
| La pista manda a un sitio que no se encuentra | Hecho: enseña el dibujo del sitio y, si se insiste, la mano señala por dónde se sale |
| Compañeros que no se reconocen en la pista | Hecho: salen como son ahora, no como cuando estaban desafinados |
| Globo cortado, vacío o encima de la caja | Hecho. Cuando no queda nada por hacer, saluda contento |
| La grieta donde va la cuña cuesta de tocar | Hecho: la zona cubre todo el dibujo |
| La palanca de la plaza queda lejos | Hecho: al entrar, la vista va hasta ella y vuelve |
| La mano de Zancuda parece señalar la pata | Hecho: para moverse, la mano va por el suelo de una tabla a otra |
| El cuarto botón de Carcoma no sirve para nada | Hecho: el patrón tiene cuatro gestos y usa los cuatro. Al azar se gana el 4 % de las veces (antes, el 10 %) y recordando, siempre |
| Quieto lo resuelve todo en los combates | Hecho: no sale dos turnos seguidos, y el botón dice cuándo protege |
| Los balancines de la pasarela, largos y lentos | En parte: todo se mueve un tercio más deprisa. El puzle es el mismo |
| Varias partidas guardadas | Pendiente: se verá en el repaso final |

## Ronda 2 (01/01/2027), sobre si se entiende la historia
Alguien que no la conocía leyó 148 capturas en orden, de la cinemática de inicio al final del tercer barrio. Con las dos primeras hojas ya sabía quién es el afinador, qué pasó y qué busca; al final cuenta la historia entera sin errores. Lo que no le quedó claro:

| Propuesta | Qué se ha hecho |
| --- | --- |
| Nadie dice por qué la Maestra huye, ni el juego reconoce que afinar hace daño al cachorro | Hecho: un plano nuevo al final del segundo barrio, con el afinador solo. Lo recogen la libreta, lo que se busca y la decisión sobre Trompetón |
| El cachorro parece un gato, cambia de tamaño y a veces no se le ve | Hecho: es un lobezno, y de mayor se le ve la cabeza cada vez que se habla de él. En el recuerdo de Trompetón, la Maestra lleva aún la capa entera |
| «El pequeño de la venda» que nadie presenta | Era una lechera tapada con un paño. Ahora es de lata, con una gota de leche, y la frase la nombra |
| «Ahora» va y vuelve entre dos tareas | Hecho: no cambia hasta acabarla. Lo que se puede hacer en otra pantalla sale como «Aquí» |
| Para qué las telas del nido y para qué despertar a Bostezo | Hecho: lo dicen la presentación de la Guardiana, las metas y el Regidor |
| ¿Trompetón grita porque perdió la cabeza o porque le quitaron la voz? | Hecho: siempre se cuenta que le falta la voz |
| No se ve cuándo la recupera | Hecho: el plano ya estaba, pero sin frase |
| La tela del mural está unas veces sí y otras no | Hecho: está también en el combate y en las cinemáticas |
| No vi sonar la alarma del patio | En parte: la cinemática recuerda que sigue ahí. El aviso se nota en el combate |
| El afinador parece tan mayor como la Maestra | Sin tocar: es el diseño aprobado. La frase dice ahora que han pasado muchos años |
| Quién mandó el hilo y quién imita al afinador | A propósito: se cuenta en los barrios que faltan |
