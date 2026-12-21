import { describe, expect, it } from 'vitest';
import { getFingerprint } from './fingerprint';
import { getScene, inLanguage, storyboard } from './storyboard';
import type { Scene } from './storyboard';

const screenTexts = storyboard.flatMap(scene =>
  Object.entries(scene.texts).map(([name, text]) => ({ name: `${scene.id}.${name}`, ...text })));

describe('on-screen texts', () => {
  it.each(screenTexts)('$name is translated from the current English text', ({ name, text, zhTW }) => {
    const fingerprint = getFingerprint(text);
    expect(
      zhTW?.sourceFingerprint,
      `The English on-screen text "${name}" has changed since it was translated. Update its zhTW.text in `
      + `src/storyboard.ts and set its sourceFingerprint to '${fingerprint}'.`,
    ).toBe(fingerprint);
  });
});

describe('a scene in one language', () => {
  it('has that language\'s length, sentences and texts', () => {
    const source = getScene('Scene6');
    expect(inLanguage(source, 'en')).toMatchObject({
      language: 'en',
      seconds: source.seconds.en,
      texts: { statement: source.texts.statement.text },
    });
    const chinese = inLanguage(source, 'zh-TW');
    expect(chinese).toMatchObject({
      language: 'zh-TW',
      seconds: source.seconds['zh-TW'],
      texts: { statement: source.texts.statement.zhTW.text },
    });
    expect(chinese.narration.map(({ text }) => text)).toEqual(source.narration.map(({ zhTW }) => zhTW.text));
  });

  it('is an error to ask for when a text has no translation', () => {
    const scene: Scene = { ...getScene('Scene6'), texts: { statement: { text: 'Hello' } } };
    expect(inLanguage(scene, 'en').texts).toEqual({ statement: 'Hello' });
    expect(() => inLanguage(scene, 'zh-TW')).toThrow('"statement" of Scene6 has no zh-TW translation');
  });
});
