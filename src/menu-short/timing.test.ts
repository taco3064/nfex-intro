import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, MENU_PARTS, menuShort } from '../storyboard';
import { getMenuShortCompositions } from './compositions';
import {
  getMenuLogoCueFrame,
  getMenuLogoStartFrame,
  getMenuPartTimings,
  getMenuSentenceTiming,
  getMenuShortFrames,
} from './timing';

/** How long EndPart's website address takes to come in, from the frame where the logo starts. */
const ADDRESS_FRAMES = 14;

describe('menu case Short compositions', () => {
  it('are MenuShort and MenuZhTWShort, 1080×1920 and as long as their films', () => {
    expect(FPS).toBe(30);
    expect(getMenuShortCompositions()).toEqual([
      { id: 'MenuShort', language: 'en', durationInFrames: getMenuShortFrames('en'), width: 1080, height: 1920 },
      { id: 'MenuZhTWShort', language: 'zh-TW', durationInFrames: getMenuShortFrames('zh-TW'), width: 1080, height: 1920 },
    ]);
    expect(getMenuShortCompositions()).toHaveLength(LANGUAGES.length);
  });
});

describe.each(LANGUAGES)('%s menu case Short', (language) => {
  const parts = getMenuPartTimings(language);
  const total = getMenuShortFrames(language);

  it('is 30 to 40 seconds long', () => {
    expect(total / FPS).toBeGreaterThanOrEqual(30);
    expect(total / FPS).toBeLessThanOrEqual(40);
  });

  it('shows eight parts in order, which add up to the film', () => {
    expect(parts.map(({ id }) => id))
      .toEqual(['hook', 'chat', 'theme', 'dishes', 'review', 'guest', 'case', 'end']);
    expect(parts[0].from).toBe(0);
    parts.slice(1).forEach(({ id, from }, index) => {
      expect(from, id).toBe(parts[index].to);
    });
    expect(parts[7].to).toBe(total);
  });

  it('has whole frames for every part', () => {
    for (const part of MENU_PARTS) {
      expect(Number.isInteger(menuShort.frames[language][part]), part).toBe(true);
    }
  });

  it.each(parts)('gives $id its sentence plus 1 second', ({ id, from, to }) => {
    const seconds = __VOICE_MANIFEST__[language][`menu-${id}`];
    expect(
      to - from,
      `The part "${id}" is too short for its ${language} sentence. Raise its length in menuShort.frames in `
      + 'src/storyboard.ts, then run `npm run music`.',
    ).toBeGreaterThanOrEqual(seconds * FPS + FPS);
  });

  it('starts every sentence 0.5 seconds into its part and ends it inside the part', () => {
    for (const { id, from, to } of parts) {
      const sentence = getMenuSentenceTiming(id, language);
      expect(sentence.id).toBe(`menu-${id}`);
      expect(sentence.start, id).toBe(FPS / 2);
      expect(sentence.end - sentence.start, id).toBeGreaterThanOrEqual(__VOICE_MANIFEST__[language][sentence.id] * FPS - 1e-6);
      expect(sentence.end, id).toBeLessThanOrEqual(to - from);
    }
  });

  it('pauses at least 0.3 seconds between sentences', () => {
    const sentences = parts.map(({ id, from }) => {
      const { start, end } = getMenuSentenceTiming(id, language);
      return { id, start: from + start, end: from + end };
    });
    sentences.slice(1).forEach(({ id, start }, index) => {
      expect(start - sentences[index].end, id).toBeGreaterThanOrEqual(0.3 * FPS);
    });
  });

  it('brings the logo in with the last sentence and leaves the complete address for 2 seconds', () => {
    const { start } = getMenuSentenceTiming('end', language);
    const logoStart = getMenuLogoStartFrame(language);
    expect(logoStart).toBeGreaterThanOrEqual(start);
    expect(logoStart).toBeLessThanOrEqual(start + FPS / 2);
    expect(getMenuLogoCueFrame(language)).toBe(parts[7].from + logoStart);
    expect(total - (getMenuLogoCueFrame(language) + ADDRESS_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
  });

  it('is an error without a clip, never an estimate', () => {
    expect(() => getMenuSentenceTiming('case', language, {}))
      .toThrow(`"menu-case", which has no ${language} voice clip`);
  });
});
