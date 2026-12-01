// Synthesised sound effects. No audio files ship with the game: every blip
// is an oscillator shaped in code, so the game stays fully offline.

let audioCtx = null;
let muted = false;

function ctx() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freqStart, freqEnd, duration, type, volume) {
  if (muted) return;
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, ac.currentTime);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), ac.currentTime + duration);
  gain.gain.setValueAtTime(volume, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + duration);
}

export function unlockAudio() {
  ctx();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export function playPickup(combo) {
  const base = 520 + Math.min(combo, 5) * 70;
  tone(base, base * 1.6, 0.12, 'sine', 0.16);
}

export function playPulse() {
  tone(220, 660, 0.18, 'triangle', 0.12);
}

export function playHit() {
  tone(160, 40, 0.35, 'sawtooth', 0.22);
  tone(90, 30, 0.4, 'square', 0.12);
}

export function playNearMiss() {
  tone(880, 1320, 0.08, 'sine', 0.08);
}

export function playWave() {
  tone(392, 392, 0.12, 'triangle', 0.14);
  setTimeout(() => tone(523, 523, 0.12, 'triangle', 0.14), 110);
  setTimeout(() => tone(659, 784, 0.2, 'triangle', 0.14), 220);
}

export function playGameOver() {
  tone(392, 392, 0.22, 'triangle', 0.16);
  setTimeout(() => tone(311, 311, 0.22, 'triangle', 0.16), 200);
  setTimeout(() => tone(233, 180, 0.45, 'triangle', 0.16), 400);
}
