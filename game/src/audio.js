// audio.js — tiny synthesized chimes, no sound files. The context is
// created lazily on the first user gesture so browsers stay happy.

let context = null;
let enabled = true;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === "suspended") context.resume();
  return context;
}

function tone(freq, start, length, type = "sine", gain = 0.16) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const t = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function playFound(combo = 1) {
  const base = 660 + Math.min(combo, 6) * 60;
  tone(base, 0, 0.18, "sine", 0.18);
  tone(base * 1.5, 0.09, 0.26, "sine", 0.16);
}

export function playMiss() {
  tone(196, 0, 0.22, "triangle", 0.14);
  tone(165, 0.1, 0.28, "triangle", 0.12);
}

export function playHint() {
  tone(880, 0, 0.14, "sine", 0.1);
  tone(1175, 0.12, 0.2, "sine", 0.1);
}

export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, "sine", 0.16));
}

export function playLose() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.16, 0.32, "triangle", 0.13));
}

export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

export function soundEnabled() {
  return enabled;
}
