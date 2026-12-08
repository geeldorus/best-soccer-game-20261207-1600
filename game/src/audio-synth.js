// Every sound is synthesised live with WebAudio: boot on ball, the referee's
// whistle, woodwork, and a crowd that swells when the net ripples.

let ctx = null;
let crowdGain = null;
let muted = false;

export function ensureAudio() {
  if (typeof window === 'undefined') return null;
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startCrowdBed();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (crowdGain) crowdGain.gain.value = muted ? 0 : 0.035;
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// A low filtered-noise bed that stands in for ten thousand harbour voices.
function startCrowdBed() {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(3);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 520;
  filter.Q.value = 0.45;
  crowdGain = ctx.createGain();
  crowdGain.gain.value = muted ? 0 : 0.035;
  source.connect(filter).connect(crowdGain).connect(ctx.destination);
  source.start();
}

export function crowdSwell(strength) {
  if (!ctx || muted || !crowdGain) return;
  const now = ctx.currentTime;
  crowdGain.gain.cancelScheduledValues(now);
  crowdGain.gain.setValueAtTime(crowdGain.gain.value, now);
  crowdGain.gain.linearRampToValueAtTime(0.035 + strength * 0.16, now + 0.18);
  crowdGain.gain.exponentialRampToValueAtTime(0.04, now + 2.6);
}

function tone(freqFrom, freqTo, seconds, type, volume) {
  if (!ctx || muted) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), now + seconds);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + seconds + 0.02);
}

export function kickSound(power) {
  tone(150 + power * 60, 55, 0.12, 'sine', 0.12 + power * 0.2);
}

export function passSound() {
  tone(190, 90, 0.07, 'triangle', 0.07);
}

export function tackleSound() {
  tone(110, 45, 0.16, 'square', 0.05);
}

export function postSound() {
  tone(1240, 1180, 0.5, 'sine', 0.12);
  tone(1860, 1790, 0.34, 'sine', 0.05);
}

export function whistleSound(long) {
  if (!ctx || muted) return;
  const bursts = long ? [0, 0.22, 0.44] : [0];
  for (const delay of bursts) {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = 2350;
    lfo.frequency.value = 38;
    lfoGain.gain.value = 260;
    lfo.connect(lfoGain).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.02);
    gain.gain.setValueAtTime(0.045, now + (long ? 0.16 : 0.24));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (long ? 0.2 : 0.3));
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.34);
    lfo.stop(now + 0.34);
  }
}

export function uiClick() {
  tone(660, 520, 0.06, 'triangle', 0.05);
}

export function goalHorn() {
  tone(392, 392, 0.5, 'sawtooth', 0.045);
  setTimeout(() => tone(523, 523, 0.65, 'sawtooth', 0.045), 130);
  crowdSwell(1);
}
