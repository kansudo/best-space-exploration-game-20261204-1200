// Veil Reach — screenshot scenes: staged, deterministic moments of the game.
// Opening with ?shot=cover, ?shot=scan, ?shot=discovery or ?shot=victory
// drops straight into a fixed state — the title over the live map, a scan
// in progress, a harvest with a full log, or the victory screen — so the
// screenshots are real renders of the game's own code, taken in a browser.

import { logEntry } from './log.js';

function findSystem(state, id) {
  return state.systems.find((s) => s.id === id);
}

function chartSystem(state, id) {
  const system = findSystem(state, id);
  system.discovered = true;
  system.charted = true;
  state.chartedCount += 1;
  return system;
}

function seedLog(state, lines) {
  for (const line of lines) logEntry(state.log, 'info', line);
}

export function applyShot(state, shot) {
  state.phase = 'play';
  state.time = 12;
  if (shot === 'cover') {
    // Title over the live map: the ship between home and Cinder, two
    // systems charted, the log already telling the story.
    state.phase = 'title';
    state.ship.x = 950;
    state.ship.y = 1150;
    state.ship.angle = 0.3;
    state.ship.fuel = 88;
    state.aetherium = 6;
    state.credits = 80;
    state.timeLeft = 658;
    chartSystem(state, 'cinder');
    chartSystem(state, 'thalassa');
    state.navTarget = findSystem(state, 'gallowglass');
    seedLog(state, [
      'Kestrel launched from Haven Anchorage.',
      'Charted Cinder. The map grows.',
      'Scanned Cinder — 6 aetherium, 18 ore.',
      'Charted Thalassa. The map grows.',
      'Scanned Thalassa — 10 aetherium, 22 ice.',
    ]);
    state.objective = 'Chart systems 2/7';
    return;
  }
  if (shot === 'scan') {
    // Mid-flight: the ship closing on the ringed giant, scan ring running.
    const giant = chartSystem(state, 'cinder');
    chartSystem(state, 'thalassa');
    const target = findSystem(state, 'gallowglass');
    state.ship.x = 2180;
    state.ship.y = 760;
    state.ship.vx = 120;
    state.ship.vy = -40;
    state.ship.angle = 0.5;
    state.ship.thrusting = true;
    state.ship.fuel = 64;
    state.ship.trail = [
      { x: 2050, y: 830 }, { x: 2090, y: 810 }, { x: 2130, y: 790 }, { x: 2180, y: 760 },
    ];
    state.aetherium = 14;
    state.credits = 168;
    state.timeLeft = 512;
    state.navTarget = target;
    state.scanner.active = true;
    state.scanner.target = target;
    state.scanner.progress = 0.55;
    state.scanner.pulse = 1.2;
    state.scanner.hover = target;
    seedLog(state, [
      'Kestrel launched from Haven Anchorage.',
      'Charted Cinder. The map grows.',
      'Scanned Cinder — 6 aetherium, 18 ore.',
      'Harvested 4 aetherium at Cinder.',
      'Charted Thalassa. The map grows.',
      'Scanned Thalassa — 10 aetherium, 22 ice.',
      'Refuelled at Frostfall. Tanks full.',
    ]);
    state.objective = 'Chart systems 2/7';
    return;
  }
  if (shot === 'discovery') {
    // The deep field: Umbra Deep charted, hold nearly full, log rich.
    for (const id of ['cinder', 'thalassa', 'gallowglass', 'derelict', 'frostfall']) chartSystem(state, id);
    const umbra = chartSystem(state, 'umbra');
    umbra.harvested = 12;
    state.ship.x = 3720;
    state.ship.y = 1780;
    state.ship.vx = 30;
    state.ship.vy = 10;
    state.ship.angle = -0.4;
    state.ship.fuel = 41;
    state.aetherium = 52;
    state.credits = 540;
    state.jumpCharge = 8;
    state.timeLeft = 288;
    state.navTarget = findSystem(state, 'home');
    state.scanner.hover = umbra;
    seedLog(state, [
      'Scanned Gallowglass — 16 aetherium, 8 ice.',
      'Upgrade fitted: Long-range scanner (+180).',
      'Charted The Pale Derelict. The map grows.',
      'Harvested 8 aetherium at The Pale Derelict.',
      'Charted Frostfall. The map grows.',
      'Refuelled at Frostfall. Tanks full.',
      'Charted Umbra Deep. The map grows.',
      'Scanned Umbra Deep — 24 aetherium, 6 ice.',
      'Harvested 12 aetherium at Umbra Deep.',
    ]);
    state.objective = 'Deliver aetherium home 8/60';
    return;
  }
  if (shot === 'victory') {
    // The end of a run: every system charted, jump drive charged, home.
    for (const s of state.systems) {
      s.discovered = true;
      s.charted = true;
    }
    state.chartedCount = 7;
    state.ship.x = 950;
    state.ship.y = 1150;
    state.ship.angle = 0;
    state.ship.fuel = 100;
    state.aetherium = 0;
    state.credits = 1240;
    state.jumpCharge = 60;
    state.timeLeft = 96;
    state.phase = 'won';
    seedLog(state, [
      'Charted Umbra Deep. The map grows.',
      'Sold 22 aetherium for 264 credits.',
      'Jump drive charged: 60/60.',
      'Jump drive charged. The Reach is charted. Heading home.',
    ]);
    state.objective = 'Return home — dock at Haven (F)';
    return;
  }
  // Unknown scene: just play from the title.
  state.phase = 'title';
}
