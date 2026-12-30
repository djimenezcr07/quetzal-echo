# Quetzal Echo

[Español](README.es.md) · [Play the web challenge](https://djimenezcr07.github.io/quetzal-echo/) · [Download v1.0.0](https://github.com/djimenezcr07/quetzal-echo/releases/tag/v1.0.0)

A feather inspired by the quetzals of Costa Rica’s cloud forests. Leap across a ravine, scout the other side and decide whether to stay or follow your echo home.

[![Sunset Isles, the playable Three.js companion](preview.webp)](https://djimenezcr07.github.io/quetzal-echo/)

## Installation

1. Install [Fabric Loader](https://fabricmc.net/use/installer/) 0.16.14 for Minecraft Java Edition **1.21.1** with Java 21.
2. Place [Fabric API 0.116.6 for 1.21.1](https://modrinth.com/mod/fabric-api/versions?g=1.21.1) and [quetzal-echo-1.0.0.jar](https://github.com/djimenezcr07/quetzal-echo/releases/download/v1.0.0/quetzal-echo-1.0.0.jar) in your game directory’s `mods` folder. In multiplayer install both on the Fabric server and every client.
3. Launch the Fabric profile. Find the plume under Tools in Creative or use `/give @s quetzal_echo:plume` with commands enabled.

## Craft and fly

Pick up an ender pearl to unlock the recipe. Arrange the ingredients in a crafting table.

| Left | Middle | Right |
|---|---|---|
| — | Emerald | Feather |
| — | Amethyst shard | Emerald |
| Ender pearl | — | — |

- **Right-click** from solid ground. Look up for more height. Slow Falling lasts 3.25 seconds. Launch again after 4 seconds to replace your echo.
- **Sneak + right-click** within 12 seconds to return once, even in midair. Stay within 36 blocks in the same dimension. The server checks the landing area and can refuse a blocked return. Echoes are temporary and per player.

## Sunset Isles

The browser game is an independent 3D interpretation of the two abilities. Tap a connected island or press its number. Collect four crystals and reach the portal. Island 4 has no outgoing wind. Use Shift or the echo button to bring its crystal back before time runs out. Only the mod adds the plume to Minecraft.

## Development

- Java 21 and Fabric Loom. Run `./gradlew build` for JUnit tests and the mod in `build/libs`. Run `./gradlew runClient` to play locally. On Windows use `.\gradlew.bat`.
- Node 24 and Three.js. In `demo` run `npm ci`, `node --test course.test.js`, then `npm run dev` or `npm run build`.
- [Flight rules](src/main/java/cr/djimenez/quetzal/Flight.java) · [Server interactions](src/main/java/cr/djimenez/quetzal/QuetzalEcho.java) · [Pixel art generator](tools/PlumeArt.java)

[MIT](LICENSE) · Danny Jiménez Palma · Costa Rica

NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.
