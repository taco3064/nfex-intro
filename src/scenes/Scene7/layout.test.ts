import { describe, expect, it } from 'vitest';
import { getScene, inLanguage, LANGUAGES } from '../../storyboard';
import { fontSizes, frames, safeArea } from '../../theme';
import { LINE_HEIGHT, layouts, MAP_BOUNDS, STATEMENT_LINES } from './layout';
import type { Box } from './layout';

const ADDRESS = 'taco3064.github.io/gh-nibfin';

/**
 * A generous upper bound on the address's width: 0.6 em per character. In the rendered still
 * DM Sans drew it at about 0.47 em per character.
 */
const ADDRESS_EM_PER_CHARACTER = 0.6;

describe('scene 7 landscape layout', () => {
  it('keeps the positions and sizes the landscape scene has always had', () => {
    expect(layouts.landscape).toEqual({
      logo: { left: safeArea.horizontal, top: 150, size: 260 },
      statement: { left: safeArea.horizontal, top: 474, fontSize: fontSizes.title },
      website: { left: safeArea.horizontal, top: 692, fontSize: fontSizes.title },
      map: null,
    });
  });
});

describe('scene 7 vertical layout', () => {
  const { width, height, safeArea: inset, captionBandHeight } = frames.vertical;
  const { logo, statement, website, map } = layouts.vertical;

  const boxes: Record<string, Box> = {
    logo: { left: logo.left, top: logo.top, width: logo.size, height: logo.size },
    map: map!,
    statement: {
      left: statement.left,
      top: statement.top,
      width: statement.maxWidth!,
      height: statement.height!,
    },
    website: {
      left: website.left,
      top: website.top,
      width: ADDRESS.length * ADDRESS_EM_PER_CHARACTER * website.fontSize,
      height: LINE_HEIGHT * website.fontSize,
    },
  };

  it.each(Object.entries(boxes))('keeps the %s inside the safe area and above the caption band', (_, box) => {
    expect(box.left).toBeGreaterThanOrEqual(inset.left);
    expect(box.top).toBeGreaterThanOrEqual(inset.top);
    expect(box.left + box.width).toBeLessThanOrEqual(width - inset.right);
    expect(box.top + box.height).toBeLessThanOrEqual(height - inset.bottom - captionBandHeight);
  });

  it('lets no two elements overlap', () => {
    const entries = Object.values(boxes);
    entries.forEach((a, i) => entries.slice(i + 1).forEach((b) => {
      const apart = a.left + a.width <= b.left || b.left + b.width <= a.left
        || a.top + a.height <= b.top || b.top + b.height <= a.top;
      expect(apart).toBe(true);
    }));
  });

  it('gives the statement room for its whole line budget', () => {
    expect(statement.height).toBe(STATEMENT_LINES * LINE_HEIGHT * statement.fontSize);
  });

  it('fits the project map into its box without stretching it', () => {
    expect(map!.width / map!.height).toBeCloseTo(MAP_BOUNDS.width / MAP_BOUNDS.height, 2);
  });

  it('keeps the address on one line at one of the film\'s text sizes', () => {
    expect(website.maxWidth).toBeUndefined();
    expect(Object.values(fontSizes)).toContain(website.fontSize);
  });

  it.each(LANGUAGES)('leaves room for every line the %s statement breaks itself', (language) => {
    const { statement: text } = inLanguage(getScene('Scene7'), language).texts;
    expect(text.split('\n').length).toBeLessThanOrEqual(STATEMENT_LINES);
  });
});
