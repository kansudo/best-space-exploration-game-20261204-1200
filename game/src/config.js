// Veil Reach — tuning constants for the whole game.
// One place for every number a designer would reach for: the mission goal,
// the clock, the ship's handling and the economy of fuel and aetherium.

export const WORLD_WIDTH = 4200;
export const WORLD_HEIGHT = 2600;

export const MISSION = {
  // Chart every system and gather this much aetherium, then jump home.
  systemsToChart: 7,
  aetheriumGoal: 60,
  // Mission clock in seconds of play.
  timeLimit: 720,
  // Fuel the ship starts with; refuel only at stations and depots.
  startFuel: 100,
  tankSize: 100,
};

export const SHIP_TUNING = {
  thrustAccel: 150,
  turnRate: 3.4,
  drag: 0.12,
  maxSpeed: 420,
  brakeAccel: 220,
  // Fuel burned per second of full thrust.
  thrustBurn: 6,
  // Fuel burned per second while the brake fires.
  brakeBurn: 2,
  radius: 14,
};

export const SCAN_TUNING = {
  // Range inside which a system can be scanned.
  range: 340,
  // Seconds a scan takes to complete.
  duration: 1.6,
  // Range inside which a charted system can be harvested.
  harvestRange: 150,
  // Aetherium yielded per harvest tick.
  harvestYield: 4,
};

export const ECONOMY = {
  // Credits earned per unit of aetherium sold at a station.
  aetheriumPrice: 12,
  // Credits earned for charting a new system.
  chartBonus: 40,
  // Fuel bought per credit at a station.
  fuelPerCredit: 2,
};

export const COLORS = {
  space: '#070b16',
  starlight: '#e8eaf2',
  panel: 'rgba(10, 16, 32, 0.82)',
  panelLine: 'rgba(87, 217, 197, 0.35)',
  teal: '#57d9c5',
  amber: '#ffb454',
  violet: '#b78cff',
  coral: '#ff6b5e',
  muted: '#8b93a7',
};
