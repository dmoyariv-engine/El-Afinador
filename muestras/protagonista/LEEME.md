# Muestra del nuevo protagonista

Propuesta para rediseñar al afinador. No forma parte del juego: nada de esta carpeta entra en el build.

| Archivo | Qué es |
| --- | --- |
| `pincel.js` | Trazo, sombras y texturas. Se apoya en `arte/kit.js` |
| `dibujo.js` | Las piezas: cabeza, ojos, gorro en tres tramos, brazos con codo, piernas con rodilla, manos, maletín, fuelle y mazo, de lado y de espaldas |
| `titere.js` | Huesos, contactos y física (maletín, bufanda, gorro y faldones). Da la lista de piezas que hay que colocar y no depende del navegador: se puede usar igual desde Phaser |
| `actor.js` | Lo que hace: andar, trepar, soplar, golpear, sentarse y los gestos sueltos |
| `mundo.js` | La escena de prueba |
| `plantilla.html` | La página |
| `comprobar.cjs` | Comprueba que las manos no se sueltan de la escala, que el maletín va en la mano y que aguanta toques al azar |

    node piezas.cjs /tmp/piezas
    node montar.cjs /tmp/piezas /tmp/muestra.html
    node comprobar.cjs

`piezas.cjs` y `montar.cjs` necesitan Playwright.

## Al llevarlo al juego
- Las piezas se declaran en `arte/exportar.js` y sustituyen a las de `arte/afinador.js`.
- `src/graficos/Afinador.ts` coloca la lista de `titere.js`; `ademanes.ts` pasa a mover sus canales.
- `Exploracion.trepar` usa la subida con agarre, y el fuelle recibe el punto al que se sopla.
