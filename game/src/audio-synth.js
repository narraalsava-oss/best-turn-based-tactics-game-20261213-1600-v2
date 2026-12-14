// audio-synth.js — every sound is synthesized; the game ships no assets.
// A lantern chime for selection, a bow twang, a slam thud, victory bells.

let ctx = null;

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch { ctx = null; }
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const amp = ac.createGain(); amp.gain.value = gain;
  const filter = ac.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  select() { tone(880, 0.09, 'sine', 0.06); },
  move() { tone(340, 0.12, 'triangle', 0.07, 460); },
  shoot() { tone(1200, 0.16, 'sawtooth', 0.045, 300); noise(0.08, 0.04); },
  hit() { noise(0.16, 0.16); tone(150, 0.18, 'square', 0.08, 70); },
  miss() { tone(700, 0.18, 'sine', 0.05, 380); },
  heal() { tone(660, 0.22, 'sine', 0.08); tone(990, 0.3, 'sine', 0.07, null, 0.1); },
  fire() { noise(0.4, 0.14); tone(220, 0.35, 'sawtooth', 0.05, 90); },
  slam() { tone(64, 0.55, 'sine', 0.3, 34); noise(0.4, 0.2); },
  mark() { tone(1320, 0.12, 'triangle', 0.08); tone(1760, 0.16, 'triangle', 0.06, null, 0.07); },
  turn() { tone(523, 0.16, 'triangle', 0.09); tone(784, 0.22, 'triangle', 0.09, null, 0.12); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.16)); },
  defeat() { [392, 330, 262].forEach((f, i) => tone(f, 0.45, 'triangle', 0.1, null, i * 0.2)); },
};
