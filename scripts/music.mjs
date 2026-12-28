// Synthesizes a music bed for each language's film, short and menu case Short, the two logo sounds,
// and the sound effects of the upgrade horror Short, into public/music/. The files are committed;
// rendering only plays them. Each length comes from the storyboard and the effects follow the times in
// src/upgrade-short/timing.ts, so this must run again when the length of any film or short, or one of
// those times, changes.
import { Buffer } from 'node:buffer';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FPS, LANGUAGES } from '../src/storyboard.ts';
import { getMenuShortFrames } from '../src/menu-short/timing.ts';
import { getShortFrames } from '../src/short/timing.ts';
import { getTotalFrames } from '../src/timing.ts';
import { createUpgradeSound } from './upgrade-sound.mjs';

const SAMPLE_RATE = 48000;
const FADE_OUT_SECONDS = 2;
/** Short enough that the music is there from the start, long enough not to click. */
const FADE_IN_SECONDS = 0.15;

/**
 * How the beds of the introduction and its short sound. Chords change about every `chordSeconds`;
 * the exact length divides the film evenly. `pulseLevel` is how loud the pulse is against the pad.
 */
const INTRO_STYLE = { chordSeconds: 6.25, pulseLevel: 0.32 };
/** The menu case Short is cut faster, so its music moves faster and its pulse carries more. */
const MENU_STYLE = { chordSeconds: 4.2, pulseLevel: 0.6 };
const CROSSFADE_SECONDS = 2.5;
const BEATS_PER_CHORD = 8;

/** MIDI note numbers, lowest first. All four chords stay in D major. */
const CHORDS = [
  [38, 50, 57, 61, 66], // D major 7
  [35, 47, 54, 57, 62], // B minor 7
  [43, 50, 55, 59, 66], // G major 7
  [45, 52, 57, 59, 64], // A with a B in place of its third, so it never sounds tense
];
/** Which chord tone each beat of the pulse plays, one octave above the pad. */
const PULSE_PATTERN = [1, 3, 2, 4, 1, 4, 2, 3];

/** Loudest sample of each file. The playback volumes are in src/mix.ts. */
const BED_PEAK = 0.5;
const LOGO_PEAK = 0.5;
const EFFECTS_PEAK = 0.5;

const LOGO_SECONDS = 1.2;
/** Notes of D major, which fit every chord of the bed. The outro answers the intro and rises home to D. */
const LOGO_INTRO_NOTES = [{ note: 74, at: 0 }, { note: 81, at: 0.12 }];
const LOGO_OUTRO_NOTES = [{ note: 81, at: 0 }, { note: 86, at: 0.12 }];

const folder = fileURLToPath(new URL('../public/music/', import.meta.url));

const toHertz = note => 440 * 2 ** ((note - 69) / 12);

/** Goes smoothly from 0 to 1 while `progress` does, and stays there outside that range. */
const smooth = progress => Math.sin((Math.PI / 2) * Math.min(1, Math.max(0, progress))) ** 2;

const createTrack = sampleCount => [new Float64Array(sampleCount), new Float64Array(sampleCount)];

/** Adds `getSample(film time, channel)` to both channels, for the part of the range inside the track. */
const addTone = (track, startSeconds, endSeconds, getSample) => {
  track.forEach((samples, channel) => {
    const last = Math.min(samples.length, Math.ceil(endSeconds * SAMPLE_RATE));
    for (let index = Math.max(0, Math.round(startSeconds * SAMPLE_RATE)); index < last; index += 1) {
      samples[index] += getSample(index / SAMPLE_RATE, channel);
    }
  });
};

/** One held note. The channels are detuned slightly against each other, which makes the pad wide. */
const addPadNote = (track, note, start, end) => {
  const half = CROSSFADE_SECONDS / 2;
  // Low notes carry more energy, so higher ones are only a little quieter.
  const level = note < 48 ? 0.8 : 0.5;
  const speeds = [0.9993, 1.0007].map(detune => 2 * Math.PI * toHertz(note) * detune);
  addTone(track, start - half, end + half, (time, channel) => {
    const envelope = smooth((time - (start - half)) / CROSSFADE_SECONDS)
      * smooth((end + half - time) / CROSSFADE_SECONDS);
    const phase = speeds[channel] * time;
    return level * envelope * (Math.sin(phase) + 0.22 * Math.sin(2 * phase) + 0.06 * Math.sin(3 * phase));
  });
};

/** One soft pluck of the pulse, a little to the left or right. */
const addPulseNote = (track, note, start, pan, level) => {
  const speed = 2 * Math.PI * toHertz(note);
  addTone(track, start, start + 1.5, (time, channel) => {
    const age = time - start;
    const envelope = smooth(age / 0.015) * Math.exp(-age / 0.3) * smooth((1.5 - age) / 0.2);
    const side = channel === 0 ? 1 - pan : 1 + pan;
    const phase = speed * age;
    return level * side * envelope * (Math.sin(phase) + 0.15 * Math.sin(2 * phase));
  });
};

/** Music exactly `seconds` long, for one film or short. */
const createBed = (seconds, { chordSeconds: approximateChordSeconds, pulseLevel } = INTRO_STYLE) => {
  const track = createTrack(Math.round(seconds * SAMPLE_RATE));
  const chordCount = Math.max(1, Math.round(seconds / approximateChordSeconds));
  const chordSeconds = seconds / chordCount;
  const beatSeconds = chordSeconds / BEATS_PER_CHORD;

  for (let index = 0; index < chordCount; index += 1) {
    // The film ends on the home chord.
    const chord = CHORDS[index === chordCount - 1 ? 0 : index % CHORDS.length];
    const start = index * chordSeconds;
    chord.forEach(note => addPadNote(track, note, start, start + chordSeconds));
    PULSE_PATTERN.forEach((tone, beat) =>
      addPulseNote(track, chord[tone] + 12, start + beat * beatSeconds, beat % 2 === 0 ? -0.25 : 0.25, pulseLevel));
  }

  for (const samples of track) {
    samples.forEach((sample, index) => {
      const fadeIn = smooth(index / (FADE_IN_SECONDS * SAMPLE_RATE));
      const fadeOut = smooth((samples.length - 1 - index) / (FADE_OUT_SECONDS * SAMPLE_RATE));
      samples[index] = sample * fadeIn * fadeOut;
    });
  }
  return track;
};

/** Soft bell tones. The overtones die away faster than the note itself, as in a real bell. */
const createLogoSound = (notes) => {
  const track = createTrack(Math.round(LOGO_SECONDS * SAMPLE_RATE));
  for (const { note, at } of notes) {
    const speed = 2 * Math.PI * toHertz(note);
    addTone(track, at, LOGO_SECONDS, (time) => {
      const age = time - at;
      const phase = speed * age;
      const bell = Math.exp(-age / 0.3) * Math.sin(phase)
        + 0.3 * Math.exp(-age / 0.15) * Math.sin(2 * phase)
        + 0.12 * Math.exp(-age / 0.06) * Math.sin(4.2 * phase);
      return smooth(age / 0.008) * smooth((LOGO_SECONDS - 1 / SAMPLE_RATE - time) / 0.3) * bell;
    });
  }
  return track;
};

/** Encodes a stereo track as a 16-bit WAV file whose loudest sample is `peak`. */
const encodeWav = (track, peak) => {
  const highest = track.reduce(
    (max, samples) => samples.reduce((channelMax, sample) => Math.max(channelMax, Math.abs(sample)), max),
    0,
  );
  if (!Number.isFinite(highest) || highest === 0) {
    throw new Error('The synthesis returned no usable sound.');
  }
  const [left, right] = track;
  const bytesPerFrame = 4;
  const wav = Buffer.alloc(44 + left.length * bytesPerFrame);
  wav.write('RIFF', 0, 'latin1');
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write('WAVEfmt ', 8, 'latin1');
  wav.writeUInt32LE(16, 16); // Length of the format block
  wav.writeUInt16LE(1, 20); // Integer PCM
  wav.writeUInt16LE(2, 22); // Channels
  wav.writeUInt32LE(SAMPLE_RATE, 24);
  wav.writeUInt32LE(SAMPLE_RATE * bytesPerFrame, 28);
  wav.writeUInt16LE(bytesPerFrame, 32);
  wav.writeUInt16LE(16, 34); // Bits per sample
  wav.write('data', 36, 'latin1');
  wav.writeUInt32LE(left.length * bytesPerFrame, 40);
  const scale = (peak / highest) * 32767;
  for (let index = 0; index < left.length; index += 1) {
    wav.writeInt16LE(Math.round(left[index] * scale), 44 + index * bytesPerFrame);
    wav.writeInt16LE(Math.round(right[index] * scale), 46 + index * bytesPerFrame);
  }
  return wav;
};

// Everything is built in memory first, so a failure leaves the existing files alone.
const files = {
  ...Object.fromEntries(LANGUAGES.flatMap(language => [
    [`bed-${language}.wav`, encodeWav(createBed(getTotalFrames(language) / FPS), BED_PEAK)],
    [`bed-short-${language}.wav`, encodeWav(createBed(getShortFrames(language) / FPS), BED_PEAK)],
    [`bed-menu-short-${language}.wav`, encodeWav(createBed(getMenuShortFrames(language) / FPS, MENU_STYLE), BED_PEAK)],
  ])),
  'logo-intro.wav': encodeWav(createLogoSound(LOGO_INTRO_NOTES), LOGO_PEAK),
  'logo-outro.wav': encodeWav(createLogoSound(LOGO_OUTRO_NOTES), LOGO_PEAK),
  'effects-upgrade-short.wav': encodeWav(createUpgradeSound(SAMPLE_RATE), EFFECTS_PEAK),
};

await mkdir(folder, { recursive: true });
for (const [name, wav] of Object.entries(files)) {
  await writeFile(join(folder, name), wav);
  console.log(`public/music/${name} (${((wav.length - 44) / 4 / SAMPLE_RATE).toFixed(2)} s)`);
}
