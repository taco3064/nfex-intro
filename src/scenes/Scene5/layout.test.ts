import { describe, expect, it } from 'vitest';
import { fontSizes, frames } from '../../theme';
import { layouts } from './layout';

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };

const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const around = (x: number, y: number, radius: number): Box =>
  ({ left: x - radius, top: y - radius, right: x + radius, bottom: y + radius });

describe('scene 5 landscape layout', () => {
  it('keeps the positions the landscape scene was drawn with', () => {
    expect(layouts.landscape).toEqual({
      frame: { width: 1920, height: 1080 },
      lineY: 350,
      stopRadius: 60,
      labelTop: 206,
      labelWidth: 268,
      startX: 230,
      testX: 690,
      deployX: 1150,
      e2eX: 1610,
      owner: { x: 230, y: 640, radius: 60 },
      card: { left: 990, top: 530, width: 780, height: 220 },
      arrow: 'left',
    });
  });
});

describe('scene 5 vertical layout', () => {
  const layout = layouts.vertical;
  const { width, height, safeArea, captionBandHeight } = frames.vertical;
  const safe: Box = {
    left: safeArea.left,
    top: safeArea.top,
    right: width - safeArea.right,
    bottom: height - safeArea.bottom - captionBandHeight,
  };
  const { lineY, stopRadius, labelTop, labelWidth, owner, card } = layout;
  const stopXs = [layout.startX, layout.testX, layout.deployX, layout.e2eX];

  const labels = stopXs.map(x => ({
    left: x - labelWidth / 2,
    top: labelTop,
    right: x + labelWidth / 2,
    bottom: labelTop + 1.2 * fontSizes.label,
  }));
  const stops = stopXs.map(x => around(x, lineY, stopRadius));
  // The owner grows by up to 14% when the arrow reaches it.
  const ownerBox = around(owner.x, owner.y, owner.radius * 1.14);
  const cardBox = { left: card.left, top: card.top, right: card.left + card.width, bottom: card.top + card.height };
  // The arrowhead points up from below the owner; its arms reach 28 px across and 30 px down.
  const tipY = owner.y + owner.radius + 16;
  const arrowhead = { left: owner.x - 28, top: tipY, right: owner.x + 28, bottom: tipY + 30 };

  it('is the size of the vertical frame and has the arrow rise into the owner', () => {
    expect(layout.frame).toEqual({ width, height });
    expect(layout.arrow).toBe('up');
  });

  it('keeps every label, stop, the owner, the card and the arrowhead inside the safe area, above the caption band', () => {
    for (const box of [...labels, ...stops, ownerBox, cardBox, arrowhead]) {
      expect(box.left).toBeGreaterThanOrEqual(safe.left);
      expect(box.top).toBeGreaterThanOrEqual(safe.top);
      expect(box.right).toBeLessThanOrEqual(safe.right);
      expect(box.bottom).toBeLessThanOrEqual(safe.bottom);
    }
  });

  it('lets no two parts overlap', () => {
    labels.slice(1).forEach((label, index) => expect(overlaps(labels[index], label)).toBe(false));
    for (const label of labels) {
      for (const stop of stops) {
        expect(overlaps(label, stop)).toBe(false);
      }
    }
    for (const stop of stops) {
      expect(overlaps(stop, ownerBox)).toBe(false);
    }
    expect(overlaps(ownerBox, cardBox)).toBe(false);
    expect(overlaps(ownerBox, arrowhead)).toBe(false);
    expect(overlaps(arrowhead, cardBox)).toBe(false);
  });

  it('closes the loop: e2e drops onto the card, the arrow rises from it to the owner, the owner sits under the start', () => {
    expect(owner.x).toBe(layout.startX);
    expect(owner.y).toBeGreaterThan(lineY);
    expect(card.top).toBeGreaterThan(owner.y);
    for (const x of [layout.e2eX, owner.x]) {
      expect(x).toBeGreaterThan(cardBox.left);
      expect(x).toBeLessThan(cardBox.right);
    }
  });

  it('spaces the stops evenly in reading order', () => {
    const gaps = stopXs.slice(1).map((x, index) => x - stopXs[index]);
    expect(gaps[0]).toBeGreaterThan(0);
    gaps.forEach(gap => expect(gap).toBe(gaps[0]));
  });
});
