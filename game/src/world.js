// Veil Reach — the star map: every system, planet and site worth reaching.
// The map is hand-placed, not generated, so each place reads as a place:
// a scorched forge world near the star, a ringed gas giant, an ice moon,
// a station, a derelict, and the far dark system where aetherium is richest.

export const STAR = { x: 2100, y: 1300, radius: 110, name: 'Ember Star' };

export const SYSTEMS = [
  {
    id: 'home',
    name: 'Haven Anchorage',
    kind: 'station',
    x: 620, y: 1300,
    radius: 46,
    color: '#57d9c5',
    blurb: 'Home station. Refuel and sell aetherium here.',
    resources: { aetherium: 0, ice: 0, ore: 0 },
    station: true,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'cinder',
    name: 'Cinder',
    kind: 'forge world',
    x: 1150, y: 900,
    radius: 54,
    color: '#ff8a4d',
    blurb: 'A scorched forge world. Rich ore veins under cracked basalt.',
    resources: { aetherium: 6, ice: 0, ore: 18 },
    station: false,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'thalassa',
    name: 'Thalassa',
    kind: 'ocean world',
    x: 1500, y: 1750,
    radius: 62,
    color: '#4db8ff',
    blurb: 'A blue ocean world. Ice shelves hide deep aetherium seeps.',
    resources: { aetherium: 10, ice: 22, ore: 4 },
    station: false,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'gallowglass',
    name: 'Gallowglass',
    kind: 'ringed giant',
    x: 2400, y: 620,
    radius: 96,
    color: '#e8c37a',
    blurb: 'A ringed gas giant. Skim its rings for aetherium crystals.',
    resources: { aetherium: 16, ice: 8, ore: 0 },
    station: false,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'derelict',
    name: 'The Pale Derelict',
    kind: 'derelict',
    x: 2900, y: 1900,
    radius: 40,
    color: '#b78cff',
    blurb: 'A dead survey ship, adrift for decades. Its hold is intact.',
    resources: { aetherium: 12, ice: 0, ore: 10 },
    station: false,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'frostfall',
    name: 'Frostfall',
    kind: 'ice moon',
    x: 3450, y: 950,
    radius: 48,
    color: '#cfe8ff',
    blurb: 'An ice moon around a dead giant. Fuel ice, frozen solid.',
    resources: { aetherium: 8, ice: 30, ore: 2 },
    station: true,
    discovered: false,
    charted: false,
    harvested: 0,
  },
  {
    id: 'umbra',
    name: 'Umbra Deep',
    kind: 'dark system',
    x: 3850, y: 1900,
    radius: 70,
    color: '#8a6fd6',
    blurb: 'The far dark system. The richest aetherium field in the Reach.',
    resources: { aetherium: 24, ice: 6, ore: 6 },
    station: false,
    discovered: false,
    charted: false,
    harvested: 0,
  },
];

// Fuel depots are the only places besides stations where the tank refills.
export const DEPOTS = [
  { x: 1500, y: 1750, systemId: 'thalassa', label: 'Ice depot' },
  { x: 3450, y: 950, systemId: 'frostfall', label: 'Fuel depot' },
];

// Background stars, placed once so the sky is the same every run.
export function buildStarfield(count, width, height) {
  const stars = [];
  let seed = 1234567;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < count; i++) {
    stars.push({
      x: next() * width,
      y: next() * height,
      size: 0.6 + next() * 1.8,
      depth: 0.25 + next() * 0.75,
      twinkle: next() * Math.PI * 2,
    });
  }
  return stars;
}

// A drifting dust cloud the ship can fly through for atmosphere.
export function buildNebulae() {
  return [
    { x: 900, y: 500, radius: 320, color: 'rgba(87, 217, 197, 0.05)' },
    { x: 3100, y: 700, radius: 380, color: 'rgba(183, 140, 255, 0.06)' },
    { x: 3600, y: 2100, radius: 300, color: 'rgba(255, 180, 84, 0.05)' },
    { x: 1500, y: 2100, radius: 280, color: 'rgba(77, 184, 255, 0.05)' },
  ];
}
