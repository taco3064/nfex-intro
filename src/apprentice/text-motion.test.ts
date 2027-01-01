import { describe, expect, it } from 'vitest';
import { getEndOpacity, getScrollOpacity, getStrokeLength, getTitleScale, isShown, TITLE_PEAK_SCALE } from './text-motion';
import { APPRENTICE_FILM_FRAMES, apprenticeEnd, apprenticeScrolls, apprenticeShotTimings, apprenticeTitleTimings } from './timing';

/** The change of a value from each frame to the next. */
const getSteps = (from: number, count: number, getValue: (frame: number) => number): number[] =>
  Array.from({ length: count }, (_, age) => getValue(from + age + 1) - getValue(from + age));

const expectUneven = (steps: readonly number[]): void => {
  expect(Math.max(...steps.map(Math.abs))).toBeGreaterThan(1.5 * Math.min(...steps.map(Math.abs)));
};

describe('the titles', () => {
  it.each(apprenticeTitleTimings)('grow $text from nothing to a little over its size, and keep it still from 12 frames on', (time) => {
    expect(isShown(time.from - 1, time)).toBe(false);
    expect(getTitleScale(time.from, time)).toBe(0);
    expect(getTitleScale(time.from + 5, time)).toBeCloseTo(TITLE_PEAK_SCALE, 10);
    for (let frame = time.from + 12; frame < time.to; frame += 1) {
      expect(getTitleScale(frame, time), `frame ${frame}`).toBeCloseTo(1, 10);
    }
    expect(isShown(time.to - 1, time)).toBe(true);
    expect(isShown(time.to, time)).toBe(false);
  });

  it('grow ever more slowly, then shrink to their size, never at even speed', () => {
    const [time] = apprenticeTitleTimings;
    const growing = getSteps(time.from, 5, frame => getTitleScale(frame, time));
    growing.slice(1).forEach((step, index) => {
      expect(step).toBeGreaterThan(0);
      expect(step).toBeLessThan(growing[index]);
    });
    const settling = getSteps(time.from + 5, 7, frame => getTitleScale(frame, time));
    expect(Math.max(...settling)).toBeLessThan(0);
    expectUneven(settling);
  });
});

describe('the words on the scroll', () => {
  const getOpacity = (shot: string, frame: number): number => getScrollOpacity(
    frame,
    apprenticeScrolls.find(scroll => scroll.shot === shot)!,
    apprenticeShotTimings.find(({ id }) => id === shot)!.from,
  );

  it.each([['spec', 1416], ['check', 1860]] as const)('fade in over 4 frames when the %s scroll comes in at frame %i', (shot, from) => {
    expect(getOpacity(shot, from)).toBe(0);
    expect(getOpacity(shot, from + 4)).toBe(1);
    expect(getOpacity(shot, from + 100)).toBe(1);
    expectUneven(getSteps(from, 4, frame => getOpacity(shot, frame)));
  });

  it.each([['ask', 2070], ['end', 2610]] as const)('are there from the first frame of the %s shot', (shot, from) => {
    expect(getOpacity(shot, from)).toBe(1);
  });
});

describe('the red stroke', () => {
  it('starts at frame 2220, is complete at 2247 and then stays', () => {
    expect(getStrokeLength(2200)).toBe(0);
    expect(getStrokeLength(2220)).toBe(0);
    expect(getStrokeLength(2221)).toBeGreaterThan(0);
    expect(getStrokeLength(2246)).toBeLessThan(540);
    for (let frame = 2247; frame < 2340; frame += 1) {
      expect(getStrokeLength(frame)).toBe(540);
    }
  });

  it('only grows, faster in the middle than at its ends', () => {
    const steps = getSteps(2220, 27, getStrokeLength);
    expect(Math.min(...steps)).toBeGreaterThan(0);
    expect(steps[13]).toBeGreaterThan(2 * steps[0]);
    expect(steps[13]).toBeGreaterThan(2 * steps[26]);
  });
});

describe('the end card', () => {
  it('fades in over 9 frames, not at even speed, and stays until the last frame', () => {
    expect(getEndOpacity(apprenticeEnd.from)).toBe(0);
    expectUneven(getSteps(apprenticeEnd.from, 9, getEndOpacity));
    for (let frame = apprenticeEnd.from + 9; frame < APPRENTICE_FILM_FRAMES; frame += 1) {
      expect(getEndOpacity(frame)).toBe(1);
      expect(isShown(frame, apprenticeEnd)).toBe(true);
    }
  });
});
