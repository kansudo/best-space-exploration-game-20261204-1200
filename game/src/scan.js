// Veil Reach — the scanner: find a system, read it, take from it.
// Scanning is the game's core verb. A scan takes time and only works close
// in; what it reveals changes the next move, and harvesting a charted
// system is what fills the hold with aetherium.

import { SCAN_TUNING } from './config.js';
import { logScan, logCharted, logHarvest, logWarning, logUpgrade } from './log.js';
import { distanceTo } from './ship.js';
import { playScan, playChart, playHarvest, playUpgrade, playWarning } from './audio.js';

export function createScanner() {
  return {
    active: false,
    target: null,
    progress: 0,
    // Expanding rings the player sees while a scan runs.
    pulse: 0,
    // The system the mouse is hovering, for its name tag.
    hover: null,
  };
}

// The nearest system inside scan range, or null.
export function nearestSystem(ship, systems, range) {
  let best = null;
  let bestDist = Infinity;
  for (const system of systems) {
    const d = distanceTo(ship, system.x, system.y) - system.radius;
    if (d < range && d < bestDist) {
      best = system;
      bestDist = d;
    }
  }
  return best;
}

export function startScan(scanner, system) {
  if (!system || scanner.active) return false;
  scanner.active = true;
  scanner.target = system;
  scanner.progress = 0;
  scanner.pulse = 0;
  return true;
}

// Advance a running scan. When it completes, the system is discovered and
// charted, its resources are revealed, and the log records the find.
export function updateScan(scanner, dt, state) {
  if (!scanner.active || !scanner.target) return;
  const system = scanner.target;
  scanner.progress += dt / SCAN_TUNING.duration;
  scanner.pulse += dt * 2.4;
  if (scanner.progress >= 1) {
    scanner.active = false;
    scanner.progress = 0;
    const firstTime = !system.discovered;
    system.discovered = true;
    if (!system.charted) {
      system.charted = true;
      state.chartedCount += 1;
      state.credits += 40;
      logCharted(state.log, system);
      playChart(state.audio);
    }
    logScan(state.log, system);
    playScan(state.audio);
    if (firstTime) maybeOfferUpgrade(state, system);
  }
}

// Harvesting: hold H near a charted system to draw aetherium into the hold.
export function harvestTick(state, dt) {
  const system = state.scanner.hover;
  if (!system || !system.charted) return;
  if (distanceTo(state.ship, system.x, system.y) - system.radius > SCAN_TUNING.harvestRange) return;
  const remaining = system.resources.aetherium - system.harvested;
  if (remaining <= 0) return;
  const take = Math.min(SCAN_TUNING.harvestYield * dt, remaining);
  state.aetherium += take;
  system.harvested += take;
  state.harvestAccum = (state.harvestAccum ?? 0) + take;
  if (state.harvestAccum >= 4) {
    const whole = Math.floor(state.harvestAccum);
    state.harvestAccum -= whole;
    logHarvest(state.log, system, whole);
    playHarvest(state.audio);
  }
}

// Discoveries change the next move: the first rich find unlocks a bigger
// tank, the first far find a longer-range scanner.
function maybeOfferUpgrade(state, system) {
  if (system.resources.aetherium >= 12 && !state.upgrades.tank) {
    state.upgrades.tank = true;
    state.tankSize = 160;
    state.ship.fuel = state.tankSize;
    logUpgrade(state.log, 'Extended tanks (+60 fuel)');
    playUpgrade(state.audio);
  }
  if ((system.id === 'gallowglass' || system.id === 'umbra') && !state.upgrades.scanner) {
    state.upgrades.scanner = true;
    state.scanRange = 520;
    logUpgrade(state.log, 'Long-range scanner (+180)');
    playUpgrade(state.audio);
  }
}

export function cancelScan(scanner) {
  scanner.active = false;
  scanner.target = null;
  scanner.progress = 0;
}

// Warn once when fuel runs low, so a stranded ship is a choice, not a shock.
export function checkFuelWarning(state) {
  if (state.ship.fuel < 20 && !state.fuelWarned) {
    state.fuelWarned = true;
    logWarning(state.log, 'Fuel low. Head for a station or depot.');
    playWarning(state.audio);
  }
  if (state.ship.fuel > 30) state.fuelWarned = false;
}
