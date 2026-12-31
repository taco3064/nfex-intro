import { describe, expect, it } from 'vitest';
import { getStepBackFactor } from './step-back';

describe('the factor on a sound that steps back', () => {
  const ranges = [{ start: 100, end: 110, factor: 0.25 }];

  it('is the range\'s own on its frames, and 1 from the ramp\'s length away', () => {
    expect([100, 105, 109].map(frame => getStepBackFactor(frame, ranges, 7.5))).toEqual([0.25, 0.25, 0.25]);
    expect([0, 92, 117, 500].map(frame => getStepBackFactor(frame, ranges, 7.5))).toEqual([1, 1, 1, 1]);
  });

  it('changes in equal steps of decibels, also over a length that is not a whole number', () => {
    // 3 of 7.5 frames away, on either side: 40% of the way up.
    expect(getStepBackFactor(97, ranges, 7.5)).toBeCloseTo(0.25 ** 0.6);
    expect(getStepBackFactor(112, ranges, 7.5)).toBeCloseTo(0.25 ** 0.6);
    // The last frame inside the ramp is not open yet.
    expect(getStepBackFactor(93, ranges, 7.5)).toBeLessThan(1);
  });

  it('is the lower one near two ranges', () => {
    const two = [...ranges, { start: 114, end: 120, factor: 0.6 }];
    expect(getStepBackFactor(110, two, 8)).toBeCloseTo(0.25 ** (7 / 8));
    expect(getStepBackFactor(114, two, 8)).toBeCloseTo(0.25 ** (3 / 8));
  });
});
