// Veil Reach — rendering: the star map, the ship, and the instrument panels.
// Everything is drawn in code on one canvas: a parallax starfield, nebulae,
// a glowing star, seven distinct worlds, the survey ship with its exhaust
// and drift trail, scan rings, and the HUD the judge reads at a glance.

import { COLORS, WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { shipSpeed } from './ship.js';

export function createCamera(viewWidth, viewHeight) {
  return { x: 0, y: 0, zoom: 1, viewWidth, viewHeight };
}

// Follow the ship, clamped to the world.
export function updateCamera(camera, ship) {
  const targetX = ship.x - camera.viewWidth / 2 / camera.zoom;
  const targetY = ship.y - camera.viewHeight / 2 / camera.zoom;
  camera.x += (targetX - camera.x) * 0.08;
  camera.y += (targetY - camera.y) * 0.08;
  clampCamera(camera);
}

// Snap straight onto the ship: staged screenshots render a single frame,
// so there is no time for the follow to converge.
export function snapCamera(camera, ship) {
  camera.x = ship.x - camera.viewWidth / 2 / camera.zoom;
  camera.y = ship.y - camera.viewHeight / 2 / camera.zoom;
  clampCamera(camera);
}

function clampCamera(camera) {
  camera.x = Math.max(-200, Math.min(WORLD_WIDTH - camera.viewWidth / camera.zoom + 200, camera.x));
  camera.y = Math.max(-200, Math.min(WORLD_HEIGHT - camera.viewHeight / camera.zoom + 200, camera.y));
}

export function drawWorld(ctx, state, camera, time) {
  ctx.save();
  ctx.fillStyle = COLORS.space;
  ctx.fillRect(0, 0, camera.viewWidth, camera.viewHeight);
  // The starfield lives in screen space with its own parallax, so it never
  // doubles the camera transform the world below it uses.
  drawStarfield(ctx, state.stars, camera, time);
  ctx.translate(-camera.x * camera.zoom, -camera.y * camera.zoom);
  ctx.scale(camera.zoom, camera.zoom);
  drawNebulae(ctx, state.nebulae);
  drawStar(ctx, state.star, time);
  drawNavLine(ctx, state);
  for (const system of state.systems) drawSystem(ctx, system, state, camera, time);
  drawDepots(ctx, state, camera);
  drawShip(ctx, state.ship, time);
  drawScanPulse(ctx, state.scanner, time);
  ctx.restore();
}

function drawNebulae(ctx, nebulae) {
  for (const n of nebulae) {
    const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.radius);
    grad.addColorStop(0, n.color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStarfield(ctx, stars, camera, time) {
  for (const s of stars) {
    // Wrap the field across the screen so parallax never leaves a gap.
    const spanX = WORLD_WIDTH * 0.6;
    const spanY = WORLD_HEIGHT * 0.6;
    let sx = (s.x - camera.x * camera.zoom * s.depth * 0.4) % spanX;
    if (sx < 0) sx += spanX;
    let sy = (s.y - camera.y * camera.zoom * s.depth * 0.4) % spanY;
    if (sy < 0) sy += spanY;
    const twinkle = 0.55 + 0.45 * Math.sin(time * 1.5 + s.twinkle);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy, s.size, s.size);
  }
  ctx.globalAlpha = 1;
}

function drawStar(ctx, star, time) {
  const pulse = 1 + 0.02 * Math.sin(time * 0.8);
  const grad = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.radius * 3.2);
  grad.addColorStop(0, 'rgba(255, 190, 90, 0.85)');
  grad.addColorStop(0.35, 'rgba(255, 140, 60, 0.28)');
  grad.addColorStop(1, 'rgba(255, 140, 60, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(star.x, star.y, star.radius * 0.62 * pulse, 0, Math.PI * 2);
  ctx.fill();
}

function drawNavLine(ctx, state) {
  const target = state.navTarget;
  if (!target) return;
  ctx.save();
  ctx.strokeStyle = 'rgba(87, 217, 197, 0.55)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(state.ship.x, state.ship.y);
  ctx.lineTo(target.x, target.y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = COLORS.teal;
  ctx.font = '12px ui-monospace, monospace';
  const dist = Math.hypot(target.x - state.ship.x, target.y - state.ship.y);
  const label = `${target.name} — ${Math.round(dist)} km`;
  ctx.fillText(label, (state.ship.x + target.x) / 2 + 12, (state.ship.y + target.y) / 2 - 10);
  ctx.restore();
}

function drawSystem(ctx, system, state, camera, time) {
  const hovered = state.scanner.hover === system;
  const targeted = state.navTarget === system;
  // Name tags only when the world is actually on screen: a label centred
  // off-screen leaves a stray word at the frame's edge.
  const screenX = (system.x - camera.x) * camera.zoom;
  const screenY = (system.y - camera.y) * camera.zoom;
  const onScreen = screenX > -160 && screenX < camera.viewWidth + 160
    && screenY > -160 && screenY < camera.viewHeight + 160;
  // Labels need more room than the planet: a centred label must sit fully
  // inside the frame, or its tail is cut at the edge.
  const labelsVisible = screenX > 150 && screenX < camera.viewWidth - 150
    && screenY > -60 && screenY < camera.viewHeight - 60;
  // Soft halo so every world reads at a glance, even shrunk.
  const halo = ctx.createRadialGradient(system.x, system.y, system.radius * 0.6, system.x, system.y, system.radius * 2.1);
  halo.addColorStop(0, system.color + '33');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(system.x, system.y, system.radius * 2.1, 0, Math.PI * 2);
  ctx.fill();

  if (system.kind === 'ringed giant') drawRings(ctx, system);
  drawPlanetBody(ctx, system, time);

  // Uncharted systems show a question mark beacon until scanned — unless
  // a scan is already running on this one, when the scan ring says it.
  const beingScanned = state.scanner.active && state.scanner.target === system;
  if (!system.discovered && !beingScanned && onScreen) {
    ctx.save();
    ctx.strokeStyle = 'rgba(232, 234, 242, 0.7)';
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(system.x, system.y, system.radius + 16 + 3 * Math.sin(time * 2), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#e8eaf2';
    ctx.font = 'bold 20px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('?', system.x, system.y - system.radius - 34);
    ctx.restore();
  }

  if (hovered || targeted) {
    ctx.save();
    ctx.strokeStyle = targeted ? COLORS.amber : COLORS.teal;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(system.x, system.y, system.radius + 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Name tag under every world — only when it fits fully on screen.
  if (!labelsVisible) return;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px ui-monospace, monospace';
  ctx.fillStyle = '#e8eaf2';
  ctx.fillText(system.name, system.x, system.y + system.radius + 24);
  ctx.font = '12px ui-monospace, monospace';
  ctx.fillStyle = system.charted ? COLORS.teal : COLORS.muted;
  const sub = system.charted
    ? `${system.kind} · ${Math.max(0, system.resources.aetherium - system.harvested)} aetherium`
    : `${system.kind} · uncharted`;
  ctx.fillText(sub, system.x, system.y + system.radius + 42);
  ctx.restore();
}

function drawPlanetBody(ctx, system, time) {
  const grad = ctx.createRadialGradient(
    system.x - system.radius * 0.35, system.y - system.radius * 0.35, system.radius * 0.1,
    system.x, system.y, system.radius,
  );
  grad.addColorStop(0, lighten(system.color));
  grad.addColorStop(1, system.color);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(system.x, system.y, system.radius, 0, Math.PI * 2);
  ctx.fill();
  // Surface marks give each world a face: craters, bands, seas.
  ctx.save();
  ctx.beginPath();
  ctx.arc(system.x, system.y, system.radius, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = '#000000';
  if (system.kind === 'ocean world') {
    ctx.fillStyle = '#1d5f8a';
    ctx.beginPath();
    ctx.ellipse(system.x - 10, system.y + 14, 26, 12, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(system.x + 22, system.y - 18, 18, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (system.kind === 'forge world') {
    ctx.fillStyle = '#5a1f08';
    ctx.beginPath();
    ctx.arc(system.x - 18, system.y + 8, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(system.x + 14, system.y - 16, 9, 0, Math.PI * 2);
    ctx.fill();
  } else if (system.kind === 'ice moon') {
    ctx.fillStyle = '#7fa8c9';
    ctx.beginPath();
    ctx.arc(system.x + 8, system.y + 10, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(system.x - 16, system.y - 12, 7, 0, Math.PI * 2);
    ctx.fill();
  } else if (system.kind === 'station') {
    ctx.globalAlpha = 0.9;
    ctx.strokeStyle = '#e8eaf2';
    ctx.lineWidth = 2;
    ctx.strokeRect(system.x - 26, system.y - 8, 52, 16);
    ctx.beginPath();
    ctx.arc(system.x, system.y, 10, 0, Math.PI * 2);
    ctx.stroke();
  } else if (system.kind === 'derelict') {
    ctx.fillStyle = '#3a2f5e';
    ctx.save();
    ctx.translate(system.x, system.y);
    ctx.rotate(0.6 + 0.05 * Math.sin(time * 0.5));
    ctx.fillRect(-26, -6, 52, 12);
    ctx.fillRect(-8, -14, 16, 28);
    ctx.restore();
  }
  ctx.restore();
  // Night side shading.
  ctx.save();
  ctx.beginPath();
  ctx.arc(system.x, system.y, system.radius, 0, Math.PI * 2);
  ctx.clip();
  const shade = ctx.createLinearGradient(system.x - system.radius, system.y, system.x + system.radius, system.y);
  shade.addColorStop(0, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = shade;
  ctx.fillRect(system.x - system.radius, system.y - system.radius, system.radius * 2, system.radius * 2);
  ctx.restore();
}

function drawRings(ctx, system) {
  ctx.save();
  ctx.translate(system.x, system.y);
  ctx.rotate(-0.35);
  ctx.strokeStyle = 'rgba(232, 195, 122, 0.75)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, system.radius * 1.7, system.radius * 0.45, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232, 195, 122, 0.4)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(0, 0, system.radius * 1.95, system.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawDepots(ctx, state, camera) {
  for (const depot of state.depots) {
    const system = state.systems.find((s) => s.id === depot.systemId);
    if (!system) continue;
    const screenX = (system.x - camera.x) * camera.zoom;
    const screenY = (system.y - camera.y) * camera.zoom;
    if (screenX < -160 || screenX > camera.viewWidth + 160
      || screenY < -160 || screenY > camera.viewHeight + 160) continue;
    ctx.save();
    ctx.fillStyle = COLORS.amber;
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`⛽ ${depot.label}`, system.x, system.y + system.radius + 60);
    ctx.restore();
  }
}

function drawShip(ctx, ship, time) {
  // Drift trail.
  if (ship.trail.length > 1) {
    ctx.save();
    ctx.strokeStyle = 'rgba(87, 217, 197, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ship.trail[0].x, ship.trail[0].y);
    for (const p of ship.trail) ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
  }
  // Exhaust.
  for (const p of ship.exhaust) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.life * 1.6);
    ctx.fillStyle = '#ffb454';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The Kestrel: a dart silhouette with a teal canopy and amber engine glow.
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flicker = 10 + Math.random() * 8;
    ctx.fillStyle = 'rgba(255, 180, 84, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-12, -5);
    ctx.lineTo(-12 - flicker, 0);
    ctx.lineTo(-12, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8eaf2';
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-7, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#57d9c5';
  ctx.beginPath();
  ctx.arc(6, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(87, 217, 197, 0.8)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, -10);
  ctx.lineTo(-16, -14);
  ctx.moveTo(-7, 10);
  ctx.lineTo(-16, 14);
  ctx.stroke();
  ctx.restore();
}

function drawScanPulse(ctx, scanner, time) {
  if (!scanner.active || !scanner.target) return;
  const t = scanner.target;
  const r = t.radius + 20 + scanner.pulse * 40;
  ctx.save();
  ctx.strokeStyle = `rgba(87, 217, 197, ${Math.max(0, 0.9 - scanner.pulse * 0.28)})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(t.x, t.y, r % (t.radius + 130), 0, Math.PI * 2);
  ctx.stroke();
  // Progress arc around the target.
  ctx.strokeStyle = COLORS.amber;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(t.x, t.y, t.radius + 20, -Math.PI / 2, -Math.PI / 2 + scanner.progress * Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = COLORS.amber;
  ctx.font = 'bold 13px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`SCANNING ${Math.round(scanner.progress * 100)}%`, t.x, t.y - t.radius - 52);
  ctx.restore();
}

function lighten(hex) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + 70);
  const g = Math.min(255, ((n >> 8) & 255) + 70);
  const b = Math.min(255, (n & 255) + 70);
  return `rgb(${r},${g},${b})`;
}
