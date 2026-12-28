import { describe, expect, it } from 'vitest';
import { FPS } from '../storyboard';
import { upgradePartTimings, upgradeTimes } from './timing';
import { getWallErrorCount, WALL_ERROR_SLOTS } from './wall-errors';

const { from } = upgradePartTimings.find(({ id }) => id === 'chat')!;

describe('the error lines on the walls and the ceiling', () => {
  it('start at 3, never become fewer and fill all 45 places before the scream', () => {
    const length = upgradeTimes.chat.scream * FPS - from;
    const counts = Array.from({ length }, (_, index) => getWallErrorCount((from + index) / FPS));
    expect(counts[0]).toBe(3);
    counts.slice(1).forEach((count, index) => {
      expect(count, `frame ${from + index + 1}`).toBeGreaterThanOrEqual(counts[index]);
    });
    expect(WALL_ERROR_SLOTS).toBe(45);
    expect(counts.at(-1)).toBe(WALL_ERROR_SLOTS);
  });
});
