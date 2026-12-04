# Veil Reach

[![Make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/kansudo/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/kansudo/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

**Veil Reach** is a complete space exploration game that plays offline in a desktop browser from static files — an entry in the [Make the best space exploration game](https://make.fun/c/best-space-exploration-game-20261204-1200) bounty on make.fun.

Pilot the survey ship *Kestrel* across an uncharted pocket of space. Chart all seven systems, gather aetherium, and deliver 60 of it home to charge the jump drive — before the 12-minute mission clock runs out.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and visit http://localhost:8080). No network, no account, no build step.

- **W / ↑** thrust — every burn costs fuel, and velocity persists, so routes are decisions
- **A / D** turn, **S** brake
- **Click a world** to set a nav course
- **E** scan a nearby world — scanning reveals its resources and charts it
- **H** harvest aetherium near a charted world
- **F** dock at a station — refuel and sell aetherium (deliveries home charge the jump drive)
- **P** pause, **M** mute

Fuel only refills at stations and depots. Scanning a rich world unlocks upgrades: extended tanks and a long-range scanner. Charting all seven systems and charging the jump drive to 60 wins the run; running dry adrift or letting the clock expire ends it.

## What is in the game

- `game/src/world.js` — the hand-placed star map: seven systems, a star, depots, nebulae
- `game/src/ship.js` — Newtonian flight: thrust, drift, fuel, exhaust
- `game/src/scan.js` — the scanner, harvesting, and discovery upgrades
- `game/src/log.js` — the discovery log
- `game/src/render.js` — the canvas star map, planets, ship, scan rings
- `game/src/hud.js` — fuel, aetherium, credits, clock, objective, and log panels
- `game/src/input.js` — keyboard flight and mouse targeting
- `game/src/audio.js` — WebAudio synth: thrust hum, scan pings, discovery chimes
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|scan|discovery|victory`)
- `game/src/main.js` — the game loop, phases, docking, and the win condition
- `game/src/config.js` — every tuning number in one place

All art is drawn in code, all sound is synthesized with WebAudio oscillators. Original names, art, and music — nothing copied from another game.

## Entry

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
