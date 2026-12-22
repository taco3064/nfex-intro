import { describe, expect, it } from 'vitest';
import { getCompositions } from './compositions';
import { frames } from './theme';

const compositions = getCompositions();
const scenes = ['Scene1', 'Scene2', 'Scene3', 'Scene4', 'Scene5', 'Scene6', 'Scene7'];

describe('compositions', () => {
  it('are the whole film and each scene, in every language and orientation', () => {
    const expected = ['', 'ZhTW'].flatMap(language => ['', 'Vertical'].flatMap(orientation =>
      ['Intro', ...scenes].map(name => `${name}${language}${orientation}`)));
    expect(compositions.map(({ id }) => id).sort()).toEqual(expected.sort());
  });

  it('are 1920×1080 in landscape and 1080×1920 in vertical', () => {
    for (const { orientation, width, height } of compositions) {
      expect([width, height]).toEqual(orientation === 'landscape' ? [1920, 1080] : [1080, 1920]);
    }
  });

  it.each(compositions.filter(({ orientation }) => orientation === 'vertical'))(
    '$id is exactly as long as its landscape twin',
    ({ language, sceneId, durationInFrames }) => {
      const twins = compositions.filter(entry =>
        entry.orientation === 'landscape' && entry.language === language && entry.sceneId === sceneId);
      expect(twins).toHaveLength(1);
      expect(durationInFrames).toBe(twins[0].durationInFrames);
    },
  );
});

describe('vertical safe area', () => {
  const { width, height, safeArea } = frames.vertical;

  it('keeps clear of the top 15%, bottom 30%, left 6% and right 12%', () => {
    expect(safeArea.top).toBeGreaterThanOrEqual(0.15 * height);
    expect(safeArea.bottom).toBeGreaterThanOrEqual(0.3 * height);
    expect(safeArea.left).toBeGreaterThanOrEqual(0.06 * width);
    expect(safeArea.right).toBeGreaterThanOrEqual(0.12 * width);
  });
});
