import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { LANGUAGES, getClipSentences, installFilm } from '../storyboard';
import type { ScreenText } from '../storyboard';
import { getInstallText, getInstallTexts } from './copy';

const texts = Object.entries<ScreenText>(installFilm.texts).map(([name, text]) => ({ name, ...text }));

describe('the installation film\'s copy', () => {
  it.each(texts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English text "${name}" of the installation film has changed since it was translated. Update its `
      + `zhTW.text in src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
    expect(zhTW?.text).toBeTruthy();
  });

  it('has no Chinese in English', () => {
    expect(texts.filter(({ text }) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it('is an error to ask for without a translation', () => {
    expect(getInstallText('step-pearl', { text: 'Hello' }, 'en')).toBe('Hello');
    expect(() => getInstallText('step-pearl', { text: 'Hello' }, 'zh-TW'))
      .toThrow('"step-pearl" of the installation film has no zh-TW translation');
  });

  it.each(LANGUAGES)('does not ask `npm run voice` for its spoken lines in %s, because they are recorded elsewhere', (language) => {
    const film = getInstallTexts(language);
    const sentences = getClipSentences(language).map(({ text }) => text);
    expect(installFilm.lines.filter(({ text }) => sentences.includes(film[text]))).toEqual([]);
  });
});
