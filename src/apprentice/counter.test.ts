import { describe, expect, it } from 'vitest';
import { getBroomCount } from './counter';
import { apprenticeCounter } from './timing';

const { from, to, poses } = apprenticeCounter;

describe('the broom counter', () => {
  it.each([
    [510, 1, 'counter-one'],
    [559, 1, 'counter-one'],
    [560, 2, 'counter-many'],
    [561, 2, 'counter-many'],
    [600, 14, 'counter-many'],
    [690, 70, 'counter-many'],
    [779, 70, 'counter-many'],
  ] as const)(
    'shows on frame %i the number %i with the right unit',
    (frame, count, unit) => {
      expect(getBroomCount(frame)).toEqual({ count, unit });
    },
  );

  it('shows every number of the list, in its order, and the single unit only after 1', () => {
    const shown = Array.from({ length: to - from }, (_, age) => getBroomCount(from + age));
    expect([...new Set(shown.map(({ count }) => count))]).toEqual([...new Set(poses)]);
    expect(shown.filter(({ count, unit }) => (count === 1) !== (unit === 'counter-one'))).toEqual([]);
  });

  it('is an error outside its shot', () => {
    expect(() => getBroomCount(from - 1)).toThrow('no number of brooms');
    expect(() => getBroomCount(to)).toThrow('no number of brooms');
  });
});
