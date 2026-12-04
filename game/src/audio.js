// Veil Reach — sound: everything the ship hears, made with oscillators.
// No audio files, no network: a small synth that hums while thrusting,
// pings when a scan lands, and chimes when a discovery is made.

export function createAudio() {
  const ctx = typeof AudioContext !== 'undefined' ? new AudioContext() : null;
  const audio = {
    ctx,
    muted: false,
    thrustNodes: null,
    master: null,
  };
  if (ctx) {
    audio.master = ctx.createGain();
    audio.master.gain.value = 0.35;
    audio.master.connect(ctx.destination);
  }
  return audio;
}

function tone(audio, freq, dur, type, volume, slideTo) {
  if (!audio.ctx || audio.muted) return;
  const ctx = audio.ctx;
  if (ctx.state === 'suspended') void ctx.resume();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audio.master);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function playScan(audio) {
  tone(audio, 880, 0.25, 'sine', 0.25, 1320);
}

export function playChart(audio) {
  tone(audio, 523, 0.18, 'triangle', 0.3);
  setTimeout(() => tone(audio, 784, 0.3, 'triangle', 0.3), 90);
}

export function playHarvest(audio) {
  tone(audio, 392, 0.12, 'square', 0.12, 520);
}

export function playUpgrade(audio) {
  tone(audio, 440, 0.15, 'triangle', 0.3);
  setTimeout(() => tone(audio, 554, 0.15, 'triangle', 0.3), 110);
  setTimeout(() => tone(audio, 659, 0.3, 'triangle', 0.3), 220);
}

export function playWarning(audio) {
  tone(audio, 220, 0.3, 'sawtooth', 0.18, 180);
}

export function playClick(audio) {
  tone(audio, 660, 0.06, 'sine', 0.2);
}

export function playWin(audio) {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => tone(audio, n, 0.4, 'triangle', 0.3), i * 140));
}

export function playLose(audio) {
  tone(audio, 330, 0.6, 'sawtooth', 0.2, 110);
}

// A soft engine hum while the ship burns. Starts and stops with thrust.
export function setThrustHum(audio, on) {
  if (!audio.ctx) return;
  if (on && !audio.thrustNodes) {
    const ctx = audio.ctx;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.value = 55;
    gain.gain.value = 0.06;
    osc.connect(gain);
    gain.connect(audio.master);
    osc.start();
    audio.thrustNodes = { osc, gain };
  } else if (!on && audio.thrustNodes) {
    const { osc, gain } = audio.thrustNodes;
    gain.gain.setValueAtTime(gain.gain.value, audio.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audio.ctx.currentTime + 0.15);
    osc.stop(audio.ctx.currentTime + 0.2);
    audio.thrustNodes = null;
  }
}
