import { describe, expect, it } from 'vitest';
import { getEndOpacity, getLineScale, getScrollOpacity, getStrokeLength, getTitleScale, isInConflict, isShown, TITLE_PEAK_SCALE } from './text-motion';
import { APPRENTICE_FILM_FRAMES, apprenticeEnd, apprenticeScrolls, apprenticeShotTimings, apprenticeStrokes, apprenticeTitleTimings } from './timing';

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

  it.each([['spec', 1416], ['check', 2370]] as const)('fade in over 4 frames when the %s scroll comes in at frame %i', (shot, from) => {
    expect(getOpacity(shot, from)).toBe(0);
    expect(getOpacity(shot, from + 4)).toBe(1);
    expect(getOpacity(shot, from + 100)).toBe(1);
    expectUneven(getSteps(from, 4, frame => getOpacity(shot, frame)));
  });

  it.each([['talk', 1560], ['ask', 2580], ['end', 3120]] as const)('are there from the first frame of the %s shot', (shot, from) => {
    expect(getOpacity(shot, from)).toBe(1);
  });
});

describe('the lines on the scroll', () => {
  const getScroll = (shot: string) => apprenticeScrolls.find(scroll => scroll.shot === shot)!;

  it.each([[0, 1698], [1, 1725], [2, 1758]])('grow line %i of the talk shot like a title from frame %i, and keep it still from 12 frames on', (index, from) => {
    const line = getScroll('talk').lines[index];
    expect(getLineScale(1560, line)).toBe(0);
    expect(getLineScale(from, line)).toBe(0);
    expect(getLineScale(from + 1, line)).toBeGreaterThan(0);
    expect(getLineScale(from + 5, line)).toBeCloseTo(TITLE_PEAK_SCALE, 10);
    for (let frame = from + 12; frame < 2070; frame += 1) {
      expect(getLineScale(frame, line), `frame ${frame}`).toBeCloseTo(1, 10);
    }
  });

  it('are at their size from the first frame in the other shots', () => {
    for (const shot of ['check', 'ask']) {
      expect(getScroll(shot).lines.map(line => getLineScale(0, line)), shot).toEqual(getScroll(shot).lines.map(() => 1));
    }
  });

  it('are red from 1806 to 1919 where they contradict each other, which are the first and the third of the talk shot', () => {
    const getRed = (shot: string, frame: number) => [0, 1, 2].filter(line => isInConflict(frame, getScroll(shot), line));
    expect([1805, 1806, 1919, 1920].map(frame => getRed('talk', frame))).toEqual([[], [0, 2], [0, 2], []]);
    expect(getRed('ask', 1850)).toEqual([]);
  });
});

describe('the red strokes', () => {
  const [talk, ask] = apprenticeStrokes;

  it.each([
    { stroke: talk, from: 1920, complete: 1947, cut: 2070 },
    { stroke: ask, from: 2730, complete: 2757, cut: 2850 },
  ])('start at frame $from, are complete at $complete and then stay', ({ stroke, from, complete, cut }) => {
    expect(getStrokeLength(from - 20, stroke)).toBe(0);
    expect(getStrokeLength(from, stroke)).toBe(0);
    expect(getStrokeLength(from + 1, stroke)).toBeGreaterThan(0);
    expect(getStrokeLength(complete - 1, stroke)).toBeLessThan(540);
    for (let frame = complete; frame < cut; frame += 1) {
      expect(getStrokeLength(frame, stroke)).toBe(540);
    }
  });

  it.each(apprenticeStrokes)('only grow, faster in the middle than at their ends, in the $shot shot', (stroke) => {
    const steps = getSteps(stroke.from, 27, frame => getStrokeLength(frame, stroke));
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
