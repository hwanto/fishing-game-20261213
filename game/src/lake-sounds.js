// Lake sounds, synthesized: no audio files, just oscillators and noise.
//
// The context is created on the first input (browsers insist), and every
// effect is a short envelope over a tone or a filtered noise burst: the
// whoosh of a cast, the plop of the bobber, the tick of a nibble, the
// ding when a fish commits, reel clicks while winding, and a small chime
// when a catch is written into the ledger.

let ctx = null;
let master = null;
let muted = false;

export function wakeAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freqFrom, freqTo, seconds, type, gainPeak, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqFrom, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqTo), t0 + seconds);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + seconds + 0.05);
}

function noiseBurst(seconds, filterFreq, gainPeak, delay = 0, sweepTo = null) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, t0);
  if (sweepTo) filter.frequency.exponentialRampToValueAtTime(sweepTo, t0 + seconds);
  filter.Q.value = 0.9;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds);
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const lakeSounds = {
  castWhoosh() { noiseBurst(0.45, 500, 0.20, 0, 2400); },
  bobberPlop() { tone(420, 140, 0.16, 'sine', 0.25); noiseBurst(0.12, 900, 0.10); },
  nibbleTick() { tone(1150, 900, 0.05, 'triangle', 0.10); },
  biteDing() { tone(880, 880, 0.12, 'triangle', 0.22); tone(1318, 1318, 0.2, 'triangle', 0.22, 0.09); },
  hookSet() { noiseBurst(0.18, 1600, 0.22, 0, 500); tone(300, 520, 0.14, 'sawtooth', 0.06); },
  reelClick() { noiseBurst(0.03, 2600, 0.07); },
  splash() { noiseBurst(0.5, 700, 0.26, 0, 240); },
  lineSnap() { noiseBurst(0.08, 3400, 0.3); tone(900, 180, 0.25, 'square', 0.08, 0.02); },
  catchChime() {
    tone(659, 659, 0.16, 'triangle', 0.2);
    tone(880, 880, 0.16, 'triangle', 0.2, 0.11);
    tone(1175, 1175, 0.3, 'triangle', 0.22, 0.22);
  },
  coinClink() { tone(1568, 1568, 0.07, 'square', 0.05); tone(2093, 2093, 0.14, 'square', 0.05, 0.05); },
  uiClick() { tone(700, 620, 0.05, 'triangle', 0.10); },
  deniedBuzz() { tone(160, 130, 0.18, 'square', 0.10); },
  dayBell() { tone(523, 523, 0.7, 'sine', 0.22); tone(784, 784, 0.9, 'sine', 0.14, 0.18); },
};
