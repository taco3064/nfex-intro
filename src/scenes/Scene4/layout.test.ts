import { describe, expect, it } from 'vitest';
import { getScene, inLanguage, LANGUAGES } from '../../storyboard';
import { frames } from '../../theme';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import { getBeats } from './beats';
import { BUBBLE_TAIL, getBubbleSize, landscapeLayout, STOP_RADIUS } from './layout';
import type { Scene4Layout } from './layout';
import { verticalLayout } from './verticalLayout';
import { getCardPosition } from './WorkCard';

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };

const vertical = frames.vertical;

/** The vertical safe area, ending above the caption band. */
const contentBox: Box = {
  left: vertical.safeArea.left,
  top: vertical.safeArea.top,
  right: vertical.width - vertical.safeArea.right,
  bottom: vertical.height - vertical.safeArea.bottom - vertical.captionBandHeight,
};

const isInside = (inner: Box, outer: Box): boolean =>
  inner.left >= outer.left && inner.top >= outer.top && inner.right <= outer.right && inner.bottom <= outer.bottom;

const cardBox = ({ card }: Scene4Layout, x: number, y: number): Box => ({
  left: x - card.width / 2,
  top: y - card.height / 2,
  right: x + card.width / 2,
  bottom: y + card.height / 2,
});

/** The card's centre at each place on the rail: its start and then every stop. */
const railPlaces = (layout: Scene4Layout) => {
  const { rail, card } = layout;
  return [rail.start, ...rail.stops].map(place =>
    rail.axis === 'x' ? { x: place, y: card.track } : { x: card.track, y: place });
};

describe('the vertical layout of scene 4', () => {
  const { bubble, statement, screen, deck, rail } = verticalLayout;
  const bubbleSize = getBubbleSize(bubble.scale);
  const bubbleBox: Box = {
    left: bubble.left,
    top: bubble.top,
    right: bubble.left + bubbleSize.width,
    bottom: bubble.top + bubbleSize.height,
  };
  const screenBox: Box = {
    left: screen.left,
    top: screen.top,
    right: screen.left + screen.width,
    bottom: screen.top + screen.height,
  };
  // The deck overlaps the screen's bottom edge by its outline and is 30 px tall.
  const deckBox: Box = {
    left: deck.left,
    top: screen.top + screen.height - 4,
    right: deck.left + deck.width,
    bottom: screen.top + screen.height - 4 + 30,
  };

  it('keeps the bubble and its tail inside the safe area and above the screen', () => {
    expect(isInside({ ...bubbleBox, bottom: bubbleBox.bottom + BUBBLE_TAIL }, contentBox)).toBe(true);
    expect(bubbleBox.bottom + BUBBLE_TAIL).toBeLessThan(screen.top);
  });

  it('lets the statement wrap inside the safe area\'s width', () => {
    expect(statement.width).toBeDefined();
    expect(statement.left).toBeGreaterThanOrEqual(contentBox.left);
    expect(statement.top).toBeGreaterThanOrEqual(contentBox.top);
    expect(statement.left + (statement.width ?? Infinity)).toBeLessThanOrEqual(contentBox.right);
  });

  it('keeps the laptop inside the safe area, above the caption band', () => {
    expect(isInside(screenBox, contentBox)).toBe(true);
    expect(isInside(deckBox, contentBox)).toBe(true);
  });

  it('runs the rail down the screen with room between the stops', () => {
    expect(rail.axis).toBe('y');
    expect(rail.cross - STOP_RADIUS).toBeGreaterThan(screen.left);
    [rail.start, ...rail.stops].slice(1).forEach((stop, index, stops) => {
      const previous = index === 0 ? rail.start : stops[index - 1];
      expect(stop).toBeGreaterThan(previous);
    });
    rail.stops.slice(1).forEach((stop, index) => {
      expect(stop - rail.stops[index]).toBeGreaterThanOrEqual(2 * STOP_RADIUS + 20);
    });
    expect(rail.stops[rail.stops.length - 1] + STOP_RADIUS).toBeLessThan(screenBox.bottom);
  });

  it('hides the waiting card wholly behind the bubble', () => {
    expect(verticalLayout.cardUnderBubble).toBe(true);
    const { x, y } = verticalLayout.card.waiting;
    expect(isInside(cardBox(verticalLayout, x, y), bubbleBox)).toBe(true);
  });

  it('keeps the card inside the screen, clear of the stops, at every place on the rail', () => {
    for (const { x, y } of railPlaces(verticalLayout)) {
      const box = cardBox(verticalLayout, x, y);
      expect(isInside(box, screenBox)).toBe(true);
      expect(isInside(box, contentBox)).toBe(true);
      expect(box.left).toBeGreaterThan(rail.cross + STOP_RADIUS);
    }
  });
});

describe.each(LANGUAGES)('the card\'s path in %s', (language) => {
  const scene = inLanguage(getScene('Scene4'), language);
  const beats = getBeats(getSentenceTimings(scene), getSceneFrames(scene));

  describe.each<[string, Scene4Layout]>([
    ['landscape', landscapeLayout],
    ['vertical', verticalLayout],
  ])('%s', (_, layout) => {
    it('starts where the card waits', () => {
      expect(getCardPosition(0, beats, layout)).toEqual(layout.card.waiting);
    });

    it('reaches the rail\'s start before the first move and each stop at the end of its move', () => {
      const [start, ...stops] = railPlaces(layout);
      expect(getCardPosition(beats.moves[0][0], beats, layout)).toEqual(start);
      beats.moves.forEach(([, end], index) => {
        expect(getCardPosition(end, beats, layout)).toEqual(stops[index]);
      });
    });
  });
});
