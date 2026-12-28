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
