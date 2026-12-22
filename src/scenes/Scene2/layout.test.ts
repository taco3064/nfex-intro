import { describe, expect, it } from 'vitest';
import { frames } from '../../theme';
import { VERTICAL, VERTICAL_AREA } from './layout';
import { LINE_HEIGHT } from './Rule';

const frame = frames.vertical;
const { label, sheet } = VERTICAL;

type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

const inside = (box: Box, area: Box): boolean =>
  box.x >= area.x && box.y >= area.y
  && box.x + box.width <= area.x + area.width && box.y + box.height <= area.y + area.height;

const local: Box = { x: 0, y: 0, width: VERTICAL_AREA.width, height: VERTICAL_AREA.height };
const labelBox: Box = { x: 0, y: label.y, width: VERTICAL_AREA.width, height: label.height };
const labelEntering: Box = { ...labelBox, y: label.y + VERTICAL.enterOffset };
const lineBox: Box = {
  x: (sheet.width - VERTICAL.lineWidth) / 2,
  y: label.y + label.height + VERTICAL.lineMargin,
  width: VERTICAL.lineWidth,
  height: sheet.y - (label.y + label.height + VERTICAL.lineMargin),
};

describe('scene 2 vertical layout', () => {
  it('uses only the vertical safe area above the caption band', () => {
    expect(VERTICAL_AREA.x).toBeGreaterThanOrEqual(0.06 * frame.width);
    expect(VERTICAL_AREA.x + VERTICAL_AREA.width).toBeLessThanOrEqual(0.88 * frame.width);
    expect(VERTICAL_AREA.y).toBeGreaterThanOrEqual(0.15 * frame.height);
    expect(VERTICAL_AREA.y + VERTICAL_AREA.height).toBeLessThanOrEqual(0.7 * frame.height - frame.captionBandHeight);
  });

  it('keeps the label, its entrance, the connecting line and the document inside that area', () => {
    for (const box of [labelBox, labelEntering, lineBox, sheet]) {
      expect(inside(box, local)).toBe(true);
    }
  });

  it('keeps the label above the document, also while it rises into place', () => {
    expect(labelEntering.y + labelEntering.height).toBeLessThan(sheet.y);
    expect(lineBox.height).toBeGreaterThan(0);
  });

  it('gives the document room for its title and three two-line rules', () => {
    expect(sheet.height - 2 * sheet.paddingY).toBeGreaterThanOrEqual(LINE_HEIGHT + 3 * 2 * LINE_HEIGHT);
  });
});
