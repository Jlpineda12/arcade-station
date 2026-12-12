<div align="center">

<a href="https://jlpineda12.github.io/arcade-station/"><img src="docs/screenshots/hub.gif" alt="Arcade Station: menú de juegos y pantalla de inicio" width="600"></a>

# Arcade Station · アーケード駅

**Cinco juegos de arcade en una estación de estilo japonés: papel, tinta y un sello rojo. Música chiptune generada en tiempo real. Cero dependencias.**

[![Jugar ahora](https://img.shields.io/badge/▶%20JUGAR%20AHORA-c9381f?style=for-the-badge&labelColor=1b1915)](https://jlpineda12.github.io/arcade-station/)

[![Test & Deploy](https://github.com/Jlpineda12/arcade-station/actions/workflows/deploy.yml/badge.svg)](https://github.com/Jlpineda12/arcade-station/actions/workflows/deploy.yml)
![Tests](https://img.shields.io/badge/tests-24%20passing-5dac81?style=flat-square&labelColor=1b1915)
![Dependencias](https://img.shields.io/badge/dependencias-0-efeae0?style=flat-square&labelColor=1b1915)
![Audio](https://img.shields.io/badge/audio-Web%20Audio%20API-4f86c6?style=flat-square&labelColor=1b1915)
![License](https://img.shields.io/badge/license-MIT-f0a81c?style=flat-square&labelColor=1b1915)

</div>

---

## 📺 Así se ve

<div align="center">
<img src="docs/screenshots/page.png" alt="Página completa: la pantalla de juego sobre papel, con el kanji del juego y la lista de cartuchos" width="820">
</div>

| Guía de controles por juego | En el celular |
| :---: | :---: |
| <img src="docs/screenshots/guide.png" width="420" alt="Guía de controles"> | <img src="docs/screenshots/mobile.png" width="210" alt="Versión móvil"> |

**Lo que verás al entrar**

1. **Sello de entrada**: un hanko rojo con el kanji 駅 (estación) se estampa sobre el papel y presenta los cinco juegos (se salta con cualquier tecla).
2. **Un kanji por juego**: 蛇 Snake, 拳 Combat, 宙 Space, 砕 Breaker y 迷 Maze. El kanji del juego elegido aparece en grande a la izquierda, escrito como un letrero vertical, y el sello de la pantalla cambia con él.
3. **Íconos propios en pixel art**: cada cartucho tiene su ícono dibujado a mano en una cuadrícula de 10×10, el mismo dentro y fuera de la pantalla.
4. **Una paleta de grabado**: todos los juegos comparten un set de 21 tintas (sumi, gofun, shu, ai, wakatake, yamabuki, nadeshiko). Cada juego tiene además su color tradicional japonés, que se muestra con su nombre.
5. **Encendido CRT**: al cambiar de juego la pantalla se apaga y vuelve a encender como un televisor de tubo.
6. **Pie de página tranquilo**: una pista de qué teclas usar, los FPS y la hora de Tokio junto a la tuya.

## 🎮 Los 5 juegos

| | Juego | Género | Jugar solo | Código |
| :-: | :--- | :--- | :---: | :---: |
| 🐍 | **Pixel Snake** | Serpiente clásica + chiptune procedural | [▶](https://jlpineda12.github.io/pixel-snake-arcade/) | [repo](https://github.com/Jlpineda12/pixel-snake-arcade) |
| 🥊 | **Pixel Combat** | Pelea 1v1 contra CPU con IA | [▶](https://jlpineda12.github.io/pixel-combat-arcade/) | [repo](https://github.com/Jlpineda12/pixel-combat-arcade) |
| 🚀 | **Pixel Space** | Invasores espaciales | [▶](https://jlpineda12.github.io/pixel-space-arcade/) | [repo](https://github.com/Jlpineda12/pixel-space-arcade) |
| 🧱 | **Pixel Breaker** | Rompe-ladrillos con power-ups | [▶](https://jlpineda12.github.io/pixel-breaker-arcade/) | [repo](https://github.com/Jlpineda12/pixel-breaker-arcade) |
| 🍒 | **Pixel Maze** | Laberinto con 4 fantasmas | [▶](https://jlpineda12.github.io/pixel-maze-arcade/) | [repo](https://github.com/Jlpineda12/pixel-maze-arcade) |

## 🕹️ Controles del hub

| Teclado | Panel táctil (móvil) | Acción |
| :--- | :--- | :--- |
| `←` `→` / `A` `D` | Joystick | Cambiar de cartucho |
| `1` – `5` | Fichas superiores | Elegir un juego directamente |
| `Enter` / `Space` | START · A | Insertar cartucho y jugar |
| `C` | SELECT · B | Guía de controles de cada juego |
| `Shift` + `Esc` | Botón rojo «SALIR» | Volver al hub desde cualquier juego |

Dentro de cada juego, el panel táctil cambia solo: en Combat A/B son **puño/patada**, en Space **disparo/bomba**, etc.

## 📊 Resultados

| Métrica | Resultado |
| :--- | :--- |
| Pruebas automatizadas | ✅ **24 / 24** en el hub + **213** en los 5 juegos (41 · 26 · 46 · 51 · 49) |
| CI/CD | Cada push a `main` corre las pruebas y, si pasan, despliega a GitHub Pages |
| Archivos de audio / imagen del juego | **0** — música, efectos y gráficos se generan con código |
| Dependencias de npm | **0** |
| Código | ≈ 12.000 líneas de JavaScript puro (ES modules) |
| Rendimiento | **60 FPS** en Canvas 2D |

## 🏛️ Arquitectura

```mermaid
flowchart LR
  A[index.html] --> B[main.js]
  B --> S[RetroShell<br/>sello de entrada · CRT · panel táctil · pie de página]
  B --> H[ArcadeStation<br/>carrusel · guía · ciclo de vida]
  H -->|instancia y limpia| G1[Snake]
  H --> G2[Combat]
  H --> G3[Space]
  H --> G4[Breaker]
  H --> G5[Maze]
  G1 & G2 & G3 & G4 & G5 --> M[MenuFX<br/>menús animados]
  G1 & G2 & G3 & G4 & G5 --> AU[SynthEngine<br/>Web Audio API]
```

```
arcade-station/
├── index.html                 # Encabezado, letrero con kanji, pantalla, lista de cartuchos, pie
├── src/
│   ├── main.js                # Une hub + shell (títulos, botones táctiles, transiciones)
│   ├── hub/ArcadeStation.js   # Carrusel con vistas previas en vivo, guía y carga de juegos
│   ├── audio/                 # Música del lobby y efectos del hub
│   ├── shell/                 # Sistema visual (edición washi)
│   │   ├── RetroShell.js
│   │   ├── icons.js           # Íconos pixel art y sello hanko
│   │   └── washi.css
│   └── games/<juego>/
│       ├── game/              # Lógica + MenuFX.js (idéntico al repo individual)
│       └── audio/             # Síntesis propia de cada juego
├── test/qa-runner.js
├── docs/screenshots/
└── .github/workflows/deploy.yml
```

**¿Cómo conviven 5 juegos en un solo canvas?** Al insertar un cartucho, el hub intercepta los `addEventListener` que registra el juego y los guarda; al salir los elimina y detiene su música. Así cada juego se escribe como si fuera único, sin saber que vive dentro del hub.

## 🚀 Ejecutar en local

```bash
python3 -m http.server 8080
```

Abre `http://localhost:8080`. Pruebas:

```bash
npm test
```

## 👤 Autor

**Jose Luis Pineda Barrera** · [@Jlpineda12](https://github.com/Jlpineda12) · Ingeniería en Multimedia, Colombia 🇨🇴
