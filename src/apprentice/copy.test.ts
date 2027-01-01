import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { LANGUAGES, apprenticeFilm, getClipSentences } from '../storyboard';
import type { ScreenText } from '../storyboard';
import { getApprenticeText, getApprenticeTexts } from './copy';

const texts = Object.entries<ScreenText>(apprenticeFilm.texts).map(([name, text]) => ({ name, ...text }));

describe('the sorcerer\'s apprentice film\'s copy', () => {
  it.each(texts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English text "${name}" of the sorcerer's apprentice film has changed since it was translated. Update its `
      + `zhTW.text in src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
    expect(zhTW?.text).toBeTruthy();
  });

  it('has no Chinese in English', () => {
    expect(texts.filter(({ text }) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it('is an error to ask for without a translation', () => {
    expect(getApprenticeText('title-many', { text: 'Hello' }, 'en')).toBe('Hello');
    expect(() => getApprenticeText('title-many', { text: 'Hello' }, 'zh-TW'))
      .toThrow('"title-many" of the sorcerer\'s apprentice film has no zh-TW translation');
  });

  it.each(LANGUAGES)('shows the words of the last spoken line on the end card in %s', (language) => {
    const film = getApprenticeTexts(language);
    expect(film['end-title'].replaceAll('\n', ' ')).toBe(film['line-11n']);
  });

  it.each(LANGUAGES)('does not ask `npm run voice` for its spoken lines in %s, because they are recorded elsewhere', (language) => {
    const film = getApprenticeTexts(language);
    const sentences = getClipSentences(language).map(({ text }) => text);
    expect(apprenticeFilm.lines.filter(({ text }) => sentences.includes(film[text]))).toEqual([]);
  });
});
