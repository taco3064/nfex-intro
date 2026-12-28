// The sound effects of the upgrade horror Short, one track for both languages. scripts/music.mjs
// writes it to public/music/. Every time that the picture shares comes from
// src/upgrade-short/timing.ts; a sound that starts a little beside its picture adds an offset here.
import { FPS } from '../src/storyboard.ts';
import { UPGRADE_SHORT_FRAMES, upgradePartTimings, upgradeTimes } from '../src/upgrade-short/timing.ts';

/** Volume curves are exponential, so they start and end at this level, far below hearing, and not at 0. */
const SILENCE = 0.0001;
/** How hard the mix is pressed into the soft clip: enough for `npm run render` to reach its loudness. */
const DRIVE = 4;
const NOISE_SEED = 20261228;
const LOW_PASS_Q = 10 ** (0.7 / 20);
const BAND_PASS_Q = 2.5;

/** Evenly spread numbers from -1 to 1 (mulberry32), the same ones on every run. */
const createNoise = (seed) => {
  let state = seed;
  return () => {
    state = (state + 0x6D2B79F5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 31 - 1;
  };
};

/** Rounds off a jump at phase 0 of a wave, `step` being the phase per sample, so that high tones do not alias. */
const getJumpCorrection = (phase, step) => {
  if (phase < step) {
    return -((1 - phase / step) ** 2);
  }
  return phase > 1 - step ? (1 - (1 - phase) / step) ** 2 : 0;
};

/** One sample of each wave from its phase, which goes from 0 to 1 in every period. */
const waves = {
  sine: phase => Math.sin(2 * Math.PI * phase),
  triangle: phase => 1 - 4 * Math.abs(((phase + 0.25) % 1) - 0.5),
  square: (phase, step) =>
    (phase < 0.5 ? 1 : -1) + getJumpCorrection(phase, step) - getJumpCorrection((phase + 0.5) % 1, step),
  sawtooth: (phase, step) => {
    const shifted = (phase + 0.5) % 1;
    return 2 * shifted - 1 - getJumpCorrection(shifted, step);
  },
};

/** Goes exponentially from one value to another while `progress` goes from 0 to 1. */
const glide = (from, to, progress) => from * (to / from) ** progress;

/** A second-order low-pass or band-pass filter that keeps its state from sample to sample. */
const createFilter = (type, sampleRate) => {
  const isLowPass = type === 'low-pass';
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return (input, frequency) => {
    const angle = (2 * Math.PI * frequency) / sampleRate;
    const cosine = Math.cos(angle);
    const alpha = Math.sin(angle) / (2 * (isLowPass ? LOW_PASS_Q : BAND_PASS_Q));
    const fed = isLowPass ? ((1 - cosine) / 2) * (input + 2 * x1 + x2) : alpha * (input - x2);
    const output = (fed + 2 * cosine * y1 - (1 - alpha) * y2) / (1 + alpha);
    [x2, x1, y2, y1] = [x1, input, y1, output];
    return output;
  };
};

/**
 * The tools that add effects to `samples`. Times are in seconds and frequencies in hertz. An effect
 * reaches its `level` after `attack`, fades until `duration` is over, and leaves nothing behind.
 */
const createEffects = (samples, sampleRate) => {
  const getNoise = createNoise(NOISE_SEED);

  /** Calls `getSample(progress)` for each sample of one effect and adds it under the volume curve. */
  const addEffect = (start, { duration, level, attack = 0.005 }, getSample) => {
    const first = Math.round(start * sampleRate);
    const count = Math.round(duration * sampleRate);
    for (let index = 0; index < count && first + index < samples.length; index += 1) {
      const age = index / sampleRate;
      const volume = age < attack
        ? glide(SILENCE, level, age / attack)
        : glide(level, SILENCE, (age - attack) / (duration - attack));
      samples[first + index] += volume * getSample(age / duration, age);
    }
  };

  /** A tone that glides from `from` to `to`. Its vibrato moves it `depth` hertz up and down, `rate` times a second. */
  const tone = (start, { wave = 'sine', from, to = from, lowPass, vibrato, ...curve }) => {
    const filter = lowPass ? createFilter('low-pass', sampleRate) : undefined;
    let phase = 0;
    addEffect(start, curve, (progress, age) => {
      const shift = vibrato ? vibrato.depth * Math.sin(2 * Math.PI * vibrato.rate * age) : 0;
      const step = (glide(from, to, progress) + shift) / sampleRate;
      const sample = waves[wave](phase, step);
      phase = (phase + step) % 1;
      return filter ? filter(sample, lowPass) : sample;
    });
  };

  /** Noise through a filter whose frequency glides from `from` to `to`. */
  const noise = (start, { filter: type = 'band-pass', from, to = from, ...curve }) => {
    const filter = createFilter(type, sampleRate);
    addEffect(start, curve, progress => filter(getNoise(), glide(from, to, progress)));
  };

  const thud = (start, level) => {
    tone(start, { from: 120, to: 36, duration: 0.4, level });
    noise(start, { filter: 'low-pass', from: 900, duration: 0.09, level: level / 2 });
  };

  const chime = (start, frequencies, level) => frequencies.forEach((from, index) => {
    tone(start + index * 0.08, { from, duration: 0.9, level });
    tone(start + index * 0.08, { from: 2 * from, duration: 0.5, level: 0.3 * level });
  });

  /** A phone that vibrates `count` times. */
  const buzz = (start, count) => {
    for (let index = 0; index < count; index += 1) {
      tone(start + index * 0.24, {
        wave: 'square',
        from: 155,
        lowPass: 500,
        duration: 0.17,
        level: 0.22,
        attack: 0.01,
      });
    }
  };

  const scream = (start, duration, level) => [430, 570, 905].forEach((frequency, index) => tone(start, {
    wave: 'sawtooth',
    from: 0.8 * frequency,
    to: 1.35 * frequency,
    lowPass: 2600,
    vibrato: { depth: 26, rate: 13 },
    duration,
    level: level / (index + 1),
    attack: 0.03,
  }));

  return { tone, noise, thud, chime, buzz, scream };
};

const getPart = id => upgradePartTimings.find(part => part.id === id);
const getStart = id => getPart(id).from / FPS;

const addPress = ({ tone, noise, thud }) => {
  const { click } = upgradeTimes.press;
  // Two heartbeats under a tone that rises until the click.
  [[0, 0.8], [0.18, 0.5], [0.55, 0.8], [0.73, 0.5]].forEach(([start, level]) =>
    tone(start, { from: 70, to: 42, duration: 0.17, level }));
  tone(0, { from: 880, to: 1320, vibrato: { depth: 20, rate: 6 }, duration: click, level: 0.07, attack: 0.9 });
  noise(click, { from: 2600, duration: 0.05, level: 0.9 });
  thud(click + 0.12, 0.95);
  tone(click + 0.12, { wave: 'sawtooth', from: 420, to: 24, lowPass: 1200, duration: 0.7, level: 0.32 });
};

const addNews = ({ tone, noise, chime, buzz }) => {
  const { rewind, newsArrives, bossLeansIn, bossSpeaks } = upgradeTimes.news;
  noise(rewind, { from: 700, to: 5200, duration: 0.55, level: 0.5, attack: 0.02 });
  tone(rewind, {
    wave: 'square',
    from: 300,
    to: 2400,
    lowPass: 3000,
    vibrato: { depth: 180, rate: 26 },
    duration: 0.5,
    level: 0.07,
  });
  buzz(newsArrives + 0.15, 2);
  chime(newsArrives + 0.35, [880, 1175], 0.16);
  noise(bossLeansIn + 0.05, { from: 500, to: 1800, duration: 0.3, level: 0.3 });
  tone(bossSpeaks, { wave: 'triangle', from: 190, to: 250, duration: 0.13, level: 0.4 });
  tone(bossSpeaks + 0.2, { wave: 'triangle', from: 230, to: 170, duration: 0.14, level: 0.4 });
  tone(bossSpeaks + 0.5, { wave: 'triangle', from: 200, to: 330, duration: 0.26, level: 0.4 });
};

const addFirstError = ({ tone, noise, thud, chime }) => {
  const { firstError, doorOpens, repair, newErrors } = upgradeTimes['first-error'];
  const { from, to } = getPart('first-error');
  tone(from / FPS, {
    wave: 'sawtooth',
    from: 55,
    to: 52,
    lowPass: 190,
    vibrato: { depth: 1.5, rate: 0.7 },
    duration: (to - from) / FPS,
    level: 0.3,
    attack: 0.4,
  });
  thud(firstError, 0.7);
  // The door creaks, with nine ticks of its hinge.
  tone(doorOpens, {
    wave: 'sawtooth',
    from: 210,
    to: 520,
    lowPass: 1500,
    vibrato: { depth: 46, rate: 17 },
    duration: 1,
    level: 0.11,
    attack: 0.1,
  });
  for (let index = 0; index < 9; index += 1) {
    noise(doorOpens + 0.15 + index * 0.09, { from: 3200, duration: 0.025, level: 0.45 });
  }
  chime(repair, [1047, 1319], 0.12);
  // The first two errors are the joke, so they hit harder than the ones after them.
  newErrors.forEach((start, index) => thud(start, index < 2 ? 0.85 : 0.55));
  tone(newErrors[0], {
    wave: 'sawtooth',
    from: 1480,
    to: 1400,
    lowPass: 3000,
    vibrato: { depth: 30, rate: 9 },
    duration: 0.6,
    level: 0.08,
  });
};

const addChat = ({ tone, thud, scream: addScream }) => {
  const { lines, scream, black } = upgradeTimes.chat;
  const start = getStart('chat');
  // The drones rise until the scream takes over.
  tone(start, {
    wave: 'sawtooth',
    from: 58,
    to: 116,
    lowPass: 320,
    duration: scream - start,
    level: 0.36,
    attack: 0.6,
  });
  const risingSeconds = scream - (start + 1.5);
  [1, 1.06, 1.5].forEach(ratio => tone(start + 1.5, {
    wave: 'sawtooth',
    from: 220 * ratio,
    to: 880 * ratio,
    lowPass: 2400,
    vibrato: { depth: 12, rate: 11 },
    duration: risingSeconds,
    level: 0.05,
    attack: risingSeconds - 0.9,
  }));
  lines.forEach(({ at, speaker }) => tone(at, speaker === 'engineer'
    ? { wave: 'triangle', from: 330, to: 240, duration: 0.12, level: 0.4 }
    : { wave: 'triangle', from: 620, to: 980, duration: 0.12, level: 0.34 }));
  // Heartbeats that come faster and faster, until half a second before the scream.
  for (let time = start + 0.5; time < scream;) {
    thud(time, 0.34);
    time += 0.62 - 0.5 * Math.min(1, (time - start) / (scream - start - 0.5));
  }
  // All of the scream is over just before the black, which stays silent.
  addScream(scream, black - scream - 0.02, 0.26);
  tone(scream, {
    wave: 'sawtooth',
    from: 3100,
    to: 2700,
    lowPass: 5000,
    vibrato: { depth: 140, rate: 9 },
    duration: black - scream - 0.04,
    level: 0.06,
  });
  thud(scream, 1);
};

/** Birds from half a second into the morning until the fish is in the room, and the engineer's yawn. */
const addDawn = ({ tone }) => {
  const start = getStart('dawn');
  [0.5, 0.62, 0.74, 1.3, 1.4, 2.5, 2.62, 2.74, 3.6, 3.7].forEach((offset, index) => tone(start + offset, {
    from: 2500 + (index % 3) * 420,
    to: 3500 - (index % 2) * 500,
    duration: 0.09,
    level: 0.07,
  }));
  tone(start + 0.7, {
    wave: 'sawtooth',
    from: 95,
    to: 70,
    lowPass: 260,
    duration: 0.65,
    level: 0.12,
    attack: 0.3,
  });
};

const addFish = ({ tone, noise, chime }) => {
  const { fishComesIn, bites, spit, engineerAsks } = upgradeTimes.fish;
  // Bubbles of different heights while the fish swims to the error.
  [[300, 700], [426, 929], [351, 793], [478, 1023], [392, 868], [324, 744], [505, 1072]].forEach(([from, to], index) =>
    tone(fishComesIn + 0.1 + index * 0.2, { from, to, duration: 0.11, level: 0.13 }));
  bites.forEach((start) => {
    noise(start, { from: 1500, duration: 0.07, level: 0.75 });
    tone(start + 0.02, { wave: 'triangle', from: 190, to: 90, duration: 0.09, level: 0.45 });
  });
  tone(spit, { from: 240, to: 900, duration: 0.12, level: 0.3 });
  chime(spit + 0.09, [784, 988, 1319], 0.17);
  tone(engineerAsks, { wave: 'triangle', from: 210, to: 300, duration: 0.3, level: 0.3 });
};

const addEnd = ({ tone, thud, chime, buzz, scream }) => {
  const { logo, notification, lastScream } = upgradeTimes.end;
  [262, 392, 523, 659].forEach((from, index) =>
    tone(logo + index * 0.05, { wave: 'triangle', from, duration: 2.4, level: 0.13, attack: 0.03 }));
  chime(logo + 0.7, [1047, 1568], 0.07);
  buzz(notification + 0.05, 3);
  scream(lastScream, 0.76, 0.27);
  thud(lastScream, 0.9);
};

/**
 * The finished track, exactly as long as the film. Left and right are the same signal. The soft clip
 * at the end rounds off the peaks, which would otherwise keep the loudness step of `npm run render`
 * from its target; it leaves silence silent.
 */
export const createUpgradeSound = (sampleRate) => {
  const mix = new Float64Array(Math.round((UPGRADE_SHORT_FRAMES / FPS) * sampleRate));
  const effects = createEffects(mix, sampleRate);
  [addPress, addNews, addFirstError, addChat, addDawn, addFish, addEnd].forEach(addPart => addPart(effects));
  const samples = mix.map(sample => Math.tanh(0.75 * DRIVE * sample));
  return [samples, samples];
};
