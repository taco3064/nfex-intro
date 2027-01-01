import type { Language } from '../storyboard';
import type { ApprenticeScrollCorners } from './scroll-corners';
import { scrollText } from './text-layout';
import { APPRENTICE_POSE_FRAMES, apprenticeScrollLayout } from './timing';
import type { ApprenticeScroll } from './timing';

/** The pose that the clay picture holds on a frame of the film, counted from 0 at the start of its shot. */
export const getPoseIndex = (frame: number, shotFrom: number): number =>
  Math.floor((frame - shotFrom) / APPRENTICE_POSE_FRAMES);

/** The height of the flat box for the words, so that it has the proportions of the paper. */
export const getScrollBoxHeight = ([topLeft, topRight, , bottomLeft]: ApprenticeScrollCorners): number => {
  const getLength = (x: number, y: number): number => Math.hypot(x - topLeft[0], y - topLeft[1]);
  return getLength(...bottomLeft) / getLength(...topRight) * apprenticeScrollLayout.width;
};

type PlacedText = {
  /** The font size. */
  readonly size: number;
  /** From the box's top edge to that of the text's line. */
  readonly top: number;
};

/** The font size and the place of the heading in a box of this height. */
export const getHeadingPlace = (heading: ApprenticeScroll['heading'], height: number, language: Language): PlacedText => {
  if (heading.place === 'middle') {
    const size = heading.size[language];
    return { size, top: (height - size * scrollText.headingLineHeight) / 2 };
  }
  const { top, size, maxSize } = apprenticeScrollLayout.topHeading;
  return { size: Math.min(size * height, maxSize), top: top * height };
};

/** The font size and the place of every line in a box of this height. */
export const getLinePlaces = (lines: ApprenticeScroll['lines'], height: number, language: Language): readonly PlacedText[] =>
  lines.map(({ top, size }) => ({ size: size[language], top: top * height }));

/**
 * The values of the CSS `matrix3d` that puts the four corners of the flat box on those of the
 * paper, column by column. The box must be at 0, 0 and turn around that point.
 *
 * A point (x, y) of the box goes to ((a·x + b·y + c) / w, (d·x + e·y + f) / w) with
 * w = g·x + h·y + 1. The four corners give eight equations for these eight values. This is their
 * solution for a box of 1 by 1, which is then divided by the box's real width and height.
 */
export const getScrollMatrix = (corners: ApprenticeScrollCorners): readonly number[] => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = corners;
  const { width } = apprenticeScrollLayout;
  const height = getScrollBoxHeight(corners);

  const right = { x: x1 - x2, y: y1 - y2 };
  const bottom = { x: x3 - x2, y: y3 - y2 };
  const sum = { x: x0 - x1 + x2 - x3, y: y0 - y1 + y2 - y3 };
  const divisor = right.x * bottom.y - bottom.x * right.y;
  const g = (sum.x * bottom.y - bottom.x * sum.y) / divisor;
  const h = (right.x * sum.y - sum.x * right.y) / divisor;

  const columns = [
    [(x1 - x0 + g * x1) / width, (y1 - y0 + g * y1) / width, 0, g / width],
    [(x3 - x0 + h * x3) / height, (y3 - y0 + h * y3) / height, 0, h / height],
    [0, 0, 1, 0],
    [x0, y0, 0, 1],
  ];
  return columns.flat();
};
