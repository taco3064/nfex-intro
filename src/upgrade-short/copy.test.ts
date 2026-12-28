import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { LANGUAGES, upgradeShort } from '../storyboard';
import type { ScreenText } from '../storyboard';
import { getErrorCount, getUpgradeCharacters, getUpgradeText, getUpgradeTexts } from './copy';

const texts = Object.entries<ScreenText>(upgradeShort.texts).map(([name, text]) => ({ name, ...text }));

describe('the upgrade horror Short\'s copy', () => {
  it.each(texts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English text "${name}" of the upgrade horror Short has changed since it was translated. Update its `
      + `zhTW.text in src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
    expect(zhTW?.text).toBeTruthy();
  });

  it('has no Chinese in English', () => {
    expect(texts.filter(({ text }) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it('is an error to ask for without a translation', () => {
    expect(getUpgradeText('warning', { text: 'Hello' }, 'en')).toBe('Hello');
    expect(() => getUpgradeText('warning', { text: 'Hello' }, 'zh-TW'))
      .toThrow('"warning" of the upgrade horror Short has no zh-TW translation');
  });

  it('counts the errors in both languages', () => {
    expect(getErrorCount(getUpgradeTexts('en'), 284)).toBe('284 errors');
    expect(getErrorCount(getUpgradeTexts('zh-TW'), 284)).toBe('284 個錯誤');
  });
});

describe.each(LANGUAGES)('the characters the %s film draws', (language) => {
  const characters = getUpgradeCharacters(language);

  it('cover every text, shared text and sign', () => {
    const { address, clock, wallErrors } = upgradeShort.sharedTexts;
    const drawn = [
      ...Object.entries(getUpgradeTexts(language))
        .map(([name, text]) => name === 'errors' ? getErrorCount(getUpgradeTexts(language), 1234567890) : text),
      address,
      clock,
      ...wallErrors,
      '✕!Z',
    ].join('').replaceAll('\n', '');
    expect([...drawn].filter(character => !characters.includes(character))).toEqual([]);
  });

  it('are each there once, without the mark that stands for the count', () => {
    expect(new Set(characters).size).toBe([...characters].length);
    expect(characters).not.toMatch(/[{}\n]/);
  });
});
