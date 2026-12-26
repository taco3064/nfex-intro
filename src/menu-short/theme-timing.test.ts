import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { getThemeStarts, SWATCH_FRAMES, TAG_FRAMES } from './theme-timing';
import { getMenuSentenceTiming } from './timing';

describe.each(LANGUAGES)('part "theme" of the %s menu case Short', (language) => {
  const { start, end } = getMenuSentenceTiming('theme', language);
  const { swatches, font, corners } = getThemeStarts(language);
  const partFrames = menuShort.frames[language].theme;

  it('shows the first color within 0.5 seconds after its sentence starts', () => {
    const latest = start + FPS / 2;
    const message = `The first color of the part "theme" must start at frame ${start} or later `
      + `and be visible by frame ${latest}, but it starts at ${swatches[0]}.`;
    expect(swatches[0], message).toBeGreaterThanOrEqual(start);
    // An entrance still has size 0 on its first frame, so it is visible one frame later.
    expect(swatches[0] + 1, message).toBeLessThanOrEqual(latest);
  });

  it('picks four colors, then the font, then the corners, within the sentence', () => {
    expect(swatches).toHaveLength(4);
    const starts = [...swatches, font, corners, end];
    starts.slice(1).forEach((next, index) => {
      expect(next).toBeGreaterThan(starts[index]);
    });
  });

  it('never goes more than 3 seconds without a visible change', () => {
    const changes = [0, ...swatches, font, corners, partFrames];
    changes.slice(1).forEach((next, index) => {
      expect(next - changes[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('finishes every animation before the part ends', () => {
    const ends = [...swatches.map(swatch => swatch + SWATCH_FRAMES), font + TAG_FRAMES, corners + TAG_FRAMES];
    expect(Math.max(...ends)).toBeLessThan(partFrames);
  });
});
