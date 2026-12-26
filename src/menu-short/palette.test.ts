import { describe, expect, it } from 'vitest';
import { categoryColors, menuColors, stageColors } from './palette';

const getLuminance = (color: string): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(color.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

/** The WCAG contrast ratio of two opaque colors. */
const getContrast = (first: string, second: string): number => {
  const [dark, light] = [getLuminance(first), getLuminance(second)].sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
};

describe('menu case Short colors', () => {
  it.each([
    ['heading', menuColors.text, stageColors.background],
    ['label', stageColors.note, stageColors.background],
    ['dish counter', stageColors.counter, stageColors.background],
    ['chat text', menuColors.text, stageColors.card],
    ['chat bubble', menuColors.text, stageColors.bubble],
    ['running status', menuColors.soft, stageColors.card],
    ['finished status', stageColors.success, stageColors.card],
    ['font and corner tags', menuColors.page, menuColors.main],
    ...categoryColors.map(color => [`badge ${color}`, stageColors.onStrong, color]),
  ])('give the %s a contrast of at least 4.5:1', (_, text, background) => {
    expect(getContrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('keep the menu\'s own values in the four swatches', () => {
    const { main, text, page, accent } = menuColors;
    expect([main, text, page, accent]).toEqual(['#AC4428', '#37281E', '#FFF7EA', '#F6E1C8']);
  });
});
