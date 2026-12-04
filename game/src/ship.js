// Veil Reach — the survey ship: thrust, drift and fuel.
// Newtonian flight on purpose: thrust changes velocity, velocity persists,
// and every burn costs fuel, so a route is a decision, not a straight line.

import { SHIP_TUNING } from './config.js';

export function createShip() {
  return {
    x: 700,
    y: 1300,
    vx: 0,
    vy: 0,
    angle: 0,
    fuel: 100,
    thrusting: false,
    braking: false,
    // Exhaust particles trail behind the ship while it burns.
    exhaust: [],
    // A short trail line so drift is visible on screen.
    trail: [],
  };
}

// Steer with the keys held this frame. Returns nothing; mutates the ship.
export function steerShip(ship, keys, dt) {
  ship.thrusting = false;
  ship.braking = false;
  if (keys.left) ship.angle -= SHIP_TUNING.turnRate * dt;
  if (keys.right) ship.angle += SHIP_TUNING.turnRate * dt;
  if (keys.up && ship.fuel > 0) {
    const burn = Math.min(SHIP_TUNING.thrustBurn * dt, ship.fuel);
    ship.fuel -= burn;
    ship.vx += Math.cos(ship.angle) * SHIP_TUNING.thrustAccel * dt;
    ship.vy += Math.sin(ship.angle) * SHIP_TUNING.thrustAccel * dt;
    ship.thrusting = true;
    spawnExhaust(ship);
  }
  if (keys.down && ship.fuel > 0) {
    const burn = Math.min(SHIP_TUNING.brakeBurn * dt, ship.fuel);
    ship.fuel -= burn;
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 1) {
      const slow = Math.min(SHIP_TUNING.brakeAccel * dt, speed);
      ship.vx -= (ship.vx / speed) * slow;
      ship.vy -= (ship.vy / speed) * slow;
    }
    ship.braking = true;
  }
}

// Drift, drag and the world edge. The Reach has no walls, only a long way back.
export function moveShip(ship, dt, worldWidth, worldHeight) {
  const drag = Math.exp(-SHIP_TUNING.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP_TUNING.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP_TUNING.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP_TUNING.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  const margin = 60;
  if (ship.x < margin) { ship.x = margin; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > worldWidth - margin) { ship.x = worldWidth - margin; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < margin) { ship.y = margin; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > worldHeight - margin) { ship.y = worldHeight - margin; ship.vy = -Math.abs(ship.vy) * 0.5; }
  ship.trail.push({ x: ship.x, y: ship.y });
  if (ship.trail.length > 40) ship.trail.shift();
  for (const p of ship.exhaust) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
  }
  ship.exhaust = ship.exhaust.filter((p) => p.life > 0);
}

function spawnExhaust(ship) {
  const back = ship.angle + Math.PI;
  const spread = (Math.random() - 0.5) * 0.5;
  ship.exhaust.push({
    x: ship.x + Math.cos(back) * 16,
    y: ship.y + Math.sin(back) * 16,
    vx: Math.cos(back + spread) * 120 + ship.vx * 0.4,
    vy: Math.sin(back + spread) * 120 + ship.vy * 0.4,
    life: 0.5,
    size: 2 + Math.random() * 2.5,
  });
}

export function shipSpeed(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

// Distance from the ship to a point, used for scan and dock ranges.
export function distanceTo(ship, x, y) {
  return Math.hypot(ship.x - x, ship.y - y);
}
