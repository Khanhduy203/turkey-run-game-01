# turkey-run-game-01

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Khanhduy203/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Khanhduy203/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Turkey Run — The Great Thanksgiving Escape.** You are Tilly, a plucky turkey
running for her life on Thanksgiving morning. Farmer Gus is right behind you,
the oven is already warm, and carving knives are falling from the sky. Jump
fences, hay bales and ovens, slide low, grab corn for points, and reach
1500&nbsp;m to escape dinner — through the farmyard, down the barn lane at
dusk, and into the farmhouse kitchen at night, where everything gets faster
and the knives fall thicker.

## How to play

- **SPACE / ↑ / CLICK** — jump
- **↓ / S** — slide low
- **ENTER** — start, **R** — restart, **P** — pause, **M** — mute

One stumble lets the farmer close in (watch the FARMER meter); three hits and
you are dinner. Corn is worth 50 points, clean dodges 10, and every metre is
2 points. The run is seeded (`?seed=N` replays the same run), and
`?shot=start`, `?shot=play`, `?shot=action` and `?shot=end` stage the title,
mid-run and end screens for screenshots.

## How to run it

No build step, no network: every file the game loads lives under `game/`.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080/index.html in desktop Chrome
```

All art is drawn in code on canvas and all sound is synthesized with
WebAudio — there are no image, audio or font files to download, so the game
plays fully offline.

## Layout

- `game/index.html` — page shell, loads the game
- `game/src/config.js` — tuning numbers and the three stages
- `game/src/random.js` — seeded RNG for deterministic runs
- `game/src/audio.js` — synthesized sound effects and music
- `game/src/input.js` — keyboard, mouse and touch controls
- `game/src/turkey.js` — the player: physics and drawing
- `game/src/farmer.js` — the chaser: gap-driven pursuit and shouts
- `game/src/hazards.js` — oven, carving knife, fence, hay bale, corn
- `game/src/world.js` — distance, score, lives, spawning, collisions
- `game/src/render.js` — parallax scenery, HUD, title and end screens
- `game/src/shots.js` — deterministic staging for screenshots
- `game/src/main.js` — game loop and state machine
- `main.ts` — the make.fun entrypoint: copies `game/` and `screenshots/`
  to the output directory and writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/?ref=5fadr1xa&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
