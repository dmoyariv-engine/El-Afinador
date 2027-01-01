# Guion del bloque 3: La Trompetería

Lo que hay construido en el tercer barrio, pantalla a pantalla, con sus soluciones. Los anteriores están en [GUION.md](GUION.md) y [GUION-FUELLES.md](GUION-FUELLES.md), y el diseño del juego entero, en [JUEGO.md](JUEGO.md).

## De qué va
Por la compuerta de los Entonadores se sale fuera, y por primera vez se ve dónde está la ciudad: en la fachada de un órgano. Arriba hay un barrio amurallado, con soldados de plomo que llevan años guardando una puerta sin saber para qué. Desde el bastión, **Trompetón** grita a todas horas. Fue el pregonero: cada mañana despertaba a los barrios con una nota limpia. Abajo, muy abajo, esa nota le hacía daño a un cachorro, y una noche la Maestra subió y le quitó la lengüeta. Desde entonces grita porque no se oye.

## El mapa

```
            palomar        torre ─── bastión
               │             │          │
             banda       fundición      │ (cuando cae el muro)
               │             │          │
 muralla ───  patio ─────────┴──────────┘
    │
 entonadores (Los Fuelles)          pasarela (primer barrio), al terminar
```

Hay tres recados de vuelta: el molde está en el **taller**, encima de la cajonera desde el principio del juego; la plomada es para **Zancuda** y la tulipa, para las **Polillas**, estén donde estén.

## Las tres cinemáticas

| Recuerdo | Cuándo | Qué cuenta |
| --- | --- | --- |
| **Fuera** | Al salir por la compuerta | La fachada del órgano, enorme. La Maestra tapó las trompetas con trapos de su capa; el grito de Trompetón los hace saltar |
| **Heraldo** | Al afinarlo | La nota limpia de cada mañana, el cachorro que se encoge al oírla y la Maestra que se lleva la lengüeta de noche. No parece contenta |
| **Puentes** | Al ponerle la nueva | Trompetón recupera la voz. Las trompetas se tienden de barrio a barrio y la gente cruza. Tras una persiana, una silueta igual que el afinador le devuelve el saludo un momento después. Abajo, el cachorro también ha oído el toque y se revuelve |

## El monstruo, antes de su combate
Se le oye al entrar en la muralla, se le ve gritar al fondo del patio de armas y se le hace correr por el bastión para que tire un muro.

## Las pantallas
Con la solución de siempre, que funciona en cualquier partida.

### 1. Muralla
Las trompetas soplan por turnos, y las bombillas de cada una enseñan sus tres próximas bocanadas. Hay que cruzar de garita en garita. La sordina, atada a la muñeca, tapa la trompeta de al lado. Si el aire lo coge, vuelve a la última garita.
- Con otros: Carcoma tapa una trompeta con la tripa; con aguante se encaja una bocanada; quien dejó un pulmón a Bostezo le pide con el diapasón que contenga la respiración.

### 2. Patio de armas (ancho)
Nada más entrar, **Pío** le roba el diapasón. La reja de la fundición solo se abre con el santo y seña.
- **Con la corneta:** el centinela da un toque y hay que contestar el contrario: donde él sube, se baja otro tanto. Los dos soldados de la reja lo enseñan sin parar. Los pistones bajan la nota 2, 1 y 3 peldaños, y se pueden juntar.
- **Con Quieto:** si se queda como una estatua, un soldado le pone un morrión. Con él, la segunda vez lo llevan en volandas hasta la fundición.

### 3. Sala de la banda
La corneta está atascada en una tuba. Con el fuelle se empuja, pero solo pasa por un pistón apretado y si no hay otro por el que se escape el aire. Cada pistón arrastra a los de al lado.
- Solución más corta: **pistones 2 y 3, soplar; 1, soplar; 3, soplar**.
- El director se despierta y señala la pizarra donde se ve cuánto baja cada pistón.

### 4. Palomar
Pío se mueve por los tubos cada vez que pasa algo, y siempre coge el de más a la derecha. Hay que llevarlo al gorro, que espera debajo del último agujero, poniendo y quitando una tapa.
- Con otros: las Polillas y la Guardiana tapan un agujero más cada una; con Quieto o una chispa, lo siguiente no lo asusta.
- No era malo: colecciona cosas que brillan. A cambio del diapasón se queda una bombilla.

### 5. Fundición
1. Encender el horno con el farol, o con Carcoma.
2. **Decisión:** fundir los cañones o la campana de alarma. Lo que se funde, el patio lo pierde.
3. Con el molde del taller, echar cobre, estaño y cobre. El metal baja por una tabla de paletas que cambian de lado al pasar. Zancuda o Carcoma pueden sujetar una.
4. Afinar la lengüeta en el tornillo de banco, comparando su onda con la del diapasón. Solución más corta: **punta y medio**.
5. En la cubeta de las sobras ha cuajado una **plomada** para Zancuda.

### 6. Torre de señales
Con un espejo y dos prismas, que parten la luz en dos, hay que llevar el rayo a tres ventanas. Las piezas se arrastran y giran con un toque.
- Con otros: Zancuda sostiene un espejo más, y la Guardiana alumbra una ventana.
- Junto al catalejo aparece una **tulipa** de cristal para las Polillas.

### 7. Bastión
Trompetón corre hacia el platillo que suena y no para hasta chocar. Hay que hacerle coger carrera contra la grieta.
- Solución más corta: 12 platillos. Con Carcoma sentado en una losa o una chispa a sus pies, 5.

## Combate con Trompetón: rebote
Trompetón salta de tarima en tarima y al terminar cada turno grita en línea recta. El grito rebota en planchas puestas en diagonal, y se ve entero su camino antes de que grite. Hay que girar las que tenga al lado el afinador hasta que el grito dé la vuelta y le llegue a él. Cada plancha que toca el grito gira del golpe. Los gritos que se escapan rompen cristales de la vidriera: cuando no quedan, le caen encima al afinador. Las reglas están en `logica/rebote.ts` y en `CLAUDE.md`.

## Decisión
Trompetón vuelve al bastión, y la ciudad recupera su toque de cada mañana, o se va con él. De él se aprende **Voz**.
