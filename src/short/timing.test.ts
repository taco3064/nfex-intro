import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { FPS, LANGUAGES, short, storyboard } from '../storyboard';
import { toFrames, SENTENCE_GAP_SECONDS } from '../timing';
import { getShortCompositions } from './compositions';
import {
  getShortFrames,
  getShortLogoCueFrame,
  getShortNarration,
  getShortParts,
  getShortSentenceTimings,
  RESULT_FRAMES,
} from './timing';

describe('the short\'s copy', () => {
  it('has a tagline translated from the current English text', () => {
    const fingerprint = getFingerprint(short.tagline.text);
    expect(
      short.tagline.zhTW.sourceFingerprint,
      'The English tagline of the short has changed since it was translated. Update its zhTW.text in '
      + `src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
  });

  it('speaks each sentence once, all of them sentences of the storyboard', () => {
    const ids = storyboard.flatMap(scene => scene.narration.map(({ id }) => id));
    expect(new Set(short.narration).size).toBe(short.narration.length);
    for (const id of short.narration) {
      expect(ids, id).toContain(id);
    }
  });

  it('speaks the same sentences in every language, each in that language', () => {
    expect(getShortNarration('en').map(({ id }) => id)).toEqual(short.narration);
    expect(getShortNarration('zh-TW').map(({ id }) => id)).toEqual(short.narration);
    expect(getShortNarration('en')[0].text).toBe('Nibfin splits the work into Issues, each small enough to check.');
    expect(getShortNarration('zh-TW')[0].text).toBe('Nibfin 把工作拆成多張 Issue，每張都小到能檢查。');
  });
});

describe.each(LANGUAGES)('%s short', (language) => {
  const total = getShortFrames(language);
  const parts = getShortParts(language);
  const timings = getShortSentenceTimings(language);
  const logoCue = getShortLogoCueFrame(language);

  it('is 20 to 30 seconds long', () => {
    expect(total / FPS).toBeGreaterThanOrEqual(20);
    expect(total / FPS).toBeLessThanOrEqual(30);
  });

  it('is made of parts that add up to its length', () => {
    expect(parts.result.from).toBe(0);
    expect(parts.body.from).toBe(parts.result.from + parts.result.frames);
    expect(parts.end.from).toBe(parts.body.from + parts.body.frames);
    expect(parts.end.from + parts.end.frames).toBe(total);
  });

  it('shows the result for at least 2 seconds before the story wipes over it', () => {
    expect(RESULT_FRAMES).toBeGreaterThanOrEqual(2 * FPS);
    expect(parts.result.frames).toBe(RESULT_FRAMES);
    expect(timings[0].start).toBeGreaterThan(parts.result.frames);
  });

  it('pauses at least 0.3 seconds between sentences', () => {
    timings.slice(1).forEach(({ id, start }, index) => {
      expect(start - timings[index].end, id).toBeGreaterThanOrEqual(toFrames(SENTENCE_GAP_SECONDS));
    });
  });

  it('ends the story\'s narration before the end card', () => {
    expect(timings[timings.length - 2].end).toBeLessThanOrEqual(parts.end.from);
  });

  it('speaks its last sentence as the logo arrives, 2 to 3 seconds before the end', () => {
    expect(timings[timings.length - 1].start).toBe(logoCue);
    expect(logoCue).toBeGreaterThan(parts.end.from);
    expect((total - logoCue) / FPS).toBeGreaterThanOrEqual(2);
    expect((total - logoCue) / FPS).toBeLessThanOrEqual(3);
    expect(timings[timings.length - 1].end).toBeLessThanOrEqual(total);
  });

  it('is an error to speak a sentence without its clip', () => {
    expect(() => getShortSentenceTimings(language, {})).toThrow('has no');
  });
});

describe('short compositions', () => {
  it('are IntroShort and IntroZhTWShort, 1080×1920 and as long as their shorts', () => {
    expect(getShortCompositions()).toEqual([
      { id: 'IntroShort', language: 'en', durationInFrames: getShortFrames('en'), width: 1080, height: 1920 },
      { id: 'IntroZhTWShort', language: 'zh-TW', durationInFrames: getShortFrames('zh-TW'), width: 1080, height: 1920 },
    ]);
  });
});
