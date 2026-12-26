import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { getClipSentences, getMenuNarration, LANGUAGES, MENU_PARTS, menuShort, storyboard } from '../storyboard';
import type { Sentence } from '../storyboard';
import { countChineseWords, countWords } from '../timing';
import { getRms, readWav, toDecibels } from '../wav';

const sentences: readonly Sentence[] = MENU_PARTS.map(part => menuShort.narration[part]);

describe('the menu case Short\'s narration', () => {
  it.each(LANGUAGES)('has a %s sentence for each part, in order', (language) => {
    const narration = getMenuNarration(language);
    expect(narration.map(({ id }) => id)).toEqual(MENU_PARTS.map(part => `menu-${part}`));
    expect(narration.filter(({ text }) => text.trim() === '')).toEqual([]);
  });

  it('shares no sentence id with the long film', () => {
    const ids = getClipSentences('en').map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it.each(sentences)('$id translates the current English sentence', ({ id, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English sentence "${id}" has changed since it was translated. Update its zhTW.text in `
      + `src/storyboard.ts, set its sourceFingerprint to '${fingerprint}', then run \`npm run voice -- zh-TW\`.`,
    ).toBe(fingerprint);
  });

  it.each([
    { language: 'en', count: countWords, min: 140, max: 170 },
    { language: 'zh-TW', count: countChineseWords, min: 200, max: 260 },
  ] as const)('is spoken in $language at $min to $max words per minute over the whole film', ({ language, count, min, max }) => {
    const narration = getMenuNarration(language);
    const words = narration.reduce((sum, { text }) => sum + count(text), 0);
    const seconds = narration.reduce((sum, { id }) => sum + __VOICE_MANIFEST__[language][id], 0);
    const rate = (words / seconds) * 60;
    expect(rate).toBeGreaterThanOrEqual(min);
    expect(rate).toBeLessThanOrEqual(max);
  });

  it.each(LANGUAGES)('is as loud as the other %s clips', (language) => {
    const getAverageLevel = (ids: readonly string[]): number =>
      ids.reduce((sum, id) => sum + toDecibels(getRms(readWav(`public/voice/${language}/${id}.wav`).samples)), 0) / ids.length;
    const menuLevel = getAverageLevel(getMenuNarration(language).map(({ id }) => id));
    const filmLevel = getAverageLevel(storyboard.flatMap(({ narration }) => narration.map(({ id }) => id)));
    expect(Math.abs(menuLevel - filmLevel)).toBeLessThanOrEqual(1);
  });
});
