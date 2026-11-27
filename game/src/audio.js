// Turkey Run — all sound is synthesized with WebAudio. No audio files.
// A tiny synth: short oscillator blips, filtered noise bursts, and a
// two-note gobble. The AudioContext is created lazily on the first
// user gesture, so browsers never block the game for autoplay policy.
let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// Cheerful banjo-ish pluck pattern (MIDI notes) for the run music.
const MELODY = [76, 79, 81, 79, 76, 74, 72, 74, 76, 79, 81, 84, 81, 79, 76, 72];
const BASS = [48, 48, 55, 48, 53, 48, 55, 50];

export function ensureAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function midiToFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function blip(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'square';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol || 0.12, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, vol, lowFreq) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowFreq || 900;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol || 0.2, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export const sfx = {
  jump() {
    blip(320, 0.16, 'square', 0.1, 640);
  },
  corn() {
    blip(880, 0.09, 'sine', 0.14);
    setTimeout(() => blip(1318, 0.12, 'sine', 0.12), 60);
  },
  hit() {
    noiseBurst(0.25, 0.3, 500);
    blip(140, 0.25, 'sawtooth', 0.16, 60);
  },
  knife() {
    blip(1400, 0.12, 'sine', 0.08, 300);
  },
  gobble() {
    // Gobble-gobble: three quick descending clucks.
    [520, 430, 360].forEach((f, i) => {
      setTimeout(() => {
        blip(f, 0.09, 'square', 0.14, f * 0.7);
        blip(f * 1.5, 0.06, 'triangle', 0.08);
      }, i * 110);
    });
  },
  farmerShout() {
    blip(180, 0.3, 'sawtooth', 0.14, 90);
  },
  escape() {
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      setTimeout(() => blip(f, 0.35, 'triangle', 0.14), i * 130);
    });
  },
  caught() {
    [392, 330, 262, 196].forEach((f, i) => {
      setTimeout(() => blip(f, 0.3, 'sawtooth', 0.12), i * 160);
    });
  },
};

export function startMusic() {
  if (!ctx || musicTimer) return;
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const note = MELODY[musicStep % MELODY.length];
    const bass = BASS[Math.floor(musicStep / 2) % BASS.length];
    blip(midiToFreq(note), 0.16, 'triangle', 0.05);
    if (musicStep % 2 === 0) blip(midiToFreq(bass), 0.22, 'sine', 0.07);
    musicStep++;
  }, 210);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}
