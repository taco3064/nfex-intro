import { describe, expect, it } from 'vitest';
import { FPS } from '../storyboard';
import { BITE_COUNT, countBites, getBiteProgress, getBiteX, isEaten } from './bites';
import { upgradePartTimings, upgradeTimes } from './timing';

const { bites } = upgradeTimes.fish;
const { from, to } = upgradePartTimings.find(({ id }) => id === 'fish')!;
const partSeconds = Array.from({ length: to - from }, (_, index) => (from + index) / FPS);

describe('the bites of the last error', () => {
  it('start at the first shared time and end with the sixth', () => {
    expect(countBites(from / FPS)).toBe(0);
    expect(countBites((to - 1) / FPS)).toBe(6);
    expect(BITE_COUNT).toBe(6);
  });

  it.each(bites.map((time, index) => ({ time, count: index + 1 })))(
    'are $count from $time s on, and one less in the frame before',
    ({ time, count }) => {
      expect(countBites(time)).toBe(count);
      const firstFrame = Math.ceil(time * FPS - 1e-6);
      expect(countBites(firstFrame / FPS)).toBe(count);
      expect(countBites((firstFrame - 1) / FPS)).toBe(count - 1);
    },
  );

  it('never give anything of the error back', () => {
    const counts = partSeconds.map(countBites);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
    const cuts = counts.map(getBiteX);
    expect(cuts).toEqual([...cuts].sort((a, b) => a - b));
  });

  it('each cut further right than the one before', () => {
    expect(bites.map((_, index) => getBiteX(index + 1))).toEqual([355, 448, 541, 634, 727, 820]);
  });

  it('leave the error whole before the first and nothing from the sixth on', () => {
    expect(getBiteX(0)).toBe(0);
    expect([0, 1, 2, 3, 4, 5, 6, 7].map(isEaten)).toEqual([false, false, false, false, false, false, true, true]);
  });

  it('run from 0 to 1 between one and the next', () => {
    bites.slice(1).forEach((next, index) => {
      const time = bites[index];
      expect(getBiteProgress(time)).toBe(0);
      expect(getBiteProgress((time + next) / 2)).toBeCloseTo(0.5);
      expect(getBiteProgress(next - 0.001)).toBeGreaterThan(0.99);
    });
    expect(getBiteProgress(bites[0] - 0.1)).toBe(0);
    expect(getBiteProgress(bites[BITE_COUNT - 1] + 0.1)).toBe(0);
  });
});
