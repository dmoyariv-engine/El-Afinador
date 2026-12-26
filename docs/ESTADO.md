# Estado

**Fase actual:** 1. El combate 1 está publicado con la nueva estética en https://dmoyariv-engine.github.io/El-Afinador/ (PR 1 y 2). David lo probó y no entendió cómo funciona el combate. El PR 3 añade una primera vuelta guiada y la fila de pistas, sin cambiar reglas.

**Siguiente paso:** que David apruebe fusionar el PR 3, lo pruebe y diga si ahora se entiende y le divierte. La fase 2 sigue en espera hasta que apruebe la fase 1.

## Fases
- [ ] 1. Combate 1, sin herramientas, publicado en GitHub Pages. Falta la aprobación de David.
- [ ] 2. Combates 2 y 3, diapasón y fuelle.
- [ ] 3. Las 5 pantallas, navegación, puzles y guardado.
- [ ] 4. Decisiones, 2 finales, sonido y pulido visual.

## Especificación pendiente de construir

### Herramientas (fase 2)
- **Diapasón:** en combate revela los 2 próximos gestos, 1 uso, y cuenta como escuchar en esos turnos. En exploración detecta mecanismos ocultos.
- **Fuelle:** en combate aplaza el gesto actual un turno, 1 uso, sin daño ni avance de la cadena. En exploración mueve plataformas y objetos ligeros.

### Barrio de la Madera (5 pantallas)
1. **Llegada:** puzle 1, enseña a observar e interactuar.
2. **Taller:** se obtiene el diapasón. Combate 1, patrón de 3.
3. **Galería de tubos:** puzle 2, requiere el diapasón. Se obtiene el fuelle.
4. **Pasarela:** puzle 3, requiere el fuelle. Combate 2, patrón de 4.
5. **Cámara del registro:** combate 3, patrón de 4 que se invierte una vez al llegar a cadena 2, con una señal visual clara.

Tras cada combate, el jugador elige si la criatura se queda en el barrio o le acompaña. Debe producir al menos un cambio visible. La demo tiene 2 finales. La partida se guarda en localStorage.

### Dirección artística
Ilustración orgánica y texturizada: madera húmeda, latón oxidado, polvo y luz cálida filtrada. Animaciones pequeñas en todos los elementos. Humor físico y extraño. Diseños originales. Los gráficos van separados de la lógica.

### Verificación
Tests de todas las reglas y de la solución de cada puzle. Simulador de 1.000 partidas por combate: al azar, menos del 15 % de victorias; escuchando y memorizando, más del 90 %.

## Decisiones
Aprobadas por David el 26/12/2026:
- Tras fallar, el gesto queda a la vista y acertar en el segundo intento suma +1 a la cadena.
- Patrón del combate 1: Inflarse, Aflojarse, Chirriar. Los cuatro botones se ven desde el principio. Embestir se reserva para el combate 2.
- En la fase 1, perder lleva a un inicio sencillo desde el que se puede repetir.
- La dirección artística se adelanta a la fase 1, con Machinarium como referencia de tono. David comparó la muestra dibujada por código con una ilustración por IA y eligió la dibujada por código.
- El combate se enseña sin texto. Una mano señala qué tocar en la primera vuelta y en el primer turno sin escuchar, hasta la primera victoria. Una fila de medallones muestra el patrón en orden y destapa cada gesto al verlo, así que ya no hace falta memorizar.

De implementación, fáciles de cambiar:
- No hay botón de pasar turno: un turno sin acierto es el que agota sus acciones fallando.
- No se puede escuchar un gesto que ya está a la vista, para no gastar un uso en balde.
- La guía no bloquea los demás botones y se reinicia al recargar la página: guardarlo corresponde a la fase 3.
- El botón de cada respuesta lleva el color del gesto que afina, para enseñar la relación sin texto.

## Simulador, combate 1 (1.000 partidas)

| Estrategia | Victorias | Objetivo | Turnos medios | Temple al ganar |
| --- | --- | --- | --- | --- |
| Al azar | 10,2 % | < 15 % | 6,3 | 2,8 |
| Escuchar, memorizar y responder | 100 % | > 90 % | 6,0 | 5,0 |
| Tanteo: no escuchar nunca y memorizar lo que revela cada respuesta | 100 % | sin objetivo | 4,7 | 2,8 |

## Preguntas abiertas para David
- **Pistas en los combates 2 y 3:** ¿se mantienen a la vista o se retiran para subir la dificultad?
- **Escuchar es prescindible.** El tanteo gana siempre: averiguar un patrón de 3 cuesta como mucho 3 de temple, y uno de 4, 4 de los 5. Escuchar solo ahorra temple, que hoy no sirve para nada fuera del combate. Conviene decidirlo antes de fijar los combates 2 y 3.
- **Diapasón:** ¿usarlo gasta una acción? ¿Los 2 gestos incluyen el del turno actual?
- **Fuelle:** ¿gasta una acción? ¿El gesto aplazado vuelve en el turno siguiente y retrasa todo el patrón?
- **Combate 3:** al invertirse, ¿desde qué gesto continúa el patrón?

## Sin comprobar
- Sonido, 60 fps, zonas seguras y bloqueo del zoom en un teléfono real. Solo se ha probado en Chromium con tamaño de móvil.
