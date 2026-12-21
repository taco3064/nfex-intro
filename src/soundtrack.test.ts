import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { BED_DUCKED_VOLUME, BED_OPEN_VOLUME, getBedVolume, NARRATION_VOLUME } from './mix';
import { FPS, getScene, inLanguage, LANGUAGES, storyboard } from './storyboard';
import { getLogoCueFrame, getSceneFrames, getSceneStartFrame, getSentenceTimings, getTotalFrames } from './timing';

type Wav = {
  readonly channels: number;
  readonly sampleRate: number;
  /** All channels interleaved, 1 being full scale. */
  readonly samples: Float64Array;
};

/** Reads the two formats in public/: 32-bit float voice clips and 16-bit music, both with a 44-byte header. */
const readWav = (path: string): Wav => {
  const wav = readFileSync(path);
  expect(wav.toString('latin1', 36, 40)).toBe('data');
  expect(wav.length).toBe(44 + wav.readUInt32LE(40));
  const isFloat = wav.readUInt16LE(20) === 3;
  const bytes = wav.readUInt16LE(34) / 8;
  expect(bytes).toBe(isFloat ? 4 : 2);
  const samples = new Float64Array((wav.length - 44) / bytes);
  for (let index = 0; index < samples.length; index += 1) {
    const offset = 44 + index * bytes;
    samples[index] = isFloat ? wav.readFloatLE(offset) : wav.readInt16LE(offset) / 32768;
  }
  return { channels: wav.readUInt16LE(22), sampleRate: wav.readUInt32LE(24), samples };
};

const getRms = (samples: Float64Array): number =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length);

const toDecibels = (level: number): number => 20 * Math.log10(level);

describe.each(LANGUAGES)('%s film', (language) => {
  const bed = readWav(`public/music/bed-${language}.wav`);
  const totalFrames = getTotalFrames(language);
  const samplesPerFrame = (bed.sampleRate / FPS) * bed.channels;

  /** The bed's samples from one film frame up to another, before any playback volume. */
  const getBedSamples = (startFrame: number, endFrame: number): Float64Array =>
    bed.samples.subarray(startFrame * samplesPerFrame, endFrame * samplesPerFrame);

  const sentences = storyboard.flatMap((scene) => {
    const sceneStart = getSceneStartFrame(scene.id, language);
    return getSentenceTimings(inLanguage(scene, language)).map(({ id, start, end }) => ({
      id,
      start: sceneStart + start,
      end: sceneStart + end,
    }));
  });

  describe('music bed', () => {
    const fadeStart = totalFrames - 2 * FPS;

    it('is stereo and exactly as long as the film', () => {
      expect(bed.channels).toBe(2);
      expect(bed.samples.length).toBe(totalFrames * samplesPerFrame);
    });

    it('has no silent stretch before the fade-out', () => {
      // Windows of 0.1 s.
      for (let frame = 0; frame < fadeStart; frame += 3) {
        expect(toDecibels(getRms(getBedSamples(frame, frame + 3))), `frame ${frame}`).toBeGreaterThan(-40);
      }
    });

    it('falls to zero over the last 2 seconds', () => {
      const levels = [0, 1, 2, 3].map((part) => {
        const start = fadeStart + (part * FPS) / 2;
        return getRms(getBedSamples(start, start + FPS / 2));
      });
      const before = getRms(getBedSamples(fadeStart - FPS / 2, fadeStart));
      [before, ...levels].slice(1).forEach((level, index) => {
        expect(level).toBeLessThan([before, ...levels][index]);
      });
      expect(toDecibels(levels[3] / before)).toBeLessThan(-20);
      expect([...bed.samples.slice(-bed.channels)].every(sample => sample === 0)).toBe(true);
    });
  });

  describe('ducking', () => {
    it.each(sentences)('keeps the bed at least 12 dB below $id', ({ id, start, end }) => {
      const voice = getRms(readWav(`public/voice/${language}/${id}.wav`).samples) * NARRATION_VOLUME;
      const played = getBedSamples(start, end)
        .map((sample, index) => sample * getBedVolume(start + Math.floor(index / samplesPerFrame), language));
      expect(toDecibels(voice / getRms(played))).toBeGreaterThanOrEqual(12);
    });

    it('is complete on every frame of every sentence', () => {
      for (const { start, end } of sentences) {
        for (let frame = start; frame < end; frame += 1) {
          expect(getBedVolume(frame, language), `frame ${frame}`).toBe(BED_DUCKED_VOLUME);
        }
      }
    });

    it('stays through the pauses inside a scene and opens between scenes and at the end', () => {
      sentences.slice(1).forEach(({ id, start }, index) => {
        const previous = sentences[index];
        const pause = Array.from({ length: start - previous.end }, (_, offset) => getBedVolume(previous.end + offset, language));
        const isSameScene = id.split('-')[0] === previous.id.split('-')[0];
        expect(Math.max(...pause), id).toBeCloseTo(isSameScene ? BED_DUCKED_VOLUME : BED_OPEN_VOLUME);
      });
      expect(getBedVolume(totalFrames - 1, language)).toBeCloseTo(BED_OPEN_VOLUME);
    });

    it('never jumps by more than 1 dB from one frame to the next', () => {
      for (let frame = 1; frame < totalFrames; frame += 1) {
        const step = toDecibels(getBedVolume(frame, language) / getBedVolume(frame - 1, language));
        expect(Math.abs(step), `frame ${frame}`).toBeLessThanOrEqual(1);
      }
    });
  });
});

describe('logo sounds', () => {
  it.each([
    ['Scene1', 'logo-intro'],
    ['Scene7', 'logo-outro'],
  ] as const)('%s has %s, which is audible and ends inside the scene in every language', (sceneId, name) => {
    const { channels, sampleRate, samples } = readWav(`public/music/${name}.wav`);
    expect(channels).toBe(2);
    expect(toDecibels(getRms(samples))).toBeGreaterThan(-40);
    const seconds = samples.length / channels / sampleRate;
    for (const language of LANGUAGES) {
      const scene = inLanguage(getScene(sceneId), language);
      expect(getLogoCueFrame(scene) + seconds * FPS, language).toBeLessThanOrEqual(getSceneFrames(scene));
    }
  });
});
