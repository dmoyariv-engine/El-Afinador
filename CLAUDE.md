# El Afinador

Aventura gráfica 2D con combate por turnos. Desde el 27/12/2026 se construye el juego completo, por bloques.
Leer `docs/ESTADO.md` antes de empezar: dice qué está hecho, qué se ha decidido y cuál es el siguiente paso. `docs/JUEGO.md` es el diseño del juego completo y `docs/SISTEMAS.md`, el de habilidades, compañeros y soluciones alternativas. `docs/GUION.md` (primer barrio) y `docs/GUION-FUELLES.md` (segundo) describen pantalla a pantalla lo ya construido.

## Mundo
Una ciudad dentro de un órgano de tubos gigantesco y abandonado. El órgano se desafina y sus habitantes enloquecen. El protagonista es un afinador diminuto con una caja de herramientas. A los enemigos no se les mata: se les afina.

## Pilares
1. Cada combate es un puzle.
2. Cada herramienta sirve en combate y en exploración.
3. Se cuenta con gestos, sonidos y cinemáticas, y una frase corta dice lo que el dibujo no aclara. Los personajes no hablan y nada explica cómo se resuelve un puzle.
4. Sin niveles, experiencia ni estadísticas. Se progresa aprendiendo a hacer cosas nuevas.

## Forma de trabajo
- David trabaja solo desde el móvil: no pedirle ejecutar comandos, abrir localhost ni editar archivos.
- GitHub es la única fuente de verdad. Commit y push tras cada bloque que funcione y antes de parar o preguntar; comprobar que el push ha llegado.
- Una rama y un pull request por fase. No fusionar en `main` sin su visto bueno. Los fallos se corrigen en un pull request nuevo.
- No empezar una fase hasta que diga que ha probado la anterior y la aprueba.
- Si una regla es ambigua o contradictoria, preguntarle antes de inventar.
- Si el simulador no cumple los objetivos, enseñarle los datos y proponer ajustes antes de cambiar reglas.
- No subir claves, `node_modules` ni `dist`.
- Mantener `docs/ESTADO.md` al día en cada pull request.

## Reglas de combate
Comunes: 5 de temple, 2 acciones por turno y máximo -1 de temple por turno. Con 0 de temple se vuelve a la pantalla anterior sin perder progreso. Cada herramienta tiene un uso por combate y solo al empezar el turno. Con qué se llega (herramientas, compañeros, habilidades y temple) lo dice `ayudas` en `logica/partida.ts`. Todo combate se puede ganar sin nada de ello. El sonido nunca es el único canal. Tocar al afinador da una pista cada vez más clara: qué peligro corre, a dónde ir y, a la tercera, la jugada.

Compañeros y habilidades, en los combates 2 a 5 (`logica/preparacion.ts`):
- Llamar a un compañero cuesta 1 y se puede una vez por combate, o dos con su historia resuelta (remiendo, huevo). Al contrario que las herramientas, en cualquier momento del turno.
- Carcoma se planta tres turnos en el sitio del afinador: ahí no pisa, no mira, no muerde y no pasa el aire. Zancuda lo lleva a cualquier sitio. La Guardiana abre su farol (4) o llena un pulmón (5). Las polillas mueven una válvula lejana (5).
- Oreja: enseña un movimiento más de la criatura ese turno, sin gastar. Zancada: moverse alcanza dos sitios. Quieto: esperar sin haber hecho nada protege ese turno; no sale dos seguidos. Chispa (5): cuesta 1 y, una vez, la criatura no hace su próximo movimiento.

**1. Carcoma, memoria** (`logica/combate.ts`)
- Repite en bucle un patrón de 4 gestos, uno por turno, y cada uno pide un botón distinto. El gesto está oculto hasta que el jugador responde o escucha.
- Inflarse → Golpear. Aflojarse → Tensar. Chirriar → Silenciar. Embestir → Usar escenario.
- Escuchar cuesta 1 y revela el gesto. Usos por combate: longitud del patrón + 1.
- Acierto sin haber escuchado ese turno: +1 a la cadena. Tras escuchar: conserva la cadena, pero no suma. Un acierto termina el turno.
- Respuesta incorrecta: cadena a 0 y -1 de temple. Si queda una acción, se puede reintentar. Turno sin acierto: lo mismo.
- Victoria: cadena igual a la longitud del patrón.

**2. Zancuda, posición** (`logica/zancos.ts`)
- Siete tablas. Se ve dónde apoya cada pata y dónde va a pisar al terminar el turno.
- Acciones: moverse a la tabla de al lado, o tensar o aflojar una pata que esté en la tabla de al lado. Se puede esperar.
- Una pata tensada se queda en su tabla y corta el paso. Si a otra le toca pisar ahí, se queda en el aire.
- Si una pata cae encima: -1 de temple, empujón a la tabla libre más cercana y se suelta la última tensada.
- Diapasón: enseña dos pasos por delante durante tres turnos. Fuelle: en ese turno no da el paso.
- Victoria: las cuatro patas tensadas.

**3. Guardiana, sigilo** (`logica/acecho.ts`)
- Siete puestos, con el nido en el centro y dos columnas que esconden. Se ve hacia dónde mirará al terminar el turno.
- Acciones: moverse, coger o dejar una tela, y golpear el tubo de una columna, que atrae la mirada al otro lado dos turnos. El mismo tubo no suena dos veces seguidas.
- Si lo ve: -1 de temple, vuelve a la columna más cercana y suelta la tela, que regresa a su sitio.
- Diapasón: hace ruido en la zona que se elija. Fuelle: apaga el farol ese turno.
- Cuando solo le falta una tela se pone nerviosa y mira más al centro. No lo hace si se le devolvió el huevo.
- Victoria: las dos telas en el nido.

**4. Polillas, rutas** (`logica/enjambre.ts`)
- Tres nubes vuelan a la vez una casilla por turno, también en diagonal, hacia la lámpara encendida más cercana y, a igual distancia, a la última que se encendió. Se ve hacia dónde irán. Sin luces van al cuero más cercano.
- Acciones: moverse a la columna de al lado, y encender o apagar la lámpara de su columna. Se puede esperar.
- La lámpara a la que llega una nube se apaga. Si es el farol grande, la nube se queda dentro.
- Si una nube pasa por un cuero: -1 de temple y vuelve a su sitio.
- Diapasón: ese turno no pasan por el cuero. Fuelle: ese turno no vuelan.
- Victoria: las tres nubes en el farol grande.

**5. Bostezo, presión** (`logica/pulmones.ts`)
- Tres pulmones en fila, cada uno con su válvula. Al terminar el turno respira, y por cada válvula abierta pasa una bocanada: hacia dentro al inspirar y hacia fuera al espirar. Se ven sus tres próximas respiraciones.
- Acciones: moverse a la válvula de al lado, y abrir o cerrar la que tiene delante. Se puede esperar.
- Un pulmón que rebosa tose y se vacía: -1 de temple. Si pasa aire por la válvula del afinador, lo arrastra: -1 de temple.
- Diapasón: ese turno no respira. Fuelle: una bocanada más en el pulmón de al lado.
- Victoria: los tres pulmones llenos.

## Arquitectura
Phaser, TypeScript estricto, Vite y Vitest. Resolución base 1280x720.

| Carpeta | Contenido |
| --- | --- |
| `src/datos/` | Gestos, criaturas, objetos, mapa, decisiones y pistas |
| `src/logica/` | Reglas puras. Solo importa de `logica/` y `datos/` (lo vigila `tests/arquitectura.test.ts`) |
| `src/escenas/` | Pantallas de Phaser: traducen toques a acciones y eventos a animaciones. Sin reglas. Las de la aventura extienden `Exploracion` y los combates, `Duelo`. `Cine` proyecta los guiones de `cines/` |
| `src/graficos/` | Piezas dibujadas (`imagenes/`), sus orígenes (`piezas.json`), su sitio en las hojas (`hojas.json`) y su animación. Sustituibles sin tocar la lógica. El afinador va aparte: `titere` (huesos y física), `actor` (andar, saltar, trepar), `maneras` (lo que hace con las manos), `ademanes` (gestos) y `Afinador` (los dibujos en la escena) |
| `src/audio/` | Sonido sintetizado con Web Audio, sin archivos externos: `motor` (timbres, eco), `efectos`, `partituras`, `entornos` (lo que se oye en cada pantalla) y `Musico`, que las toca más o menos rotas |
| `src/movil/` | Giro, pantalla completa, zonas táctiles, bloqueo de gestos del navegador, ajustes, guardado, `red` (cortes y juego sin conexión) y `averias` (un fallo reinicia la pantalla, no el juego) |
| `simulador/` | Estrategias y partidas simuladas |
| `robot/` | Juega los barrios de verdad, tocando la pantalla de un móvil simulado |
| `arte/` | Código que dibuja las imágenes del juego. No se incluye en el build |

Cada combate es una función: con un estado y una acción devuelve el estado nuevo y la lista de eventos, que la escena representa en orden. Los puzles (`soplo`, `aire`, `canerias`, `balanza`, `pozo`, `carros`, `cuero`, `ritmo`, `columnas`, `mina`, `contagio`) siguen el mismo modelo, y los que admiten otras soluciones reciben las ayudas al iniciarse. `logica/busqueda.ts` encuentra la solución más corta: sirve para las pistas y para probar que siempre se puede ganar.

Todo lo escrito de la historia está en `datos/textos.ts`, y se dibuja con `escribir` (`graficos/letra.ts`), que lleva la letra del juego dentro. `tests/textos.test.ts` vigila que cada frase sea corta y que no falte ninguna.
- **Cinemáticas:** en un guion de `cines/`, `decir` pone una frase y `montar` encadena planos.
- **Decisiones:** `elegir` o `confirmar` (`graficos/Eleccion.ts`) enseñan qué se gana y qué se pierde. Después, `contar([`decision_opcion`])` proyecta lo que se ha provocado. Una decisión nueva necesita su texto en `DILEMAS`, su viñeta y una cinemática por opción.
- **Lo que se busca:** cada hecho necesario está en una de las `METAS`. `logica/historia.ts` dice cuál toca (`ahora`, que no cambia hasta acabarla, y `aqui`, si en la pantalla se puede hacer otra), lo que se sabe y lo decidido; lo enseñan la tira de arriba (`graficos/Rotulos.ts`) y la `Libreta`.
- **Combates:** `graficos/Presentacion.ts` cuenta quién es la criatura y qué hay que hacer, con `PRESENTACION`.

`graficos/Ambiente.ts` da vida a cada pantalla con los datos de `ambientes.ts`: lo que se mueve solo, el primer término y las curiosidades ante las que reacciona el afinador. Es adorno: no da pistas, no guarda nada y sus zonas táctiles van por debajo de las de los puzles. Los gestos están en `ademanes.ts` y `Exploracion` decide cuándo.

La aventura es abierta: `Partida` guarda la pantalla, los hechos ocurridos, las zonas visitadas y las decisiones. Los requisitos de cada hecho y de cada paso del mapa están en `logica/partida.ts`, y los tests recorren todos los estados para que ninguno deje sin salida. Un requisito no puede dejar de cumplirse por una decisión posterior. Solo cambia con las funciones de `logica/partida.ts`. Si cambia su forma, subir `VERSION` y convertir las partidas anteriores.

Los objetos opcionales son `HALLAZGOS`, no hechos: así no multiplican los estados. La solución de siempre de cada puzle tiene que funcionar sin ellos, sin compañeros y sin habilidades.

El afinador se mueve con lo que lo mueve la escena: los pies salen de su `x` y su `y`. Lo que hace con las manos se espera con `await`, porque termina justo al tocar: `actuar` (pone la mano en lo último en lo que se ha fijado), `golpear` (con el mazo), `soplar` (devuelve de dónde sale el aire) y `sonarDiapason`. Antes, `fijarse` o `atender` dicen dónde está la cosa; los `objeto` lo hacen solos. Si algo lo lleva en volandas, `llevado = true`. Para subir, bajar o meterse por un hueco, `trepar` con una `Via`: la escala pintada tiene que coincidir con sus travesaños. `tests/afinador.test.ts` vigila que los pies y las manos no resbalen y que todo gesto se pueda dejar a medias.

En `Exploracion`, `con` dice qué pasa al usar en un objeto una herramienta, una habilidad o un compañero; con lo que no esté ahí, el afinador lo prueba, dice que no y lo guarda. `a` dice a qué pantalla lleva una salida, para que la mano la señale, y `pasa`, que ahí da igual lo que se lleve en la mano. `interesa` marca dónde pueden ayudar: el compañero lo mira y salta. `mandar` y `licenciar` mueven a un compañero, `alQuedarse` responde a Quieto y `ponerAtajo` da un botón a lo que sirve en las pantallas que se ven de lejos. Para señalar un botón fijo hay que usar su `sitio`. Arriba a la derecha van el mapa, la libreta y la pausa: si tapan algo, mover el mapa con `sitioMapa`.

## Arte
- Referencia de tono: Machinarium. Dibujo a mano, tinta y tramas, óxido, madera vieja y luz cálida. Diseños siempre originales: no copiar personajes, escenarios ni interfaz de otros juegos. La muestra aprobada es `arte/muestra-combate-1.jpg`.
- Las imágenes salen de `arte/*.js`: cada pieza se declara en `arte/exportar.js` con su caja y su origen, que es su punto de giro. No editar a mano `src/graficos/imagenes/`, `piezas.json` ni `hojas.json`.
- Los fondos y las capas grandes (`esLamina` en `arte/exportar.js`) van sueltos y cada escena declara los suyos con `cargarFondos`, o con `cargarFondoEncima` si se abre sobre otra, para no soltar los de debajo. Las demás piezas van juntas en `hoja_N.webp`, repartidas por grupos (`arte/grupos.cjs` mira qué archivos nombran cada una): `comun` está siempre en memoria y cada barrio carga el suyo. Colocarlas siempre con `pieza`, `cambiarPieza` y `particulas`.
- Tras cambiar un dibujo: `node arte/generar.cjs` (necesita Playwright) y subir también las imágenes.
- Las piezas del afinador están en `arte/protagonista.js`. Para dibujarlo quieto en una viñeta, `afinadorEn` con su postura: usa los mismos huesos que el juego.
- Los fondos terminan con `acabar(zona)`: da a la pantalla su color (`ZONA`, en `arte/detalles.js`), le pinta encima los detalles de `arte/escenas.js` y la cierra con penumbra. `arte/detalles.js` es el catálogo de plantas y objetos; `arte/ambiente.js`, lo que se mueve y el primer término.
- Todos los archivos de `arte/` comparten un único ámbito: un nombre repetido pisa al anterior sin avisar, y también una pieza repetida en `PIEZAS`.
- Las escenas trabajan en 1280x720; el lienzo y las imágenes tienen 1,5 píxeles por unidad (`DENSIDAD`). Toda escena llama a `encuadrar`.

## Móvil
- Primero táctil y horizontal. En vertical, icono de girar y juego en pausa.
- Zonas táctiles de al menos 48x48 px CSS tras escalar: usar `Boton`, `zonaTactil` u `objeto`. Nada depende de pasar el cursor.
- La mano no señala nada al entrar: se usa `sugerir`, que espera a que haya un rato de exploración libre. Los combates sí guían su primera ronda.
- Tocar al afinador pide una pista. Si un objeto puede quedar debajo de él o de su caja, darle `setDepth(0.5)` o dejar al afinador apartado.
- El lienzo vive dentro de las zonas seguras. El audio se activa con el primer toque.
- Objetivo: 60 fps en un móvil de gama media.

## Comandos
- `npm ci`: instalar.
- `npm test`: tests, incluidas las 1.000 partidas por estrategia.
- `npm run simular`: tabla de resultados del simulador.
- `npm run build`: comprobación de tipos y build.
- `npm run dev`: servidor local.
- `npm run preview`: sirve el último build.
- `node robot/madera.cjs solo|juntos [1|2|3]`, y lo mismo con `fuelles` y `trompeteria`: un robot juega ese barrio, o una de sus partes, con el servidor de desarrollo en el puerto 5199 (`PUERTO`). `FOTOS` dice dónde deja las capturas. `combates.cjs` pierde y retoma cada combate, y `libreta.cjs` la abre en todas las pantallas.

`.github/workflows/ci.yml` ejecuta tests y build en cada pull request, y publica en GitHub Pages al llegar a `main`. La ruta base de Vite es el nombre del repositorio.
