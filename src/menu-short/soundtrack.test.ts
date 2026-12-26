import { describe, expect, it } from 'vitest';
import { BED_DUCKED_VOLUME, BED_OPEN_VOLUME, NARRATION_VOLUME } from '../mix';
import { FPS, LANGUAGES } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import { getMenuBedVolume } from './mix';
import { getMenuLogoCueFrame, getMenuPartTimings, getMenuSentenceTiming, getMenuShortFrames } from './timing';

describe.each(LANGUAGES)('%s menu case Short', (language) => {
  const bed = readWav(`public/music/bed-menu-short-${language}.wav`);
  const total = getMenuShortFrames(language);
  const samplesPerFrame = (bed.sampleRate / FPS) * bed.channels;
  /** Every sentence in frames of the whole film. */
  const sentences = getMenuPartTimings(language).map(({ id: part, from }) => {
    const { id, start, end } = getMenuSentenceTiming(part, language);
    return { id, start: from + start, end: from + end };
  });

  const getBedSamples = (startFrame: number, endFrame: number): Float64Array =>
    bed.samples.subarray(startFrame * samplesPerFrame, endFrame * samplesPerFrame);

  describe('music bed', () => {
    const fadeStart = total - 2 * FPS;

    it('is stereo and exactly as long as the film', () => {
      expect(bed.channels).toBe(2);
      expect(
        bed.samples.length,
        `bed-menu-short-${language}.wav is not as long as its film. Run \`npm run music\`.`,
      ).toBe(total * samplesPerFrame);
    });

    it('has no silent stretch before the fade-out', () => {
      // Windows of 0.1 s.
      for (let frame = 0; frame < fadeStart; frame += 3) {
        expect(toDecibels(getRms(getBedSamples(frame, frame + 3))), `frame ${frame}`).toBeGreaterThan(-40);
      }
    });

    it('falls to zero over the last 2 seconds', () => {
      const levels = [-1, 0, 1, 2, 3].map((part) => {
        const start = fadeStart + (part * FPS) / 2;
        return getRms(getBedSamples(start, start + FPS / 2));
      });
      levels.slice(1).forEach((level, index) => {
        expect(level).toBeLessThan(levels[index]);
      });
      expect(toDecibels(levels[4] / levels[0])).toBeLessThan(-20);
      expect([...bed.samples.slice(-bed.channels)].every(sample => sample === 0)).toBe(true);
    });
  });

  describe('ducking', () => {
    it.each(sentences)('keeps the bed at least 12 dB below $id', ({ id, start, end }) => {
      const voice = getRms(readWav(`public/voice/${language}/${id}.wav`).samples) * NARRATION_VOLUME;
      const played = getBedSamples(start, end)
        .map((sample, index) => sample * getMenuBedVolume(start + Math.floor(index / samplesPerFrame), language));
      expect(toDecibels(voice / getRms(played))).toBeGreaterThanOrEqual(12);
    });

    it.each(sentences)('is complete on every frame of $id', ({ start, end }) => {
      for (let frame = start; frame < end; frame += 1) {
        expect(getMenuBedVolume(frame, language), `frame ${frame}`).toBe(BED_DUCKED_VOLUME);
      }
    });

    it('is open on the first and the last frame, and once in every pause', () => {
      expect(getMenuBedVolume(0, language)).toBeCloseTo(BED_OPEN_VOLUME);
      expect(getMenuBedVolume(total - 1, language)).toBeCloseTo(BED_OPEN_VOLUME);
      sentences.slice(1).forEach(({ id, start }, index) => {
        const middle = Math.floor((sentences[index].end + start) / 2);
        expect(getMenuBedVolume(middle, language), `before ${id}`).toBeCloseTo(BED_OPEN_VOLUME);
      });
    });

    it('never jumps by more than 1 dB from one frame to the next', () => {
      for (let frame = 1; frame < total; frame += 1) {
        const step = toDecibels(getMenuBedVolume(frame, language) / getMenuBedVolume(frame - 1, language));
        expect(Math.abs(step), `frame ${frame}`).toBeLessThanOrEqual(1);
      }
    });
  });

  it('has a logo sound that ends inside the film', () => {
    const { channels, sampleRate, samples } = readWav('public/music/logo-outro.wav');
    expect(getMenuLogoCueFrame(language) + (samples.length / channels / sampleRate) * FPS).toBeLessThanOrEqual(total);
  });
});
