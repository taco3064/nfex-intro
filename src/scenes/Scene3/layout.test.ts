import { describe, expect, it } from 'vitest';
import { LANGUAGES } from '../../storyboard';
import { frames, safeArea } from '../../theme';
import { BUBBLE_PADDING, CARD, FIRST_CARD, layouts, REPLY, REQUEST, SCREENSHOT, STEP } from './layout';
import type { Box } from './layout';

/** How far a chat bubble's tail sticks out beside its box. */
const TAIL = 26;

/** The arrows stop this far short of the next card. */
const ARROW_GAP = 8;

const vertical = frames.vertical;
const layout = layouts.vertical;

/** The part of the tall frame a scene may draw in: the safe area, minus the caption band at its bottom. */
const content = {
  left: vertical.safeArea.left,
  top: vertical.safeArea.top,
  right: vertical.width - vertical.safeArea.right,
  bottom: vertical.height - vertical.safeArea.bottom - vertical.captionBandHeight,
};

type Edges = { left: number; top: number; right: number; bottom: number };

const edges = ({ x, y, width, height }: Box): Edges => ({ left: x, top: y, right: x + width, bottom: y + height });

const card = (point: { x: number; y: number }): Edges => edges({ ...point, ...CARD });

const expectInside = (inner: Edges, outer: Edges): void => {
  expect(inner.left).toBeGreaterThanOrEqual(outer.left);
  expect(inner.top).toBeGreaterThanOrEqual(outer.top);
  expect(inner.right).toBeLessThanOrEqual(outer.right);
  expect(inner.bottom).toBeLessThanOrEqual(outer.bottom);
};

const finalCards = [0, 1, 2].map(index => card({
  x: layout.firstCard.top.x + index * layout.step.x,
  y: layout.firstCard.top.y + index * layout.step.y,
}));

describe('the vertical layout of scene 3', () => {
  it('uses the vertical safe area above the caption band', () => {
    expect(content).toEqual({ left: 65, top: 288, right: 950, bottom: 1184 });
  });

  it.each(LANGUAGES)('keeps the %s request bubble and its tail inside the content area', (language) => {
    const right = vertical.width - layout.request.right;
    expectInside({
      left: right - REQUEST.width[language],
      top: layout.request.top,
      right: right + TAIL,
      bottom: layout.request.top + REQUEST.height,
    }, content);
  });

  it.each(['typing', 'screenshot', 'plan'] as const)('keeps the %s reply bubble and its tail inside the content area', (key) => {
    const box = edges(layout.reply[key]);
    expectInside({ ...box, left: box.left - TAIL }, content);
  });

  it.each(['hidden', 'beside', 'top'] as const)('keeps card #41 inside the content area when %s', (key) => {
    expectInside(card(layout.firstCard[key]), content);
  });

  it('keeps all three cards of the plan inside the content area and inside the grown reply bubble', () => {
    for (const box of finalCards) {
      expectInside(box, content);
      expectInside(box, edges(layout.reply.plan));
    }
  });

  it('stacks the cards in one column without overlap, with room for an arrow between them', () => {
    expect(layout.step.x).toBe(0);
    expect(layout.step.y - CARD.height).toBeGreaterThan(ARROW_GAP + 40);
  });

  it('keeps both arrows inside the content area', () => {
    expect(layout.arrow).toBe('straight');
    for (const index of [0, 1]) {
      expectInside({
        left: finalCards[index].left,
        top: finalCards[index].bottom,
        right: finalCards[index].right,
        bottom: finalCards[index + 1].top - ARROW_GAP,
      }, content);
    }
  });

  it('hides card #41 wholly behind the screenshot bubble before it slides out', () => {
    expectInside(card(layout.firstCard.hidden), edges(layout.reply.screenshot));
  });

  it('lets card #41 wait below the screenshot bubble, not over it', () => {
    expect(card(layout.firstCard.beside).top).toBeGreaterThan(edges(layout.reply.screenshot).bottom);
  });

  it('frames the screenshot in its bubble and keeps the landscape crop', () => {
    expect(layout.reply.screenshot.width).toBe(layout.screenshot.width + 2 * BUBBLE_PADDING);
    expect(layout.reply.screenshot.height).toBe(layout.screenshot.height + 2 * BUBBLE_PADDING);
    const croppedHeight = SCREENSHOT.height * layout.screenshot.width / SCREENSHOT.width;
    expect(Math.abs(layout.screenshot.height - croppedHeight)).toBeLessThanOrEqual(1);
  });
});

describe('the landscape layout of scene 3', () => {
  it('keeps the values the landscape scene has always used', () => {
    expect(layouts.landscape).toEqual({
      request: { right: safeArea.horizontal, top: 90 },
      screenshot: SCREENSHOT,
      reply: REPLY,
      firstCard: FIRST_CARD,
      step: STEP,
      arrow: 'corner',
    });
    expect(layouts.landscape.request.right).toBe(96);
    expect(SCREENSHOT).toEqual({ width: 840, height: 375 });
    expect(STEP).toEqual({ x: 368, y: 230 });
    expect(FIRST_CARD).toEqual({
      hidden: { x: 116, y: 394 },
      beside: { x: 1000, y: 394 },
      top: { x: 180, y: 130 },
    });
    expect(REPLY).toEqual({
      typing: { x: 96, y: 280, width: 190, height: 110 },
      screenshot: { x: 96, y: 280, width: 864, height: 399 },
      plan: { x: 96, y: 80, width: 1728, height: 730 },
    });
  });
});
