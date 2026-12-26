# Estado

**Fase actual:** entre la 1 y la 2. El combate 1, guiado y con la nueva estética, está publicado en https://dmoyariv-engine.github.io/El-Afinador/ (PR 1, 2 y 3). El 26/12/2026 David dijo que «mola», que «tiene buena pinta», que quizá haya ajustes a futuro y que seguimos. Recordó que la idea es una aventura gráfica con elementos de rol.

**Siguiente paso:** que David valide `docs/GUION.md`. Propone la aventura pantalla a pantalla y cambia el orden de fases. Hasta entonces no se programan las pantallas.

## Fases
Orden propuesto en el guion, pendiente de validar:
- [x] 1. Combate 1.
- [ ] 2. Pantallas 1 y 2, puzle 1, primera decisión y guardado.
- [ ] 3. Pantallas 3 y 4, herramientas, puzles 2 y 3, combate 2 y segunda decisión.
- [ ] 4. Pantalla 5, combate 3, dos finales, sonido y pulido.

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
- Las reglas del diapasón, el fuelle, el patrón invertido, las pistas y los compañeros están en `docs/GUION.md`, con una propuesta para cada una.
- **Escuchar es prescindible.** El tanteo gana siempre: averiguar un patrón de 3 cuesta como mucho 3 de temple, y uno de 4, 4 de los 5. Queda para los ajustes a futuro.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y bloqueo del zoom en un teléfono real. Solo se ha probado en Chromium con tamaño de móvil.
