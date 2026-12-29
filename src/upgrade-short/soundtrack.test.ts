import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import {
  UPGRADE_EFFECTS_NARRATION_FACTOR,
  UPGRADE_EFFECTS_VOLUME,
  UPGRADE_MUSIC_VOLUME,
  UPGRADE_VOICE_VOLUME,
  getUpgradeEffectsVolume,
  getUpgradeLineRange,
  getUpgradeMusicVolume,
} from './mix';
import { UPGRADE_SHORT_FRAMES, upgradeLineTimings, upgradeShotTimings } from './timing';

const folder = 'public/upgrade-short';
const music = readWav(`${folder}/music.wav`);
const effects = readWav(`${folder}/effects.wav`);
/** The same for both files, which the first test makes sure of. */
const samplesPerFrame = (music.sampleRate / FPS) * music.channels;

const getSamples = ({ samples }: typeof music, startFrame: number, endFrame: number): Float64Array =>
  samples.subarray(startFrame * samplesPerFrame, endFrame * samplesPerFrame);

const getShot = (id: string) => {
  const shot = upgradeShotTimings.find(candidate => candidate.id === id);
  if (!shot) {
    throw new Error(`The film has no shot "${id}".`);
  }
  return shot;
};

const getLine = (id: string) => {
  const line = upgradeLineTimings.find(candidate => candidate.id === id);
  if (!line) {
    throw new Error(`The film has no line "${id}".`);
  }
  return line;
};

describe('the music and the effects of the clay paintings Short', () => {
  it.each([['music', music], ['effects', effects]])('%s: stereo, 48 kHz and exactly as long as the film', (_, wav) => {
    expect(wav.channels).toBe(2);
    expect(wav.sampleRate).toBe(48000);
    expect(wav.samples.length).toBe(UPGRADE_SHORT_FRAMES * samplesPerFrame);
  });

  it('leave the marat shot to the effects once the last note has rung out', () => {
    const start = Math.round(15.7 * FPS);
    const { to } = getShot('marat');
    expect(getSamples(music, start, to).every(sample => sample === 0)).toBe(true);
    expect(toDecibels(getRms(getSamples(effects, start, to)))).toBeGreaterThan(-60);
  });

  it('start the Ode to Joy after the fish has begun to speak, within the adam shot', () => {
    const { from } = getLine('fish');
    expect(getSamples(music, getShot('marat').to, from + 1).every(sample => sample === 0)).toBe(true);
    expect(toDecibels(getRms(getSamples(music, from + 1, getShot('adam').to)))).toBeGreaterThan(-40);
  });

  it('do not cut off the end of the score', () => {
    const end = music.samples.slice(-0.05 * music.sampleRate * music.channels);
    expect(toDecibels(getRms(end))).toBeLessThan(-40);
    expect([...end.slice(-music.channels)].every(sample => sample === 0)).toBe(true);
  });
});

describe.each(LANGUAGES)('%s clay paintings Short', (language) => {
  const lines = upgradeLineTimings.map(line => ({ ...line, ...getUpgradeLineRange(line, language) }));
  const readLine = (id: string) => readWav(`${folder}/${language}/${id}.wav`);

  it('has one recording for every line, and no others', () => {
    expect(readdirSync(`${folder}/${language}`).sort()).toEqual(lines.map(({ id }) => `${id}.wav`).sort());
  });

  it.each(lines)('$id is as long as the timing file says', ({ id, seconds }) => {
    const { channels, sampleRate, samples } = readLine(id);
    expect(Math.round((samples.length / channels / sampleRate) * 1000)).toBe(Math.round(seconds[language] * 1000));
  });

  it('never has two lines at the same time', () => {
    lines.slice(1).forEach(({ id, start }, index) => {
      expect(lines[index].end, `${lines[index].id} before ${id}`).toBeLessThanOrEqual(start);
    });
    expect(lines[lines.length - 1].end).toBeLessThanOrEqual(UPGRADE_SHORT_FRAMES);
  });

  it.each(lines.filter(({ speaker }) => speaker === 'narrator' || speaker === 'engineer'))(
    'keeps the music at least 12 dB below $id',
    ({ id, start, end }) => {
      const voice = getRms(readLine(id).samples) * UPGRADE_VOICE_VOLUME;
      const played = getSamples(music, start, end)
        .map((sample, index) => sample * getUpgradeMusicVolume(start + Math.floor(index / samplesPerFrame), language));
      expect(toDecibels(voice / getRms(played))).toBeGreaterThanOrEqual(12);
    },
  );

  it.each(lines)('holds the music and the effects at the level of $id on all its frames', ({ start, end, speaker, music: factor }) => {
    const effectsFactor = speaker === 'narrator' ? UPGRADE_EFFECTS_NARRATION_FACTOR : 1;
    for (let frame = start; frame < end; frame += 1) {
      expect(getUpgradeMusicVolume(frame, language), `music at ${frame}`).toBeCloseTo(UPGRADE_MUSIC_VOLUME * factor);
      expect(getUpgradeEffectsVolume(frame, language), `effects at ${frame}`)
        .toBeCloseTo(UPGRADE_EFFECTS_VOLUME * effectsFactor);
    }
  });

  it('opens the music fully on the first and the last frame, and in every gap that is long enough', () => {
    expect(getUpgradeMusicVolume(0, language)).toBeCloseTo(UPGRADE_MUSIC_VOLUME);
    expect(getUpgradeMusicVolume(UPGRADE_SHORT_FRAMES - 1, language)).toBeCloseTo(UPGRADE_MUSIC_VOLUME);
    // 16 frames hold a full rise and a full fall.
    const gaps = lines.slice(1)
      .map(({ start }, index) => ({ from: lines[index].end, to: start }))
      .filter(({ from, to }) => to - from >= 16);
    expect(gaps.length).toBeGreaterThan(0);
    gaps.forEach(({ from, to }) => {
      const middle = Math.floor((from + to) / 2);
      expect(getUpgradeMusicVolume(middle, language), `frame ${middle}`).toBeCloseTo(UPGRADE_MUSIC_VOLUME);
    });
  });
});
