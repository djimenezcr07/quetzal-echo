# Quetzal Echo

[English](README.md) · [Jugar en el navegador](https://djimenezcr07.github.io/quetzal-echo/) · [Descargar v1.0.0](https://github.com/djimenezcr07/quetzal-echo/releases/tag/v1.0.0)

Una pluma inspirada en los quetzales del bosque nuboso de Costa Rica. Saltá al otro lado de un barranco, explorá la zona y decidí si te quedás o volvés al punto de partida.

[![Islas del ocaso, desafío en Three.js](preview.webp)](https://djimenezcr07.github.io/quetzal-echo/)

## Instalación

1. Instalá [Fabric Loader](https://fabricmc.net/use/installer/) 0.16.14 para Minecraft Java Edition **1.21.1** con Java 21.
2. Guardá [Fabric API 0.116.6 para 1.21.1](https://modrinth.com/mod/fabric-api/versions?g=1.21.1) y [quetzal-echo-1.0.0.jar](https://github.com/djimenezcr07/quetzal-echo/releases/download/v1.0.0/quetzal-echo-1.0.0.jar) en la carpeta `mods` del juego. En multijugador instalá ambos en el servidor Fabric y en cada cliente.
3. Abrí el perfil de Fabric. En creativo buscá la pluma en Herramientas o usá `/give @s quetzal_echo:plume` con los comandos habilitados.

## Fabricación y vuelo

Recogé una perla de ender para desbloquear la receta. Usá esta distribución en la mesa de trabajo.

| Izquierda | Centro | Derecha |
|---|---|---|
| — | Esmeralda | Pluma |
| — | Fragmento de amatista | Esmeralda |
| Perla de ender | — | — |

- **Clic derecho** desde suelo firme para impulsarte. Mirá hacia arriba para ganar altura. La caída lenta dura 3,25 segundos. Podés volver a impulsarte a los 4 segundos y reemplazar el eco.
- **Agachate y hacé clic derecho** antes de que pasen 12 segundos para volver una vez, incluso en el aire. Mantenete a menos de 36 bloques en la misma dimensión. El servidor verifica el destino y puede rechazar el regreso si está obstruido. Cada jugador tiene su propio eco temporal.

## Islas del ocaso

El minijuego 3D independiente adapta las dos habilidades al navegador. Tocá una isla conectada o pulsá su número. Reuní los cuatro cristales y cruzá el portal. En la isla 4 no hay viento para despegar. Usá Shift o el botón de eco antes de que se agote el tiempo para conservar el cristal. Para jugar con la pluma dentro de Minecraft instalá el mod.

## Desarrollo

- Java 21 y Fabric Loom. Ejecutá `./gradlew build` para correr las pruebas JUnit y generar el mod en `build/libs`. Usá `./gradlew runClient` para jugar localmente. En Windows usá `.\gradlew.bat`.
- Node 24 y Three.js. Desde `demo` ejecutá `npm ci`, `node --test course.test.js` y después `npm run dev` o `npm run build`.
- [Reglas de vuelo](src/main/java/cr/djimenez/quetzal/Flight.java) · [Interacciones del servidor](src/main/java/cr/djimenez/quetzal/QuetzalEcho.java) · [Generador de pixel art](tools/PlumeArt.java)

[MIT](LICENSE) · Danny Jiménez Palma · Costa Rica

Producto independiente sin aprobación ni afiliación con Mojang o Microsoft.
