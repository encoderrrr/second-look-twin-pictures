// audio.js — every sound is synthesized with WebAudio; no files.
// A soft two-note find chime that climbs with the streak, a low thud
// for a wrong guess, a shimmer for hints and a small fanfare.

let context = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type, gainPeak, glideTo) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, at + length);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(gainPeak, at + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

export function soundFind(streak) {
  const base = 523 * Math.pow(1.059, Math.min(streak, 8));
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.14);
  tone(base * 2, 0.14, 0.34, 'triangle', 0.08);
}

export function soundWrong() {
  tone(160, 0, 0.28, 'triangle', 0.18, 92);
  tone(84, 0, 0.3, 'sine', 0.14, 60);
}

export function soundHint() {
  tone(880, 0, 0.4, 'sine', 0.07, 1320);
  tone(1174, 0.12, 0.45, 'sine', 0.06, 1760);
}

export function soundTick() {
  tone(1046, 0, 0.07, 'square', 0.035);
}

export function soundClick() {
  tone(660, 0, 0.09, 'triangle', 0.08);
}

export function soundWin() {
  [523, 659, 784, 1046, 1318].forEach((freq, i) => {
    tone(freq, i * 0.11, 0.5, 'triangle', 0.13);
  });
  tone(262, 0, 0.9, 'sine', 0.07);
}

export function soundLose() {
  [392, 330, 262].forEach((freq, i) => {
    tone(freq, i * 0.16, 0.45, 'triangle', 0.12);
  });
}
