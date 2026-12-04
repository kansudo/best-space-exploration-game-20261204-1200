# Judge review — Veil Reach (best-space-exploration-game-20261204-1200)

Reviewed against the five ranked criteria in competition.yaml, most important first. Each section says what the entry does, what was found wanting, and what was changed.

## 1. Complete space exploration game, shown in screenshots — PASS, strong

- The cover (1-cover.jpg) shows the title over the live star map, the HUD with fuel 88/100, aetherium 6/60, credits 80, time 10:58, objective "Chart systems 2/7", the ship panel, and a discovery log with five readable lines — plus two worlds (Cinder, Haven Anchorage) on the map.
- 2-scan.jpg shows the ship thrusting toward the ringed giant Gallowglass with the scan ring and "SCANNING 55%" progress arc, nav line, and a full log.
- 3-discovery.jpg shows Umbra Deep charted, hold 52/60, jump charge 8/60, the "Hold H to harvest" prompt, and a nine-line log.
- 4-victory.jpg shows the "JUMP HOME — COMPLETE" end screen with the final tally.
- Fixed during review: the first screenshots had an empty map (the camera's follow lerp never converged in a single rendered frame) — added `snapCamera` for staged shots. Log lines were clipped mid-word at the panel edge — widened the panel, shrank the font, and wrapped at word boundaries. Off-screen worlds left stray label fragments at the frame edge — labels now draw only when they fit fully on screen.

## 2. Fun and depth — PASS

- Fuel burns on every thrust (6/s) and the brake costs fuel too, so a route is a decision: the map is 4200×2600 and the far system is a long, expensive burn from home.
- The 12:00 mission clock forces pace; running dry adrift or letting the clock expire both lose the run.
- Discoveries change the next move: scanning reveals each world's resources, the first rich find fits extended tanks (+60 fuel), and reaching Gallowglass/Umbra fits a long-range scanner (+180 range). Harvesting fills the hold; selling at stations earns credits; only deliveries home charge the jump drive.
- The map rewards going further: aetherium totals rise with distance (Cinder 6 → Gallowglass 16 → Umbra Deep 24), and the richest field sits in the far dark system.
- Verified live in headless Chrome: launch → thrust → scan charted a system, paid the 40-credit chart bonus, and both upgrades fired.

## 3. Feel and polish — PASS

- Thrust is visible: exhaust particles, engine glow flicker, a drift trail, and a WebAudio thrust hum that starts and stops with the burn.
- The scan answers: an expanding pulse ring, a progress arc around the target, "SCANNING 55%", then a chime and a log line naming what was found.
- A discovery lands: charting pays credits with a two-note chime, harvesting ticks the hold up, and the win screen states the whole run back.
- Fixed during review: the scan's "?" beacon overlapped the "SCANNING" label — the beacon now hides while its own scan runs.

## 4. Look and originality — PASS

- Seven hand-placed worlds that read as places in one frame: a scorched forge world, a blue ocean world, a ringed gas giant, a derelict, an ice moon, a dark violet system, and the home station — each with its own palette, surface marks, halo, and name tag.
- The Kestrel is a distinct dart silhouette with a teal canopy; the interface is instrument-panel fiction (ink-space, teal/amber/violet, monospace readouts), not a generic template.
- All names, art, and music are original (Veil Reach, Kestrel, Haven Anchorage, Cinder, Thalassa, Gallowglass, Frostfall, Umbra Deep); nothing is copied from a commercial game. All art is drawn in code, all sound is synthesized with WebAudio oscillators.

## 5. Structure — PASS

- The game's own source is split into files with one clear job each, named for what they do: `config.js` (tuning), `world.js` (the star map), `ship.js` (flight physics), `scan.js` (scanner, harvesting, upgrades), `log.js` (discovery log), `render.js` (canvas drawing), `hud.js` (instrument panels), `input.js` (keyboard + mouse), `audio.js` (synth), `shots.js` (screenshot scenes), `main.js` (loop, phases, win condition).
- The dossier text (57,223 bytes) holds all twelve source files whole; the judge's outline shows each file's path and its first declarations.

## Verdict

Prize line: the entry is complete on every criterion, with the screenshots carrying the game at a glance and the depth (fuel, clock, upgrades, far-field rewards) giving the judge reasons to pick it over a plain dodge-and-collect game. Remaining risk is inherent to the format: the judge sees the game mostly through four stills, so the cover and scan shots carry the most weight — both now show ship, worlds, resources, and log together.
