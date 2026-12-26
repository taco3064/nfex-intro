import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { getMenuEndTiming } from './endTiming';
import { getMenuLogoCueFrame, getMenuPartTimings, getMenuSentenceTiming } from './timing';

describe.each(LANGUAGES)('%s part 8 of the menu case Short', (language) => {
  const { logo, built, address } = getMenuEndTiming(language);

  it('brings the logo in within 0.5 seconds after the sentence starts, never before it', () => {
    const { start } = getMenuSentenceTiming('end', language);
    expect(logo.start).toBeGreaterThanOrEqual(start);
    expect(logo.start).toBeLessThanOrEqual(start + 0.5 * FPS);
  });

  it('brings the logo in on the frame where its sound plays', () => {
    const part = getMenuPartTimings(language).find(({ id }) => id === 'end');
    expect(getMenuLogoCueFrame(language)).toBe(part!.from + logo.start);
  });

  it('brings in the line after the logo, and the address after the line', () => {
    expect(built.start).toBeGreaterThan(logo.start);
    expect(address.start).toBeGreaterThan(built.start);
  });

  it('leaves the complete address for at least 2 seconds', () => {
    const complete = address.start + address.duration;
    expect(menuShort.frames[language].end - complete).toBeGreaterThanOrEqual(2 * FPS);
  });
});
