import { describe, expect, it } from 'vitest';
import { getContrast } from '../contrast';
import { captionColors, DARKEST_CLAY_BEHIND_HANDS, installColors, stopColors } from './palette';
import { installLineTimings, installRoad } from './timing';

const { plate, badge, end, hand } = installColors;

const pairs: readonly (readonly [name: string, text: string, behind: string])[] = [
  ...Object.entries(captionColors).map(([style, colors]) => [`${style} caption`, colors.text, colors.plate] as const),
  ...Object.entries(stopColors).map(([name, colors]) => [name, colors.text, colors.plate] as const),
  ['step title, note and time', plate.text, plate.plate],
  ['badge', badge.text, badge.plate],
  ['name', end.name, end.plate],
  ['address', end.address, end.plate],
  ['label beside a hand', hand, DARKEST_CLAY_BEHIND_HANDS],
];

describe('the installation film\'s colors', () => {
  it.each(pairs)('give the %s a contrast of at least 4.5:1', (_, text, behind) => {
    expect(getContrast(text, behind)).toBeGreaterThanOrEqual(4.5);
  });

  it('cover every caption and every stop', () => {
    expect(installLineTimings.filter(({ style }) => !captionColors[style])).toEqual([]);
    expect(Object.keys(stopColors)).toEqual(installRoad.stops.map(({ text }) => text));
  });
});
