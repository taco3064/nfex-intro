import { describe, expect, it } from 'vitest';
import { getTextCenter } from './text-place';
import { upgradeTextTimings } from './timing';

const texts = Object.entries(upgradeTextTimings).map(([name, timing]) => ({ name, ...timing }));
const stillTexts = texts.filter(({ path }) => !path);
const steps = texts.flatMap(({ name, path, ...timing }) => path ? [{ name, path, ...timing }] : []);

const expectCenter = ([x, y]: readonly [number, number], [expectedX, expectedY]: readonly [number, number], frame: number) => {
  expect(x, `x on frame ${frame}`).toBeCloseTo(expectedX, 6);
  expect(y, `y on frame ${frame}`).toBeCloseTo(expectedY, 6);
};

describe('the place of the texts', () => {
  it('moves only the five step names', () => {
    expect(steps.map(({ name }) => name)).toEqual(['step-issue', 'step-plan', 'step-code', 'step-review', 'step-test']);
  });

  it.each(stillTexts)('keeps $name at its center', (text) => {
    for (const frame of [text.from, text.from + 1, text.to - 1]) {
      expect(getTextCenter(frame, text)).toEqual(text.center);
    }
  });

  it.each(steps)('has $name on every point of its path', (text) => {
    for (const [frame, x, y] of text.path) {
      expectCenter(getTextCenter(frame, text), [x, y], frame);
    }
  });

  it.each(steps)('moves $name in a straight line on the frames between two points', (text) => {
    for (const [index, [toFrame, toX, toY]] of text.path.slice(1).entries()) {
      const [fromFrame, fromX, fromY] = text.path[index]!;
      expect(toFrame - fromFrame).toBe(3);
      for (const step of [1, 2]) {
        const center = [fromX + (toX - fromX) * step / 3, fromY + (toY - fromY) * step / 3] as const;
        expectCenter(getTextCenter(fromFrame + step, text), center, fromFrame + step);
      }
    }
  });

  it.each(steps)('holds $name at the first point before its path and at the last one after it', (text) => {
    const [firstFrame, firstX, firstY] = text.path[0]!;
    const [lastFrame, lastX, lastY] = text.path.at(-1)!;
    expect(getTextCenter(firstFrame - 10, text)).toEqual([firstX, firstY]);
    expect(getTextCenter(lastFrame + 10, text)).toEqual([lastX, lastY]);
  });
});
