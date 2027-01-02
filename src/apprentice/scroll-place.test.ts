import { describe, expect, it } from 'vitest';
import { HEIGHT, LANGUAGES, WIDTH } from '../storyboard';
import type { Language } from '../storyboard';
import { getApprenticeTexts } from './copy';
import { getHeadingPlace, getLinePlaces, getPoseIndex, getScrollBoxHeight, getScrollMatrix } from './scroll-transform';
import { scrollText, strokePlace } from './text-layout';
import { apprenticeScrollLayout, apprenticeScrolls, apprenticeStrokeLook, apprenticeStrokes } from './timing';

const MARGIN = 28;

/**
 * The advance widths of the scroll's characters as factors on the font size, read from the font
 * files of @fontsource-variable/space-grotesk and @fontsource-variable/noto-sans-tc 5.3.1. Space
 * Grotesk ends at weight 700, which is what weight 800 draws. Kerning is left out; it only makes
 * these words narrower.
 */
const advanceWidths: Readonly<Record<string, number>> = {
  ' ': 0.254,
  '?': 0.578,
  'A': 0.634,
  'B': 0.664,
  'F': 0.534,
  'S': 0.606,
  'a': 0.578,
  'c': 0.586,
  'e': 0.577,
  'f': 0.436,
  'h': 0.616,
  'i': 0.266,
  'k': 0.564,
  'l': 0.266,
  'n': 0.616,
  'o': 0.612,
  'p': 0.638,
  'r': 0.396,
  's': 0.524,
  't': 0.456,
  'u': 0.616,
};

const getWidth = (text: string, size: number): number => [...text].reduce((sum, character) => {
  const width = /\p{Script=Han}|？/u.test(character) ? 1 : advanceWidths[character];
  if (width === undefined) {
    throw new Error(`The width of "${character}" is not known. Add it from the font file.`);
  }
  return sum + width * size;
}, 0);

/** Where a matrix3d puts a point of the flat box. */
const project = (matrix: readonly number[], x: number, y: number): [number, number] => {
  const [px, py, w] = [0, 1, 3].map(row => matrix[row] * x + matrix[row + 4] * y + matrix[row + 12]);
  return [px / w, py / w];
};

const poses = apprenticeScrolls.flatMap(scroll => scroll.corners.flatMap((corners, pose) =>
  corners ? [{ name: `${scroll.shot} pose ${pose}`, scroll, corners }] : []));

describe('the flat box of the scroll\'s words', () => {
  it('is put on the four corners of the paper in every pose', () => {
    for (const { name, corners } of poses) {
      const matrix = getScrollMatrix(corners);
      const height = getScrollBoxHeight(corners);
      const { width } = apprenticeScrollLayout;
      expect(matrix, name).toHaveLength(16);
      [[0, 0], [width, 0], [width, height], [0, height]].forEach(([x, y], index) => {
        const [px, py] = project(matrix, x, y);
        expect(px, name).toBeCloseTo(corners[index][0], 6);
        expect(py, name).toBeCloseTo(corners[index][1], 6);
      });
    }
  });

  it('stays at least 28 px from every edge of the picture', () => {
    for (const { name, corners } of poses) {
      for (const [x, y] of corners) {
        expect(Math.min(x, WIDTH - x, y, HEIGHT - y), name).toBeGreaterThanOrEqual(MARGIN);
      }
    }
  });

  it('changes only with the pose, every three frames', () => {
    expect([1260, 1261, 1262, 1263, 1265, 1266].map(frame => getPoseIndex(frame, 1260))).toEqual([0, 0, 0, 1, 1, 2]);
  });
});

/**
 * Where a line of the scroll needs room from top to bottom. The Chinese lines stand so close on the
 * talk scroll that their line boxes overlap a little, but the space above and below the characters
 * in those boxes is empty: each character is exactly as high as the font size, in the middle of the
 * box. English letters have no such limit, so their whole line box counts.
 */
const getLineRoom = ({ size, top }: { readonly size: number; readonly top: number }, language: Language) => {
  const height = (language === 'zh-TW' ? 1 : scrollText.lineHeight) * size;
  const middle = top + size * scrollText.lineHeight / 2;
  return { top: middle - height / 2, bottom: middle + height / 2 };
};

describe.each(LANGUAGES)('the words on the scroll in %s', (language) => {
  const texts = getApprenticeTexts(language);

  it('lie inside the box with their bullets, one below the other, in every pose', () => {
    for (const { name, scroll, corners } of poses) {
      const height = getScrollBoxHeight(corners);
      const heading = getHeadingPlace(scroll.heading, height, language);
      expect(heading.top, name).toBeGreaterThanOrEqual(0);
      expect(getWidth(texts[scroll.heading.text], heading.size), name).toBeLessThanOrEqual(apprenticeScrollLayout.width);

      let above = heading.top + heading.size * scrollText.headingLineHeight;
      getLinePlaces(scroll.lines, height, language).forEach(({ size, top }, index) => {
        const text = texts[scroll.lines[index].text];
        const right = apprenticeScrollLayout.left + (scrollText.bullet + scrollText.bulletGap) * size + getWidth(text, size);
        expect(right, `${name}: ${text}`).toBeLessThanOrEqual(apprenticeScrollLayout.width);
        const room = getLineRoom({ size, top }, language);
        expect(room.top, `${name}: ${text}`).toBeGreaterThanOrEqual(above);
        above = room.bottom;
      });
      expect(above, name).toBeLessThanOrEqual(height);
    }
  });

  it.each(apprenticeStrokes)('have a stroke in the $shot shot that stays inside the box and crosses the third line', ({ shot, line }) => {
    expect(line).toBe(2);
    const { width, height } = apprenticeStrokeLook;
    const turn = Math.abs(strokePlace.turn) * Math.PI / 180;
    const rise = (width * Math.sin(turn) + height * Math.cos(turn)) / 2;
    const reach = (width * Math.cos(turn) + height * Math.sin(turn)) / 2;
    for (const { name, scroll, corners } of poses.filter(({ scroll: { shot: id } }) => id === shot)) {
      const boxHeight = getScrollBoxHeight(corners);
      const { size, top } = getLinePlaces(scroll.lines, boxHeight, language)[line];
      const center = { x: strokePlace.left + width / 2, y: top + strokePlace.top * size + height / 2 };
      expect(center.x - reach, name).toBeGreaterThanOrEqual(0);
      expect(center.x + reach, name).toBeLessThanOrEqual(apprenticeScrollLayout.width);
      expect(center.y + rise, name).toBeLessThanOrEqual(boxHeight);
      expect(center.y, name).toBeGreaterThan(top);
      expect(center.y, name).toBeLessThan(top + size * scrollText.lineHeight);
      // It starts before the words of the line and ends behind them.
      const right = apprenticeScrollLayout.left + (scrollText.bullet + scrollText.bulletGap) * size
        + getWidth(texts[scroll.lines[line].text], size);
      expect(center.x - reach, name).toBeLessThan(apprenticeScrollLayout.left);
      expect(center.x + reach, name).toBeGreaterThan(right);
    }
  });
});
