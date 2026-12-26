import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES } from '../storyboard';
import { getRms, readWav, toDecibels } from '../wav';
import { getMenuShortCompositions } from './compositions';
import { MENU_LOGO_CUE_FRAME, MENU_SHORT_FRAMES, menuPartTimings } from './timing';

describe('menu case Short compositions', () => {
  it('are MenuShort and MenuZhTWShort, 1080×1920 and 30 seconds long', () => {
    expect(FPS).toBe(30);
    expect(getMenuShortCompositions()).toEqual([
      { id: 'MenuShort', language: 'en', durationInFrames: 900, width: 1080, height: 1920 },
      { id: 'MenuZhTWShort', language: 'zh-TW', durationInFrames: 900, width: 1080, height: 1920 },
    ]);
    expect(getMenuShortCompositions()).toHaveLength(LANGUAGES.length);
  });

  it('show eight parts in order, which add up to the film', () => {
    expect(menuPartTimings.map(({ id }) => id))
      .toEqual(['hook', 'chat', 'theme', 'dishes', 'review', 'guest', 'case', 'end']);
    expect(menuPartTimings[0].from).toBe(0);
    menuPartTimings.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(menuPartTimings[index].to);
    });
    expect(menuPartTimings[7].to).toBe(MENU_SHORT_FRAMES);
  });
});

describe('menu case Short music bed', () => {
  const bed = readWav('public/music/bed-menu-short.wav');
  const samplesPerFrame = (bed.sampleRate / FPS) * bed.channels;
  const fadeStart = MENU_SHORT_FRAMES - 2 * FPS;

  const getBedRms = (startFrame: number, endFrame: number): number =>
    getRms(bed.samples.subarray(startFrame * samplesPerFrame, endFrame * samplesPerFrame));

  it('is stereo and exactly as long as the film; run `npm run music` after changing its length', () => {
    expect(bed.channels).toBe(2);
    expect(bed.samples.length).toBe(MENU_SHORT_FRAMES * samplesPerFrame);
  });

  it('has no silent stretch before the fade-out', () => {
    // Windows of 0.1 s.
    for (let frame = 0; frame < fadeStart; frame += 3) {
      expect(toDecibels(getBedRms(frame, frame + 3)), `frame ${frame}`).toBeGreaterThan(-40);
    }
  });

  it('falls to zero over the last 2 seconds', () => {
    const levels = [-1, 0, 1, 2, 3].map((part) => {
      const start = fadeStart + (part * FPS) / 2;
      return getBedRms(start, start + FPS / 2);
    });
    levels.slice(1).forEach((level, index) => {
      expect(level).toBeLessThan(levels[index]);
    });
    expect(toDecibels(levels[4] / levels[0])).toBeLessThan(-20);
    expect([...bed.samples.slice(-bed.channels)].every(sample => sample === 0)).toBe(true);
  });
});

describe('menu case Short logo sound', () => {
  it('ends inside the film', () => {
    const { channels, sampleRate, samples } = readWav('public/music/logo-outro.wav');
    expect(MENU_LOGO_CUE_FRAME + (samples.length / channels / sampleRate) * FPS).toBeLessThanOrEqual(MENU_SHORT_FRAMES);
  });
});
