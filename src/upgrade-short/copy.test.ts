import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { LANGUAGES, upgradeShort } from '../storyboard';
import type { ScreenText } from '../storyboard';
import { getUpgradeText, getUpgradeTexts } from './copy';

const texts = Object.entries<ScreenText>(upgradeShort.texts).map(([name, text]) => ({ name, ...text }));

describe('the clay paintings Short\'s copy', () => {
  it.each(texts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English text "${name}" of the clay paintings Short has changed since it was translated. Update its `
      + `zhTW.text in src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
    expect(zhTW?.text).toBeTruthy();
  });

  it('has no Chinese in English', () => {
    expect(texts.filter(({ text }) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it.each(LANGUAGES)('keeps the names Node.js, nibfin.com and Nibfin in %s', (language) => {
    const { node, address, nibfin } = getUpgradeTexts(language);
    expect(node).toBe('Node.js');
    expect(address).toBe('nibfin.com');
    expect(nibfin).toContain('Nibfin');
  });

  it.each(Object.entries(getUpgradeTexts('zh-TW')))('begins no line of the Chinese %s with a punctuation mark', (_, text) => {
    expect(text.split('\n').filter(line => /^\p{P}/u.test(line))).toEqual([]);
  });

  it('is an error to ask for without a translation', () => {
    expect(getUpgradeText('node', { text: 'Hello' }, 'en')).toBe('Hello');
    expect(() => getUpgradeText('node', { text: 'Hello' }, 'zh-TW'))
      .toThrow('"node" of the clay paintings Short has no zh-TW translation');
  });
});
