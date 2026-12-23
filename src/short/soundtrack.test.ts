import { describe, expect, it } from 'vitest';
import { BED_DUCKED_VOLUME, BED_OPEN_VOLUME, NARRATION_VOLUME } from '../mix';
import { FPS, LANGUAGES } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import { getShortBedVolume } from './mix';
import { getShortFrames, getShortLogoCueFrame, getShortSentenceTimings } from './timing';

describe.each(LANGUAGES)('%s short', (language) => {
  const bed = readWav(`public/music/bed-short-${language}.wav`);
  const total = getShortFrames(language);
  const samplesPerFrame = (bed.sampleRate / FPS) * bed.channels;
  const sentences = getShortSentenceTimings(language);

  const getBedSamples = (startFrame: number, endFrame: number): Float64Array =>
    bed.samples.subarray(startFrame * samplesPerFrame, endFrame * samplesPerFrame);

  describe('music bed', () => {
    const fadeStart = total - 2 * FPS;

    it('is stereo and exactly as long as the short; run `npm run music` after changing its length', () => {
      expect(bed.channels).toBe(2);
      expect(bed.samples.length).toBe(total * samplesPerFrame);
    });

    it('has no silent stretch before the fade-out', () => {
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
        .map((sample, index) => sample * getShortBedVolume(start + Math.floor(index / samplesPerFrame), language));
      expect(toDecibels(voice / getRms(played))).toBeGreaterThanOrEqual(12);
    });

    it('is complete on every frame of every sentence and through the story\'s pauses', () => {
      const story = sentences.slice(0, -1);
      for (let frame = story[0].start; frame < story[story.length - 1].end; frame += 1) {
        expect(getShortBedVolume(frame, language), `frame ${frame}`).toBe(BED_DUCKED_VOLUME);
      }
      const { start, end } = sentences[sentences.length - 1];
      for (let frame = start; frame < end; frame += 1) {
        expect(getShortBedVolume(frame, language), `frame ${frame}`).toBe(BED_DUCKED_VOLUME);
      }
    });

    it('is open on the first and the last frame', () => {
      expect(getShortBedVolume(0, language)).toBeCloseTo(BED_OPEN_VOLUME);
      expect(getShortBedVolume(total - 1, language)).toBeCloseTo(BED_OPEN_VOLUME);
    });

    it('never jumps by more than 1 dB from one frame to the next', () => {
      for (let frame = 1; frame < total; frame += 1) {
        const step = toDecibels(getShortBedVolume(frame, language) / getShortBedVolume(frame - 1, language));
        expect(Math.abs(step), `frame ${frame}`).toBeLessThanOrEqual(1);
      }
    });
  });

  it('has a logo sound that ends inside the short', () => {
    const { channels, sampleRate, samples } = readWav('public/music/logo-outro.wav');
    expect(getShortLogoCueFrame(language) + (samples.length / channels / sampleRate) * FPS).toBeLessThanOrEqual(total);
  });
});
