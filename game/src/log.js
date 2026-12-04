// Veil Reach — the discovery log: everything the survey finds, in order.
// The log is the game's memory. Every scan, harvest and sale writes one
// line, and the HUD shows the newest lines so the player can see the story
// of the run at a glance.

export function createLog() {
  return { entries: [], count: 0 };
}

export function logEntry(log, kind, text) {
  log.entries.push({ kind, text, at: log.count });
  log.count += 1;
  if (log.entries.length > 60) log.entries.shift();
}

// The newest lines first, for the HUD panel.
export function recentEntries(log, n) {
  return log.entries.slice(-n).reverse();
}

export function logScan(log, system) {
  const parts = [];
  if (system.resources.aetherium > 0) parts.push(`${system.resources.aetherium} aetherium`);
  if (system.resources.ice > 0) parts.push(`${system.resources.ice} ice`);
  if (system.resources.ore > 0) parts.push(`${system.resources.ore} ore`);
  const found = parts.length > 0 ? parts.join(', ') : 'nothing worth taking';
  logEntry(log, 'scan', `Scanned ${system.name} — ${found}.`);
}

export function logCharted(log, system) {
  logEntry(log, 'chart', `Charted ${system.name}. The map grows.`);
}

export function logHarvest(log, system, amount) {
  logEntry(log, 'harvest', `Harvested ${amount} aetherium at ${system.name}.`);
}

export function logRefuel(log, system) {
  logEntry(log, 'fuel', `Refuelled at ${system.name}. Tanks full.`);
}

export function logSale(log, amount, credits) {
  logEntry(log, 'sale', `Sold ${amount} aetherium for ${credits} credits.`);
}

export function logUpgrade(log, name) {
  logEntry(log, 'upgrade', `Upgrade fitted: ${name}.`);
}

export function logWarning(log, text) {
  logEntry(log, 'warning', text);
}
