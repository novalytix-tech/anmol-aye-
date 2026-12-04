/**
 * Booking celebration melody: original, soft bell tones synthesised with the Web Audio API (no audio file,
 * nothing fetched). A short rising "achievement" phrase, then a quiet two-phrase motif that repeats every
 * few seconds while the confirmation is open. Gentle volume throughout.
 *
 * - primeChime(): call inside the submit click. Browsers only allow sound after a user gesture and the
 *   backend answer arrives later, so the audio context is unlocked here (silently, no sound).
 * - startCelebration(): call only once the backend has confirmed a booking; returns stop(). Only one
 *   melody ever plays (starting again stops the previous one). It stops by itself when the page is
 *   hidden, and stays silent if the browser blocks audio (the visual celebration does not depend on it).
 */
let ctx: AudioContext | null = null;
let active: { stop: () => void } | null = null;

const audio = () => {
  if (ctx) return ctx;
  const AC: typeof AudioContext | undefined =
    typeof window === 'undefined' ? undefined : window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
};

export const primeChime = () => {
  const c = audio();
  if (c && c.state === 'suspended') c.resume().catch(() => undefined);
};

/** One bell-like note: a sine with a quiet octave overtone, quick soft attack, smooth decay */
const note = (c: AudioContext, out: AudioNode, freq: number, start: number, length: number, peak: number) => {
  const gain = c.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  gain.connect(out);

  const overtoneGain = c.createGain();
  overtoneGain.gain.value = 0.2;
  overtoneGain.connect(gain);

  const tone = c.createOscillator();
  tone.type = 'sine';
  tone.frequency.value = freq;
  tone.connect(gain);

  const overtone = c.createOscillator();
  overtone.type = 'sine';
  overtone.frequency.value = freq * 2;
  overtone.connect(overtoneGain);

  [tone, overtone].forEach(o => {
    o.start(start);
    o.stop(start + length + 0.05);
  });
};

type Phrase = [freq: number, at: number, length: number, peak: number][];
// Opening: a rising major arpeggio that settles (G5 C6 E6 G6, then C6 + E6 together)
const OPENING: Phrase = [
  [783.99, 0, 0.5, 0.06],
  [1046.5, 0.14, 0.5, 0.06],
  [1318.51, 0.28, 0.55, 0.055],
  [1567.98, 0.42, 1.1, 0.05],
  [1046.5, 0.95, 1.2, 0.03],
  [1318.51, 0.95, 1.2, 0.025],
];
// Quiet repeating motif, alternating between two answers
const MOTIF_A: Phrase = [
  [1318.51, 0, 0.6, 0.026],
  [1567.98, 0.32, 0.6, 0.024],
  [2093.0, 0.64, 1.3, 0.02],
];
const MOTIF_B: Phrase = [
  [1174.66, 0, 0.6, 0.026],
  [1567.98, 0.32, 0.6, 0.024],
  [1975.53, 0.64, 1.3, 0.02],
];
const FIRST_MOTIF_MS = 3200;
const MOTIF_EVERY_MS = 5600;
/** If the browser unlocks audio later than this (on some other tap), stay silent rather than start late */
const LATE_MS = 1500;

export const startCelebration = (): (() => void) => {
  active?.stop();
  const c = audio();
  if (!c) return () => undefined;

  const master = c.createGain();
  master.gain.value = 1;
  master.connect(c.destination);
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let round = 0;

  const play = (phrase: Phrase) => {
    try {
      const t0 = c.currentTime + 0.03;
      phrase.forEach(([f, at, len, peak]) => note(c, master, f, t0 + at, len, peak));
    } catch {
      /* audio not available: the visual celebration is enough */
    }
  };
  const loop = () => {
    if (stopped) return;
    play(round++ % 2 ? MOTIF_B : MOTIF_A);
    timer = setTimeout(loop, MOTIF_EVERY_MS);
  };
  const begin = () => {
    if (stopped) return;
    play(OPENING);
    timer = setTimeout(loop, FIRST_MOTIF_MS);
  };

  const onVisibility = () => {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') stop();
  };
  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (timer) clearTimeout(timer);
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility);
    try {
      // Quick fade (no click), then cut everything still scheduled
      const now = c.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(master.gain.value, now);
      master.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      setTimeout(() => master.disconnect(), 150);
    } catch {
      /* already gone */
    }
    if (active === handle) active = null;
  };
  const handle = { stop };
  active = handle;
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility);

  if (c.state === 'suspended') {
    const asked = Date.now();
    c.resume()
      .then(() => (Date.now() - asked < LATE_MS ? begin() : stop()))
      .catch(() => stop());
  } else begin();

  return stop;
};
