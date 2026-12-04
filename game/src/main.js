// Veil Reach — the game loop: state, phases, docking and the mission goal.
// Title → play → won / lost. The mission is won by charting all seven
// systems, gathering 60 aetherium, and docking home at Haven Anchorage.

import { MISSION, SCAN_TUNING, ECONOMY, WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { SYSTEMS, STAR, DEPOTS, buildStarfield, buildNebulae } from './world.js';
import { createShip, steerShip, moveShip, distanceTo } from './ship.js';
import { createLog, logEntry, logRefuel, logSale } from './log.js';
import { createScanner, nearestSystem, startScan, updateScan, harvestTick, checkFuelWarning } from './scan.js';
import { createAudio, setThrustHum, playClick, playWin, playLose } from './audio.js';
import { createInput, bindInput, screenToWorld } from './input.js';
import { createCamera, updateCamera, snapCamera, drawWorld } from './render.js';
import { drawHud, drawOverlay } from './hud.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function freshSystems() {
  return SYSTEMS.map((s) => ({ ...s, resources: { ...s.resources }, discovered: false, charted: false, harvested: 0 }));
}

export function createState() {
  return {
    phase: 'title',
    time: 0,
    timeLeft: MISSION.timeLimit,
    ship: createShip(),
    systems: freshSystems(),
    star: STAR,
    depots: DEPOTS,
    stars: buildStarfield(420, WORLD_WIDTH, WORLD_HEIGHT),
    nebulae: buildNebulae(),
    scanner: createScanner(),
    log: createLog(),
    audio: createAudio(),
    tankSize: MISSION.tankSize,
    scanRange: SCAN_TUNING.range,
    aetherium: 0,
    credits: 0,
    chartedCount: 0,
    // Aetherium delivered home charges the jump drive. 60 charges it.
    jumpCharge: 0,
    navTarget: null,
    upgrades: { tank: false, scanner: false },
    fuelWarned: false,
    harvestAccum: 0,
    loseReason: null,
    objective: 'Scan a world — press E near one',
    shotMode: false,
  };
}

let state = createState();
const input = createInput();
const camera = createCamera(canvas.width, canvas.height);
camera.zoom = 0.92;

function startGame() {
  state = createState();
  state.phase = 'play';
  logEntry(state.log, 'info', 'Kestrel launched from Haven Anchorage.');
  logEntry(state.log, 'info', 'Mission: chart 7 systems, deliver 60 aetherium home.');
}

function updateObjective() {
  if (state.chartedCount < MISSION.systemsToChart) {
    state.objective = `Chart systems ${state.chartedCount}/${MISSION.systemsToChart}`;
  } else if (state.aetherium < MISSION.aetheriumGoal) {
    state.objective = `Deliver aetherium home ${state.jumpCharge}/${MISSION.aetheriumGoal}`;
  } else {
    state.objective = 'Return home — dock at Haven (F)';
  }
}

// Docking: F near a station refuels the tanks and sells the aetherium hold.
function dock() {
  if (state.phase !== 'play') return;
  const station = state.systems.find(
    (s) => s.station && distanceTo(state.ship, s.x, s.y) - s.radius < 90,
  );
  if (!station) return;
  const sold = Math.floor(state.aetherium);
  if (sold > 0) {
    const earned = sold * ECONOMY.aetheriumPrice;
    state.credits += earned;
    state.aetherium -= sold;
    logSale(state.log, sold, earned);
    // Aetherium delivered home charges the jump drive.
    if (station.id === 'home') {
      state.jumpCharge += sold;
      logEntry(state.log, 'chart', `Jump drive charged: ${state.jumpCharge}/${MISSION.aetheriumGoal}.`);
    }
  }
  if (state.ship.fuel < state.tankSize) {
    state.ship.fuel = state.tankSize;
    logRefuel(state.log, station);
  }
  playClick(state.audio);
  checkWin(station);
}

// Win: every system charted, the jump drive charged, docked at home.
function checkWin(station) {
  if (station.id !== 'home') return;
  if (state.chartedCount < MISSION.systemsToChart) return;
  if (state.jumpCharge >= MISSION.aetheriumGoal) {
    state.phase = 'won';
    playWin(state.audio);
    logEntry(state.log, 'chart', 'Jump drive charged. The Reach is charted. Heading home.');
  }
}

function scanAction() {
  if (state.phase !== 'play') return;
  const target = nearestSystem(state.ship, state.systems, state.scanRange);
  if (target && startScan(state.scanner, target)) playClick(state.audio);
}

function clickAction(x, y) {
  if (state.phase !== 'play') return;
  screenToWorld(input, camera);
  const wx = input.mouse.worldX;
  const wy = input.mouse.worldY;
  let best = null;
  let bestDist = Infinity;
  for (const system of state.systems) {
    const d = Math.hypot(wx - system.x, wy - system.y);
    if (d < system.radius + 40 && d < bestDist) {
      best = system;
      bestDist = d;
    }
  }
  state.navTarget = best;
  if (best) playClick(state.audio);
}

bindInput(input, canvas, {
  scan: scanAction,
  dock,
  mute: () => { state.audio.muted = !state.audio.muted; },
  pause: () => {
    if (state.phase === 'play') state.phase = 'paused';
    else if (state.phase === 'paused') state.phase = 'play';
  },
  confirm: () => {
    if (state.phase === 'title' || state.phase === 'won' || state.phase === 'lost') startGame();
  },
  click: clickAction,
});

function update(dt) {
  state.time += dt;
  if (state.phase !== 'play') return;
  state.timeLeft -= dt;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.phase = 'lost';
    state.loseReason = 'time';
    playLose(state.audio);
    return;
  }
  steerShip(state.ship, input.keys, dt);
  moveShip(state.ship, dt, WORLD_WIDTH, WORLD_HEIGHT);
  setThrustHum(state.audio, state.ship.thrusting);
  updateCamera(camera, state.ship);
  screenToWorld(input, camera);
  state.scanner.hover = nearestSystem(state.ship, state.systems, state.scanRange);
  updateScan(state.scanner, dt, state);
  if (input.keys.harvest) harvestTick(state, dt);
  checkFuelWarning(state);
  updateObjective();
  // Stranded: no fuel, no speed, no station in reach.
  const speed = Math.hypot(state.ship.vx, state.ship.vy);
  const nearStation = state.systems.some(
    (s) => s.station && distanceTo(state.ship, s.x, s.y) - s.radius < 90,
  );
  if (state.ship.fuel <= 0 && speed < 8 && !nearStation) {
    state.phase = 'lost';
    state.loseReason = 'fuel';
    playLose(state.audio);
  }
}

function render() {
  drawWorld(ctx, state, camera, state.time);
  drawHud(ctx, state, canvas.width, canvas.height);
  drawOverlay(ctx, state, canvas.width, canvas.height);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shotMode) update(dt);
  render();
  requestAnimationFrame(frame);
}

// A small read-only handle for play-testing from the console.
window.__veilReach = { get state() { return state; } };

// Screenshot scenes (?shot=cover|scan|discovery|victory) stage a fixed,
// deterministic moment of the game and freeze it for the camera.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  state.shotMode = true;
  applyShot(state, shot);
  snapCamera(camera, state.ship);
  render();
  window.__shotReady = true;
} else {
  updateCamera(camera, state.ship);
  requestAnimationFrame(frame);
}
