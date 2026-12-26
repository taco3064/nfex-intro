import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { HOOK_PHONE } from './hook-timing';
import { getMenuSentenceTiming } from './timing';

describe.each(LANGUAGES)('part "hook" of the %s menu case Short', (language) => {
  const arrival = HOOK_PHONE.start + HOOK_PHONE.duration;

  it('starts to move the ordering page in within 0.5 seconds after its sentence starts', () => {
    const { start } = getMenuSentenceTiming('hook', language);
    const message = `The ordering page of the part "hook" must start to move between frames ${start} and `
      + `${start + FPS / 2} in ${language}. Change HOOK_PHONE in src/menu-short/hook-timing.ts.`;
    expect(HOOK_PHONE.start, message).toBeGreaterThanOrEqual(start);
    expect(HOOK_PHONE.start, message).toBeLessThanOrEqual(start + FPS / 2);
  });

  it('has the ordering page in place within the first 2 seconds of the film', () => {
    // Part 1 opens the film, so its frames are also the film's frames.
    expect(arrival).toBeLessThanOrEqual(2 * FPS);
  });

  // The menu picture's drift and the scroll in the recording are not counted, so this does not
  // depend on what the recording shows.
  it('never goes more than 3 seconds without a visible change', () => {
    expect(HOOK_PHONE.start).toBeLessThanOrEqual(3 * FPS);
    expect(menuShort.frames[language].hook - arrival).toBeLessThanOrEqual(3 * FPS);
  });
});
