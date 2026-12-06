# Mira and the Lantern of Tides

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/buanad/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/buanad/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

A complete point-and-click game in plain static files: one painted evening in a lighthouse keeper's cottage, played with mouse and keyboard in a desktop browser, no network requests. Mira, the keeper's apprentice, has one night to light the lamp before the fishing boat reaches the rocks.

## Play it

Serve `game/` with any static server and open `index.html`:

```sh
node serve.ts
# open http://localhost:8080
```

Click to walk. Click a glowing hotspot and Mira walks over and uses it. Click Ono, the old keeper by the fire, to talk — he remembers what you have already done and his advice changes with it. `Tab` cycles the hotspots, `Enter` uses the focused one, `1` / `2` pick an item from the inventory strip, `Esc` puts an item away.

## The evening's arc

1. Take the **Brass Key** from the desk — it opens the lamp room door.
2. Take the **Oil Can** from the shelf — a dry lamp is only a pretty jar.
3. Select the key in the inventory strip, click the **Lamp Room Door** to unlock it, then select the oil and click the lamp inside to light it.

Light the lamp and the lighthouse beam sweeps the bay, the boat turns for home, and the ending card offers a new evening.

## What is in the room

- A painted scene drawn entirely in code on canvas: dusk sky, moon, sea, the lighthouse on its cliff, the fishing boat edging in, the fire, and the cottage itself. No image, font or sound file is loaded from anywhere.
- A character who walks where you click, with a walk cycle, a red scarf and a reachable arm.
- Three hotspots that look usable — pulsing brass outlines, hover chips, a pointer cursor — plus the keeper, who is clickable for dialogue.
- A dialogue line always on screen, and an inventory strip with two objects in it.
- Synthesised sound only (WebAudio blips for steps, pickups, the lock and the lamp); nothing is fetched.

## Files

| Path | Job |
| --- | --- |
| `game/index.html` | Page shell: canvas, dialogue bar, inventory strip, ending card |
| `game/src/config.js` | Canvas size, hotspot rectangles, stand points, palette |
| `game/src/world.js` | State, inventory, walking, the three-step puzzle |
| `game/src/dialogue.js` | Every spoken line, picked by what the world remembers |
| `game/src/render.js` | The painter: sky, sea, room, fire, keeper, Mira, hotspots |
| `game/src/input.js` | Mouse and keyboard: hover, click-to-walk, click-to-use |
| `game/src/sound.js` | WebAudio blips, no audio files |
| `game/src/shots.js` | The four staged screenshot scenes (`?shot=`) |
| `game/src/main.js` | Boot, the fixed-step loop, the DOM wiring |
| `main.ts` | The entry program: copies `game/` + `screenshots/` to `/output`, writes `dossier.json` |
| `vendor/makefun-game.ts` | The kit's dossier library, unchanged |
| `screenshots/` | Four real renders of the game's own code in headless Chrome |

The screenshots are staged states of the real game (`?shot=start|play|puzzle|end&seed=1`): the opening, both objects in the strip, the open door with the dry lamp, and the lamp burning.

## Playtested

The whole arc was played end to end in headless Chrome with real mouse clicks before this was handed in: key taken, oil taken, door unlocked with the key selected, lamp lit with the oil selected, ending card shown, restart returning to a fresh evening. The two failure paths were checked too — the door without the key answers "Locked fast", and talking to Ono before anything is collected gives the opening briefing, not a repeat of a later line. No JavaScript errors in any run. The four screenshots are 1280×800 JPEGs, 55–67 KiB each (cap 256 KiB).

`main.ts` was run twice into the same output directory and once with the output directory as a tmpfs mount point: exit 0 every time, byte-identical `dossier.json`, and its own SHA-256 check confirms all 15 copied files match the repository.

---

<sub>Entered on [make.fun](https://make.fun/?ref=5m38zcbq&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
