import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { categories, countReadDishes, dishes, getReadFrame } from './dishes';
import { getMenuSentenceTiming } from './timing';

/** How long DishesPart's frame around a dish takes to come in, from the frame where the dish is read. */
const DISH_FRAMES = 8;

/** How long DishesPart's category badge takes to come in, from the frame where the category's first dish is read. */
const BADGE_FRAMES = 14;

const countTotal = (frame: number): number => countReadDishes(frame).reduce((sum, count) => sum + count, 0);

describe.each(LANGUAGES)('the dishes of the %s menu case Short', (language) => {
  const length = menuShort.frames[language].dishes;
  const readFrames = dishes.map((_, index) => getReadFrame(index));

  it('start being read within 0.5 seconds of the sentence\'s start, not before it', () => {
    const { start } = getMenuSentenceTiming('dishes', language);
    const [first] = readFrames;
    const hint = `The first dish must be read with the ${language} sentence, which starts at frame ${start} of the part. `
      + 'Change getReadFrame in src/menu-short/dishes.ts.';
    expect(first, hint).toBeGreaterThanOrEqual(start);
    // The frame around the dish still has no width when the dish is read, so it shows one frame later.
    expect(first + 1, hint).toBeLessThanOrEqual(start + FPS / 2);
    expect(countTotal(first - 1), hint).toBe(0);
    expect(countTotal(first), hint).toBe(1);
  });

  it('never leave the picture unchanged for more than 3 seconds', () => {
    const changes = [0, ...readFrames, length];
    changes.slice(1).forEach((frame, index) => {
      expect(frame - changes[index], `after frame ${changes[index]}`).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('are all framed, with every category\'s badge complete, by the last frame of the part', () => {
    const lastFrame = length - 1;
    expect(Math.max(...readFrames) + DISH_FRAMES).toBeLessThanOrEqual(lastFrame);
    categories.forEach(({ name }, category) => {
      const firstDish = dishes.findIndex(dish => dish.category === category);
      expect(firstDish, name).toBeGreaterThanOrEqual(0);
      expect(getReadFrame(firstDish) + BADGE_FRAMES, name).toBeLessThanOrEqual(lastFrame);
    });
  });
});
