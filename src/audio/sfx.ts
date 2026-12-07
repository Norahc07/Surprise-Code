const STORAGE_KEY = "surprise-sfx";
const SPARKLE_SCALE = [659.25, 783.99, 880, 987.77, 1174.66, 1318.51];

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = readEnabled();
const lastPlayed: Record<string, number> = {};

function readEnabled() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

function getContext(): AudioContext | null {
  if (!enabled || typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!ctx) {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function throttled(key: string, ms: number) {
  const now = performance.now();
  if (now - (lastPlayed[key] ?? 0) < ms) return true;
  lastPlayed[key] = now;
  return false;
}

function tone(
  c: AudioContext,
  options: {
    type?: OscillatorType;
    from: number;
    to?: number;
    start?: number;
    duration: number;
    gain: number;
  },
) {
  if (!master) return;
  const { type = "sine", from, to = from, start = 0, duration, gain } = options;
  const t0 = c.currentTime + start;
  const osc = c.createOscillator();
  const amp = c.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(from, t0);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, t0 + duration);

  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  osc.connect(amp).connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

function noise(
  c: AudioContext,
  options: {
    start?: number;
    duration: number;
    gain: number;
    filter: BiquadFilterType;
    frequency: number;
    toFrequency?: number;
    attack?: number;
  },
) {
  if (!master) return;
  const { start = 0, duration, gain, filter, frequency, toFrequency, attack = 0 } = options;

  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  }

  const t0 = c.currentTime + start;
  const source = c.createBufferSource();
  const biquad = c.createBiquadFilter();
  const amp = c.createGain();

  source.buffer = noiseBuffer;
  biquad.type = filter;
  biquad.frequency.setValueAtTime(frequency, t0);
  if (toFrequency) biquad.frequency.exponentialRampToValueAtTime(toFrequency, t0 + duration);

  if (attack > 0) {
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + attack);
  } else {
    amp.gain.setValueAtTime(gain, t0);
  }
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  source.connect(biquad).connect(amp).connect(master);
  source.start(t0);
  source.stop(t0 + duration + 0.05);
}

/** Cute little "bloop" for taps. */
function pop() {
  const c = getContext();
  if (!c || throttled("pop", 60)) return;
  tone(c, { from: 320, to: 760, duration: 0.14, gain: 0.34 });
  tone(c, { type: "triangle", from: 960, to: 1480, start: 0.03, duration: 0.1, gain: 0.1 });
}

/** Twinkly rising chime for photos popping into view. */
function sparkle(seed = 0) {
  const c = getContext();
  if (!c || throttled("sparkle", 140)) return;
  const first = seed % 3;
  [0, 1, 2].forEach((step) => {
    tone(c, {
      type: "triangle",
      from: SPARKLE_SCALE[first + step],
      start: step * 0.075,
      duration: 0.32,
      gain: 0.13,
    });
  });
}

/** Party-popper "pop" for confetti. */
function confettiPop() {
  const c = getContext();
  if (!c || throttled("confetti", 90)) return;
  noise(c, { duration: 0.14, gain: 0.32, filter: "highpass", frequency: 1800 });
  tone(c, { from: 190, to: 55, duration: 0.12, gain: 0.34 });
  tone(c, { type: "triangle", from: 1568, to: 2093, start: 0.05, duration: 0.18, gain: 0.07 });
}

/** Soft boom followed by a sparkly crackle. */
function firework() {
  const c = getContext();
  if (!c || throttled("firework", 120)) return;
  noise(c, { duration: 0.9, gain: 0.5, filter: "lowpass", frequency: 520 });
  tone(c, { from: 120, to: 36, duration: 0.65, gain: 0.5 });
  for (let i = 0; i < 9; i += 1) {
    noise(c, {
      start: 0.1 + Math.random() * 0.85,
      duration: 0.035,
      gain: 0.16,
      filter: "highpass",
      frequency: 3200,
    });
  }
  tone(c, {
    type: "triangle",
    from: 2200 + Math.random() * 900,
    to: 1400,
    start: 0.12,
    duration: 0.5,
    gain: 0.05,
  });
}

/** Soft clock tick for the countdown; the last one rings a little brighter. */
function tick(last = false) {
  const c = getContext();
  if (!c) return;
  tone(c, { type: "triangle", from: last ? 1318.51 : 987.77, duration: 0.09, gain: 0.16 });
  tone(c, { from: last ? 659.25 : 493.88, duration: 0.12, gain: 0.12 });
}

/** Bright little arpeggio when the countdown reaches zero. */
function tada() {
  const c = getContext();
  if (!c) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((note, step) => {
    tone(c, { type: "triangle", from: note, start: step * 0.08, duration: 0.45, gain: 0.14 });
  });
}

/** Springy "bloop" for a tulip popping open; pitch climbs with each flower. */
function bloom(index = 0) {
  const c = getContext();
  if (!c) return;
  const note = SPARKLE_SCALE[index % SPARKLE_SCALE.length] * (index >= SPARKLE_SCALE.length ? 1.5 : 1);
  tone(c, { from: note * 0.45, to: note, duration: 0.2, gain: 0.3 });
  tone(c, { type: "triangle", from: note * 2, start: 0.06, duration: 0.28, gain: 0.07 });
}

/** Airy swell for the envelope rising and the letter sliding out. */
function whoosh(soft = false) {
  const c = getContext();
  if (!c) return;
  noise(c, {
    duration: soft ? 0.7 : 0.9,
    gain: soft ? 0.12 : 0.22,
    filter: "bandpass",
    frequency: 320,
    toFrequency: soft ? 1800 : 2600,
    attack: 0.25,
  });
}

/** Papery crinkle for the envelope flap. */
function rustle() {
  const c = getContext();
  if (!c) return;
  [0, 0.07, 0.15].forEach((start) => {
    noise(c, { start, duration: 0.07, gain: 0.14, filter: "bandpass", frequency: 2400 + Math.random() * 1200 });
  });
}

/** Wakes the audio context from a user gesture so later timed sounds can play. */
function unlock() {
  getContext();
}

function isEnabled() {
  return enabled;
}

function setEnabled(value: boolean) {
  enabled = value;
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
  } catch {
    /* storage unavailable, keep in-memory preference */
  }
  if (value) pop();
}

export const sfx = {
  pop,
  sparkle,
  confettiPop,
  firework,
  tick,
  tada,
  bloom,
  whoosh,
  rustle,
  unlock,
  isEnabled,
  setEnabled,
};
