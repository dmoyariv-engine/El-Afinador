# Estado

**Fase actual:** 2. Las pantallas 1 y 2 están programadas y pendientes de que David apruebe fusionar. La fase 1 está publicada en https://dmoyariv-engine.github.io/El-Afinador/.

**Siguiente paso:** que David apruebe el pull request de la fase 2, la pruebe en el móvil y diga si la aprueba. Hasta entonces no se empieza la fase 3.

## Fases
Orden aprobado con `docs/GUION.md` el 26/12/2026:
- [x] 1. Combate 1.
- [ ] 2. Pantallas 1 y 2, puzle 1, primera decisión y guardado. Programada, sin probar por David.
- [ ] 3. Pantallas 3 y 4, herramientas, puzles 2 y 3, combate 2 y segunda decisión.
- [ ] 4. Pantalla 5, combate 3, dos finales, sonido y pulido.

## Qué hay en la fase 2
- **Aventura:** `datos/aventura.ts` define las etapas, el orden del puzle y las pistas. `logica/partida.ts` avanza la partida y valida lo guardado.
- **Pantallas:** `escenas/Exploracion.ts` reúne lo común (caminar, tocar, pedir pistas, compañero). `Llegada.ts` y `Taller.ts` añaden lo propio.
- **Guardado:** en localStorage, al completar cada etapa y al cambiar de pantalla. Un guardado roto se ignora.
- **Inicio:** el botón grande continúa la partida. El pequeño, que solo sale si hay una guardada, empieza otra. La guardada se conserva hasta que la nueva avanza.
- **Fin provisional:** tras decidir sobre Carcoma, la puerta derecha del taller lleva al inicio. La fase 3 la conectará con la galería.
- **Pendiente para la fase 3:** la caja de herramientas aún no se abre; el diapasón se ve en ella, pero todavía no se usa.

## Especificación pendiente de construir

### Herramientas (fase 3)
- **Diapasón:** en combate revela los 2 próximos gestos, 1 uso, y cuenta como escuchar en esos turnos. En exploración detecta mecanismos ocultos.
- **Fuelle:** en combate aplaza el gesto actual un turno, 1 uso, sin daño ni avance de la cadena. En exploración mueve plataformas y objetos ligeros.

### Barrio de la Madera (5 pantallas)
1. **Llegada:** hecha.
2. **Taller:** hecho.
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
- Perder el combate 1 devuelve al taller. Carcoma sigue tapando la salida y se la toca para repetir.
- La dirección artística se adelanta a la fase 1, con Machinarium como referencia de tono. David comparó la muestra dibujada por código con una ilustración por IA y eligió la dibujada por código.
- El combate se enseña sin texto. Una mano señala qué tocar en la primera vuelta y en el primer turno sin escuchar, hasta la primera victoria. Una fila de medallones muestra el patrón en orden y destapa cada gesto al verlo, así que ya no hace falta memorizar.

- El guion, sus reglas de herramientas, patrón invertido, medallones y compañeros, y el orden de fases.

De implementación, fáciles de cambiar:
- Pedir una segunda pista en el puzle 1 muestra la solución, para que nadie se quede atascado.
- Tras 14 segundos sin tocar nada, el afinador piensa una viñeta vacía que invita a preguntarle.
- Se puede volver del taller a la llegada para ver el barrio cambiado.
- No hay botón de pasar turno: un turno sin acierto es el que agota sus acciones fallando.
- No se puede escuchar un gesto que ya está a la vista, para no gastar un uso en balde.
- La guía del combate 1 no bloquea los demás botones y acompaña hasta ganarlo.
- El botón de cada respuesta lleva el color del gesto que afina, para enseñar la relación sin texto.

## Simulador, combate 1 (1.000 partidas)

| Estrategia | Victorias | Objetivo | Turnos medios | Temple al ganar |
| --- | --- | --- | --- | --- |
| Al azar | 10,2 % | < 15 % | 6,3 | 2,8 |
| Escuchar, memorizar y responder | 100 % | > 90 % | 6,0 | 5,0 |
| Tanteo: no escuchar nunca y memorizar lo que revela cada respuesta | 100 % | sin objetivo | 4,7 | 2,8 |

## Preguntas abiertas para David
- **Escuchar es prescindible.** El tanteo gana siempre: averiguar un patrón de 3 cuesta como mucho 3 de temple, y uno de 4, 4 de los 5. Queda para los ajustes a futuro.

## Sin comprobar
- Sonido, 60 fps, zonas seguras y bloqueo del zoom en un teléfono real. Solo se ha probado en Chromium con tamaño de móvil.
