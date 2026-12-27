# El Afinador

Aventura gráfica 2D con combate por turnos. La demo está terminada; desde el 27/12/2026 se construye el juego completo, por bloques.
Leer `docs/ESTADO.md` antes de empezar: dice qué está hecho, qué se ha decidido y cuál es el siguiente paso. `docs/JUEGO.md` es el diseño del juego completo y `docs/GUION.md` describe pantalla a pantalla lo ya construido.

## Mundo
Una ciudad dentro de un órgano de tubos gigantesco y abandonado. El órgano se desafina y sus habitantes enloquecen. El protagonista es un afinador diminuto con una caja de herramientas. A los enemigos no se les mata: se les afina.

## Pilares
1. Cada combate es un puzle.
2. Cada herramienta sirve en combate y en exploración.
3. Sin texto narrativo ni diálogos: gestos, sonidos y viñetas. Solo hay texto en menús y ajustes.
4. Sin niveles, experiencia ni estadísticas.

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
- La criatura repite en bucle un patrón de 3-4 gestos, uno por turno.
- Inflarse → Golpear. Aflojarse → Tensar. Chirriar → Silenciar. Embestir → Usar escenario.
- El gesto está oculto hasta que el jugador responde o escucha.
- 2 acciones por turno. Escuchar cuesta 1 y revela el gesto. Usos por combate: longitud del patrón + 1.
- Acierto sin haber escuchado ese turno: +1 a la cadena. Tras escuchar: conserva la cadena, pero no suma.
- Respuesta incorrecta: cadena a 0 y -1 de temple. Si queda una acción, se puede reintentar.
- Turno terminado sin acierto: cadena a 0 y -1 de temple. Máximo -1 de temple por turno.
- Un acierto termina el turno. Victoria: cadena igual a la longitud del patrón.
- Herramientas, un uso por combate y solo al empezar el turno. Diapasón: gasta 1 acción, revela el gesto actual y el siguiente, y cuenta como escuchar en los dos. Fuelle: aplaza el gesto actual y termina el turno, sin daño y sin tocar la cadena.
- La Guardiana invierte el patrón una vez, al llegar a cadena 2: retrocede desde el último gesto acertado. No lo hace si se le devolvió el huevo.
- Las decisiones dan ayudas pequeñas (`ayudas` en `logica/partida.ts`). Todo combate se puede ganar sin ellas.
- Temple inicial: 5. Al llegar a 0, se vuelve a la pantalla anterior sin perder progreso.
- Cada gesto se distingue por silueta, color y sonido. El sonido nunca es el único canal.

## Arquitectura
Phaser, TypeScript estricto, Vite y Vitest. Resolución base 1280x720.

| Carpeta | Contenido |
| --- | --- |
| `src/datos/` | Gestos, criaturas, objetos, mapa, decisiones, puzles y pistas |
| `src/logica/` | Reglas puras. Solo importa de `logica/` y `datos/` (lo vigila `tests/arquitectura.test.ts`) |
| `src/escenas/` | Pantallas de Phaser: traducen toques a acciones y eventos a animaciones. Sin reglas. Las de la aventura extienden `Exploracion` |
| `src/graficos/` | Piezas dibujadas (`imagenes/`), sus orígenes (`piezas.json`) y su animación. Sustituibles sin tocar la lógica |
| `src/audio/` | Sonido sintetizado con Web Audio, sin archivos externos |
| `src/movil/` | Giro, zonas táctiles, bloqueo de gestos del navegador y guardado |
| `simulador/` | Estrategias y partidas simuladas |
| `arte/` | Código que dibuja las imágenes del juego. No se incluye en el build |

El combate es una función: `aplicarAccion(estado, accion)` devuelve el estado nuevo y la lista de eventos. La escena representa los eventos en orden.

La aventura es abierta: `Partida` guarda la pantalla, los hechos ocurridos, las zonas visitadas y las decisiones. Los requisitos de cada hecho y de cada paso del mapa están en `logica/partida.ts`, y los tests recorren todos los estados para que ninguno deje sin salida. Un requisito no puede dejar de cumplirse por una decisión posterior. Solo cambia con las funciones de `logica/partida.ts`. Si cambia su forma, subir `VERSION`.

## Arte
- Referencia de tono: Machinarium. Dibujo a mano, tinta y tramas, óxido, madera vieja y luz cálida. Diseños siempre originales: no copiar personajes, escenarios ni interfaz de otros juegos. La muestra aprobada es `arte/muestra-combate-1.jpg`.
- Las imágenes salen de `arte/*.js`: cada pieza se declara en `arte/exportar.js` con su caja y su origen, que es su punto de giro. No editar a mano `src/graficos/imagenes/` ni `piezas.json`.
- Tras cambiar un dibujo: `node arte/generar.cjs` (necesita Playwright) y subir también las imágenes.
- Las escenas trabajan en 1280x720; el lienzo y las imágenes tienen 1,5 píxeles por unidad (`DENSIDAD`). Toda escena llama a `encuadrar`.

## Móvil
- Primero táctil y horizontal. En vertical, icono de girar y juego en pausa.
- Zonas táctiles de al menos 48x48 px CSS tras escalar: usar `Boton`, `zonaTactil` u `objeto`. Nada depende de pasar el cursor.
- El lienzo vive dentro de las zonas seguras. El audio se activa con el primer toque.
- Objetivo: 60 fps en un móvil de gama media.

## Comandos
- `npm ci`: instalar.
- `npm test`: tests, incluidas las 1.000 partidas por estrategia.
- `npm run simular`: tabla de resultados del simulador.
- `npm run build`: comprobación de tipos y build.
- `npm run dev`: servidor local.
- `npm run preview`: sirve el último build.

`.github/workflows/ci.yml` ejecuta tests y build en cada pull request, y publica en GitHub Pages al llegar a `main`. La ruta base de Vite es el nombre del repositorio.
