import { describe, expect, it } from 'vitest';
import { colors } from '../theme';
import { dayColors, endColors, nightColors, pressColors, sharedColors } from './palette';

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

describe('upgrade horror Short colors', () => {
  it.each([
    ['warning', pressColors.warning, sharedColors.dark],
    ['button', pressColors.buttonText, pressColors.button],
    ['rewind label', dayColors.rewindText, dayColors.rewindLabel],
    ['news heading', dayColors.newsHeading, dayColors.news],
    ['news time', dayColors.newsTime, dayColors.news],
    ['news sign', dayColors.newsSign, sharedColors.alert],
    ['number of holes', dayColors.newsHoles, dayColors.news],
    ['severity', dayColors.newsSeverity, dayColors.news],
    ['boss\'s bubble', dayColors.bubbleText, dayColors.bubble],
    ['clock', nightColors.clock, nightColors.ceiling],
    ['caption at night', nightColors.caption, nightColors.ceiling],
    ['error on the back wall', nightColors.error, nightColors.backWall],
    ['AI\'s bubble', nightColors.aiBubbleText, nightColors.aiBubble],
    ['engineer\'s bubble', nightColors.engineerBubbleText, nightColors.engineerBubble],
    ['first end line', endColors.firstLine, endColors.background],
    ['second end line', endColors.secondLine, endColors.background],
    ['proof line', endColors.proof, endColors.background],
    ['address', endColors.address, endColors.background],
    ['notification sign', endColors.notificationSign, sharedColors.alert],
    ['notification', endColors.notificationText, endColors.notification],
  ])('give the %s a contrast of at least 4.5:1', (_, text, background) => {
    expect(getContrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it('end on the background of the theme', () => {
    expect(endColors.background).toBe(colors.background);
  });
});
