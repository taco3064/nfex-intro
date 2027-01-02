import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import {
  APPRENTICE_EFFECTS_VOLUME,
  APPRENTICE_MUSIC_VOLUME,
  APPRENTICE_RAMP_FRAMES,
  APPRENTICE_VOICE_VOLUME,
  getApprenticeEffectsVolume,
  getApprenticeLineRange,
  getApprenticeMusicVolume,
} from './mix';
import { APPRENTICE_FILM_FRAMES, apprenticeLineTimings } from './timing';

const folder = 'public/apprentice';

/** Reads a file and keeps only its format and length: the shared files hold more than 10 million samples each. */
const measure = (path: string) => {
  const { channels, sampleRate, samples } = readWav(path);
  return { channels, sampleRate, length: samples.length };
};

const effects = measure(`${folder}/effects.wav`);
const music = readWav(`${folder}/music.wav`);
/** The first test makes sure of the format. */
const samplesPerFrame = (music.sampleRate / FPS) * music.channels;

describe('the music and the effects of the sorcerer\'s apprentice film', () => {
  it.each([
    ['music', { channels: music.channels, sampleRate: music.sampleRate, length: music.samples.length }],
    ['effects', effects],
  ])('%s: stereo, 48 kHz and exactly as long as the film', (_, wav) => {
    expect(wav).toEqual({ channels: 2, sampleRate: 48000, length: (APPRENTICE_FILM_FRAMES / FPS) * 48000 * 2 });
  });
});

describe.each(LANGUAGES)('%s sorcerer\'s apprentice film', (language) => {
  const lines = apprenticeLineTimings.map(line => ({ ...line, range: getApprenticeLineRange(line, language) }));

  it('has one recording for every line, and no others', () => {
    expect(readdirSync(`${folder}/${language}`).sort()).toEqual(lines.map(({ id }) => `${id}.wav`).sort());
  });

  it.each(lines)('$id is mono, 48 kHz and as long as the timing file says', ({ id, seconds }) => {
    const { channels, sampleRate, length } = measure(`${folder}/${language}/${id}.wav`);
    expect(channels).toBe(1);
    expect(sampleRate).toBe(48000);
    // Not compared as two rounded values: en/8w.wav lies exactly on a half millisecond, which the
    // timing file rounds down and Math.round would round up.
    expect(Math.abs(length / sampleRate - seconds[language])).toBeLessThan(0.001);
  });

  it.each(lines)('$id starts within half a frame of its time and is heard whole', ({ start, seconds, range }) => {
    expect(Math.abs(range.start - start * FPS)).toBeLessThanOrEqual(0.5);
    expect(range.end - range.start).toBeGreaterThanOrEqual(seconds[language] * FPS);
  });

  it('never has two lines at the same time', () => {
    lines.slice(1).forEach(({ id, range }, index) => {
      expect(lines[index].range.end, `${lines[index].id} before ${id}`).toBeLessThanOrEqual(range.start);
    });
    expect(lines[lines.length - 1].range.end).toBeLessThanOrEqual(APPRENTICE_FILM_FRAMES);
  });

  it.each(lines.filter(({ speaker }) => speaker === 'narrator'))(
    'keeps the music at least 12 dB below $id',
    ({ id, range: { start, end } }) => {
      const voice = getRms(readWav(`${folder}/${language}/${id}.wav`).samples) * APPRENTICE_VOICE_VOLUME;
      const volumes = Array.from({ length: end - start }, (_, index) => getApprenticeMusicVolume(start + index, language));
      const played = music.samples.subarray(start * samplesPerFrame, end * samplesPerFrame)
        .map((sample, index) => sample * volumes[Math.floor(index / samplesPerFrame)]);
      expect(toDecibels(voice / getRms(played))).toBeGreaterThanOrEqual(12);
    },
  );

  it.each([
    { sound: 'music', open: APPRENTICE_MUSIC_VOLUME, getVolume: getApprenticeMusicVolume },
    { sound: 'effects', open: APPRENTICE_EFFECTS_VOLUME, getVolume: getApprenticeEffectsVolume },
  ] as const)('holds the $sound at the level of every line on its frames, except where it already steps back for a quieter next line', ({ sound, open, getVolume }) => {
    lines.forEach((line, index) => {
      const next = lines[index + 1];
      const level = open * line[sound];
      for (let frame = line.range.start; frame < line.range.end; frame += 1) {
        const volume = getVolume(frame, language);
        const name = `${line.id} at ${frame}`;
        if (next && next[sound] < line[sound] && next.range.start - frame < APPRENTICE_RAMP_FRAMES) {
          expect(volume, name).toBeLessThanOrEqual(level);
          expect(volume, name).toBeGreaterThanOrEqual(open * next[sound]);
        }
        else {
          expect(volume, name).toBeCloseTo(level);
        }
      }
    });
  });

  it('opens the music and the effects fully on the first and the last frame, and in every pause that is long enough', () => {
    const pauses = lines.slice(1)
      .map(({ range }, index) => ({ from: lines[index].range.end, to: range.start }))
      // Long enough for a full rise and a full fall.
      .filter(({ from, to }) => to - from >= 2 * Math.ceil(APPRENTICE_RAMP_FRAMES));
    expect(pauses.length).toBeGreaterThan(0);
    const middles = pauses.map(({ from, to }) => Math.floor((from + to) / 2));
    for (const frame of [0, ...middles, APPRENTICE_FILM_FRAMES - 1]) {
      expect(getApprenticeMusicVolume(frame, language), `music at ${frame}`).toBeCloseTo(APPRENTICE_MUSIC_VOLUME);
      expect(getApprenticeEffectsVolume(frame, language), `effects at ${frame}`).toBeCloseTo(APPRENTICE_EFFECTS_VOLUME);
    }
  });
});
