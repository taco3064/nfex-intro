import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../storyboard';
import { getConnectorProgress, getRiseMotion, getStopMotion, RISE_DISTANCE } from './text-motion';
import { INSTALL_FILM_FRAMES, installEnd, installHandTimings, installRoad, installStepTimings } from './timing';

const settled = { y: 0, scale: 1, opacity: 1 };

const rising = [
  ...installStepTimings.map(({ text, from, to }) => ({ name: text as string, from, to })),
  ...installHandTimings.map(({ text, from, to }) => ({ name: text as string, from, to })),
  { name: 'strip', from: installRoad.from, to: installRoad.to },
  ...LANGUAGES.map(language => ({ name: `labels in ${language}`, from: installRoad.proof.from[language], to: installRoad.to })),
  { name: 'end card', from: installEnd.from, to: installEnd.to },
];

const stops = LANGUAGES.flatMap(language => installRoad.stops.map(({ text, from }) => ({
  name: `${text} in ${language}`,
  from: from[language],
  to: installRoad.to,
})));

/** The change of a value from each frame to the next, over an entrance of `count` frames. */
const getSteps = (count: number, getValue: (age: number) => number): number[] =>
  Array.from({ length: count }, (_, age) => Math.abs(getValue(age + 1) - getValue(age)));

describe('the texts that come up from below', () => {
  it.each(rising)('shows $name only in its time', (time) => {
    expect(getRiseMotion(time.from - 1, time)).toBeNull();
    expect(getRiseMotion(time.from, time)).toEqual({ y: 24, scale: 1, opacity: 0 });
    expect(getRiseMotion(time.to - 1, time)).toEqual(settled);
    expect(getRiseMotion(time.to, time)).toBeNull();
  });

  it.each(rising)('brings $name up ever more slowly, and never further away than 24 px', (time) => {
    const steps = getSteps(14, age => getRiseMotion(time.from + age, time)!.y);
    steps.slice(1).forEach((step, index) => {
      expect(step).toBeGreaterThan(0);
      expect(step).toBeLessThan(steps[index]!);
    });
    for (let frame = time.from; frame < time.from + 14; frame += 1) {
      const { y } = getRiseMotion(frame, time)!;
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(RISE_DISTANCE);
    }
  });

  it.each(rising)('has $name within half a pixel after 10 frames, and still from 14 frames to the cut', (time) => {
    const { y, opacity } = getRiseMotion(time.from + 10, time)!;
    expect(y).toBeLessThan(0.5);
    expect(opacity).toBe(1);
    for (let frame = time.from + 14; frame < time.to; frame += 1) {
      expect(getRiseMotion(frame, time), `frame ${frame}`).toEqual(settled);
    }
  });

  it('are in place at the key frames that show them for the first time', () => {
    for (const [frame, time] of [
      [420, installHandTimings[1]!],
      [5560, installRoad],
      [5800, { from: installRoad.proof.from.en, to: installRoad.to }],
      [6260, installEnd],
    ] as const) {
      const { y, opacity } = getRiseMotion(frame, time)!;
      expect(y, `frame ${frame}`).toBeLessThan(0.5);
      expect(opacity, `frame ${frame}`).toBe(1);
    }
  });

  it('keep the end card to the last frame of the film', () => {
    expect(getRiseMotion(INSTALL_FILM_FRAMES - 1, installEnd)).toEqual(settled);
  });
});

describe('the stops of the strip', () => {
  it.each(stops)('lands $name from above its size and keeps it still until the cut', (time) => {
    expect(getStopMotion(time.from - 1, time)).toBeNull();
    expect(getStopMotion(time.from, time)).toEqual({ y: 0, scale: 1.18, opacity: 0 });
    expect(getStopMotion(time.from + 7, time)!.scale).toBeCloseTo(1.09, 2);
    expect(getStopMotion(time.from + 7, time)!.opacity).toBe(1);
    for (let frame = time.from + 14; frame < time.to; frame += 1) {
      expect(getStopMotion(frame, time), `frame ${frame}`).toEqual(settled);
    }
    expect(getStopMotion(time.to, time)).toBeNull();
  });

  it.each(stops)('shrinks $name faster and then slower, never at even speed', (time) => {
    const steps = getSteps(14, age => getStopMotion(time.from + age, time)!.scale);
    for (let index = 1; index < 7; index += 1) {
      expect(steps[index]).toBeGreaterThan(steps[index - 1]!);
      expect(steps[index + 7]).toBeLessThan(steps[index + 6]!);
    }
  });

  it.each(stops)('draws the line to $name within 7 frames of its start, not at even speed', (time) => {
    const getProgress = (age: number) => getConnectorProgress(time.from + age, time);
    expect(getProgress(-1)).toBe(0);
    expect(getProgress(0)).toBe(0);
    expect(getProgress(7)).toBe(1);
    const steps = getSteps(7, getProgress);
    for (let index = 1; index <= 3; index += 1) {
      expect(steps[index]).toBeGreaterThan(steps[index - 1]!);
      expect(steps[index + 3]).toBeLessThan(steps[index + 2]!);
    }
    expect(getConnectorProgress(time.to - 1, time)).toBe(1);
  });
});
