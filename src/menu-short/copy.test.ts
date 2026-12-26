import { describe, expect, it } from 'vitest';
import { getFingerprint } from '../fingerprint';
import { LANGUAGES, menuShort } from '../storyboard';
import type { ScreenText } from '../storyboard';
import { getCounter, getMenuText, getMenuTexts } from './copy';
import { categories, countReadDishes, dishes } from './dishes';
import { recordings } from './Order';

const texts = Object.entries<ScreenText>(menuShort.texts).map(([name, text]) => ({ name, ...text }));

describe('the menu case Short\'s copy', () => {
  it.each(texts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English text "${name}" of the menu case Short has changed since it was translated. Update its zhTW.text in `
      + `src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
  });

  it('has no Chinese in English', () => {
    expect(texts.filter(({ text }) => /\p{Script=Han}/u.test(text))).toEqual([]);
  });

  it('is an error to ask for without a translation', () => {
    expect(getMenuText('hook', { text: 'Hello' }, 'en')).toBe('Hello');
    expect(() => getMenuText('hook', { text: 'Hello' }, 'zh-TW')).toThrow('"hook" of the menu case Short has no zh-TW translation');
  });
});

describe('the dish counter', () => {
  it('counts one and several in English', () => {
    const english = getMenuTexts('en');
    expect(getCounter(english, 0, 0)).toBe('0 dishes, 0 categories');
    expect(getCounter(english, 1, 1)).toBe('1 dish, 1 category');
    expect(getCounter(english, 5, 1)).toBe('5 dishes, 1 category');
    expect(getCounter(english, 23, 7)).toBe('23 dishes, 7 categories');
  });

  it('reads the same for every count in Chinese', () => {
    const chinese = getMenuTexts('zh-TW');
    expect(getCounter(chinese, 0, 0)).toBe('0 道菜，0 個分類');
    expect(getCounter(chinese, 1, 1)).toBe('1 道菜，1 個分類');
    expect(getCounter(chinese, 5, 1)).toBe('5 道菜，1 個分類');
    expect(getCounter(chinese, 23, 7)).toBe('23 道菜，7 個分類');
  });

  it.each(LANGUAGES)('ends at 23 dishes in 7 categories before the %s part does', (language) => {
    expect(dishes).toHaveLength(23);
    expect(categories).toHaveLength(7);
    expect(countReadDishes(0)).toEqual([0, 0, 0, 0, 0, 0, 0]);
    expect(countReadDishes(menuShort.frames[language].dishes - 1)).toEqual([5, 3, 4, 2, 4, 2, 3]);
  });
});

describe('the recorded order', () => {
  it.each(LANGUAGES)('has every tap of the %s recording inside it', (language) => {
    const { frames, taps } = recordings[language];
    expect(taps.length).toBeGreaterThan(0);
    for (const { frame } of taps) {
      expect(frame).toBeLessThan(frames);
    }
  });
});
