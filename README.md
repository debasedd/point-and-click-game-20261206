# The Lamplighter's Cat

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/debasedd/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/debasedd/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A point-and-click game built for the [make.fun bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000): **Make the best point and click game**.

## The game

Dusk is falling on a cobbled lane and its street lamp is dark. You are **Pip
the lamplighter**, and your oil has run out — but **Miso the cat** has been
sniffing at the bench all day. Feed her, find the oil, light the lamp, and
then you can go home. Miso remembers what you did; the door remembers too —
the lane comes first.

## How to play

Serve the `game/` folder with any static server and open `index.html`:

```sh
python3 -m http.server --directory game 8080
```

- **Click a hotspot** — the lamp, Miso, the cottage door — and Pip walks over,
  then it answers.
- **Click an inventory item** to hold it up, then click a hotspot to use it
  there. Click again to put it away.
- **Click the bare lane** to walk there.
- **Keys:** `1` / `2` select an item, `Tab` cycles hotspots, `Enter` uses the
  hovered one, `←` / `→` walk, `Esc` puts the item away.

Hovering a hotspot shows a gold ring and its name. The strip at the bottom
always holds exactly two objects: the Brass Key, and the Cat Treat — until
Miso trades it for the Oil Can.

## Layout

```
game/
  index.html        canvas + status line, loads src/main.js
  src/
    config.js       canvas size, layout, palette, hotspot anchors
    random.js       seeded RNG (mulberry32) for texture determinism
    state.js        story flags, inventory model, dialogue setter
    world.js        hotspot list + what each one answers (the story logic)
    render.js       all canvas painting (sky, houses, lane, lamp, cat, Pip)
    input.js        mouse + keyboard
    shots.js        ?shot=start|play|end deterministic scene staging
    main.js         boot, fixed 1/60 s loop, window.__shotReady
main.ts             copies game/ + screenshots/ to /output, writes dossier.json
vendor/
  makefun-game.ts   the kit's library, unchanged
screenshots/        1-start.jpg, 2-play.jpg, 3-end.jpg
```

## Screenshots

The three shots are real renders of the game in headless Chromium:
`1-start.jpg` (a fresh evening), `2-play.jpg` (lamp lit, cat fed),
`3-end.jpg` (door open, lane lit).

## License

MIT — see [LICENSE](LICENSE).
