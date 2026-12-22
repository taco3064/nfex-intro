import { describe, expect, it } from 'vitest';
import { fontSizes, frames, safeArea } from '../../theme';
import { heights, LABEL_INSET, LABEL_OVERHANG, LABEL_TRAVEL, TAIL_HEIGHT } from './ChatBubble';
import { layouts } from './layout';
import { STATEMENT_TRAVEL } from './index';
import { personReach } from './Person';
import { MARKER_RADIUS } from './WorkLine';

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };

/** The pending label is about this wide: "pending" at label size, its padding and its outline. */
const LABEL_WIDTH = 200;
/** The statement wraps onto two lines in the tall frame, at title size and a line height of 1. */
const STATEMENT_LINES = 2;

const vertical = frames.vertical;
const layout = layouts.vertical;

/** Where scene content may sit in the tall frame: inside the safe area and above the caption band. */
const contentBox: Box = {
  left: vertical.safeArea.left,
  top: vertical.safeArea.top,
  right: vertical.width - vertical.safeArea.right,
  bottom: vertical.height - vertical.safeArea.bottom - vertical.captionBandHeight,
};

const { statement, bubble, person, connector, workLine } = layout;

const parts: Readonly<Record<string, Box>> = {
  // From its place down to where it starts its entrance.
  'statement': {
    left: statement.left,
    top: statement.top,
    right: statement.left + (statement.width ?? Infinity),
    bottom: statement.top + STATEMENT_LINES * fontSizes.title + STATEMENT_TRAVEL,
  },
  'person': {
    left: person.x - personReach(person.scale).x,
    top: person.y - personReach(person.scale).y,
    right: person.x + personReach(person.scale).x,
    bottom: person.y + personReach(person.scale).y,
  },
  'work line': {
    left: workLine.from,
    top: workLine.y - MARKER_RADIUS,
    right: workLine.to,
    bottom: workLine.y + MARKER_RADIUS,
  },
  // From the label at the top of its travel down to the tip of the tail with the answer open.
  'bubble': {
    left: bubble.x,
    top: bubble.y - (LABEL_OVERHANG + LABEL_TRAVEL) * bubble.scale,
    right: bubble.x + bubble.width * bubble.scale,
    bottom: bubble.y + (heights.answer + TAIL_HEIGHT) * bubble.scale,
  },
};

const overlaps = (a: Box, b: Box): boolean =>
  a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

describe('scene 6 in the tall frame', () => {
  it.each(Object.entries(parts))('keeps the %s inside the safe area, above the caption band', (_, box) => {
    expect(box.left).toBeGreaterThanOrEqual(contentBox.left);
    expect(box.right).toBeLessThanOrEqual(contentBox.right);
    expect(box.top).toBeGreaterThanOrEqual(contentBox.top);
    expect(box.bottom).toBeLessThanOrEqual(contentBox.bottom);
  });

  it('keeps every part clear of the others', () => {
    const entries = Object.entries(parts);
    for (const [index, [name, box]] of entries.entries()) {
      for (const [otherName, other] of entries.slice(index + 1)) {
        expect(overlaps(box, other), `${name} and ${otherName}`).toBe(false);
      }
    }
  });

  it('stacks the statement, the person row and the bubble from top to bottom', () => {
    expect(parts['statement'].bottom).toBeLessThanOrEqual(Math.min(parts['person'].top, parts['work line'].top));
    expect(Math.max(parts['person'].bottom, parts['work line'].bottom)).toBeLessThanOrEqual(parts['bubble'].top);
  });

  it('runs the line from the bubble\'s top edge up to the person, left of the label', () => {
    expect(connector.from.y).toBe(bubble.y);
    expect(connector.to.y).toBeGreaterThanOrEqual(parts['person'].bottom);
    expect(connector.to.y).toBeLessThan(connector.from.y);
    expect(connector.from.x).toBe(connector.to.x);
    expect(connector.from.x).toBeGreaterThan(bubble.x);
    const labelLeft = bubble.x + (bubble.width - LABEL_INSET - LABEL_WIDTH) * bubble.scale;
    expect(connector.from.x).toBeLessThan(labelLeft);
  });

  it('wraps the statement inside the safe width', () => {
    expect(statement.width).not.toBeNull();
  });
});

describe('scene 6 in the landscape frame', () => {
  it('keeps its side-by-side layout', () => {
    expect(layouts.landscape).toEqual({
      canvas: { width: 1920, height: 1080 },
      statement: { left: safeArea.horizontal, top: 80, width: null },
      bubble: { x: 96, y: 222, width: 928, scale: 1 },
      connector: { from: { x: 1024, y: 538 }, to: { x: 1340, y: 538 } },
      person: { x: 1424, y: 538, scale: 1 },
      workLine: { from: 96, stop: 960, to: 1824, y: 800 },
    });
  });
});
