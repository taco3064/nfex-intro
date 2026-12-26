import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { getClipSentences, getMenuNarration, LANGUAGES, MENU_PARTS, menuShort, storyboard } from '../storyboard';
import type { Sentence } from '../storyboard';
import { countWords } from '../timing';
import { getRms, readWav, toDecibels } from '../wav';

const sentences: readonly Sentence[] = MENU_PARTS.map(part => menuShort.narration[part]);

describe('the menu case Short\'s narration', () => {
  it('has an English sentence for each part, in order', () => {
    expect(getMenuNarration('en').map(({ id }) => id)).toEqual(MENU_PARTS.map(part => `menu-${part}`));
    expect(sentences.filter(({ text }) => text.trim() === '')).toEqual([]);
  });

  it('shares no sentence id with the long film', () => {
    const ids = getClipSentences('en').map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // A sentence without a Chinese translation is allowed for now, because the Chinese narration is
  // still to be written. Once it is, every sentence must have one, like those of the long film.
  it.each(sentences.filter(({ zhTW }) => zhTW))('$id translates the current English sentence', ({ id, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English sentence "${id}" has changed since it was translated. Update its zhTW.text in `
      + `src/storyboard.ts, set its sourceFingerprint to '${fingerprint}', then run \`npm run voice -- zh-TW\`.`,
    ).toBe(fingerprint);
  });

  it('is spoken in English at 140 to 170 words per minute over the whole film', () => {
    const narration = getMenuNarration('en');
    const words = narration.reduce((sum, { text }) => sum + countWords(text), 0);
    const seconds = narration.reduce((sum, { id }) => sum + __VOICE_MANIFEST__.en[id], 0);
    const rate = (words / seconds) * 60;
    expect(rate).toBeGreaterThanOrEqual(140);
    expect(rate).toBeLessThanOrEqual(170);
  });

  it.each(LANGUAGES.filter(language => getMenuNarration(language).length > 0))('is as loud as the other %s clips', (language) => {
    const getAverageLevel = (ids: readonly string[]): number =>
      ids.reduce((sum, id) => sum + toDecibels(getRms(readWav(`public/voice/${language}/${id}.wav`).samples)), 0) / ids.length;
    const menuLevel = getAverageLevel(getMenuNarration(language).map(({ id }) => id));
    const filmLevel = getAverageLevel(storyboard.flatMap(({ narration }) => narration.map(({ id }) => id)));
    expect(Math.abs(menuLevel - filmLevel)).toBeLessThanOrEqual(1);
  });
});
