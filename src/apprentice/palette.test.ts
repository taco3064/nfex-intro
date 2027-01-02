import { describe, expect, it } from 'vitest';
import { getContrast } from '../contrast';
import { apprenticeColors, captionColors, darkestPaper, titleColors } from './palette';
import { apprenticeScrolls } from './timing';

const { counter, badge, endTitle, endName, scroll } = apprenticeColors;

const pairs: readonly (readonly [name: string, text: string, behind: string])[] = [
  ...Object.entries(captionColors).map(([style, colors]) => [`${style} caption`, colors.text, colors.plate] as const),
  ...Object.entries(titleColors).flatMap(([style, colors]) => [
    [`${style} title`, colors.text, colors.plate] as const,
    [`number of a ${style} title`, colors.plate, badge] as const,
  ]),
  ['counter', counter.text, counter.plate],
  ['end title', endTitle.text, endTitle.plate],
  ['name', endName.name, endName.plate],
  ['address', endName.address, endName.plate],
  ...Object.entries(darkestPaper).flatMap(([shot, { heading, lines, conflict, shadow }]) => [
    [`heading on the ${shot} scroll`, scroll.heading, heading] as const,
    ...(lines
      ? [[`lines on the ${shot} scroll`, scroll.line, lines] as const, [`bullets on the ${shot} scroll`, scroll.bullet, lines] as const]
      : []),
    ...(conflict ? [[`lines in conflict on the ${shot} scroll`, scroll.conflict, conflict] as const] : []),
    ...(shadow ? [[`words in the shadow on the ${shot} scroll`, scroll.line, shadow] as const] : []),
  ]),
];

describe('the sorcerer\'s apprentice film\'s colors', () => {
  it.each(pairs)('give the %s a contrast of at least 4.5:1', (_, text, behind) => {
    expect(getContrast(text, behind)).toBeGreaterThanOrEqual(4.5);
  });

  it('have the paper behind the lines of every scroll that has lines, and behind those in conflict', () => {
    for (const { shot, lines, conflict } of apprenticeScrolls) {
      expect(darkestPaper[shot].lines !== null, shot).toBe(lines.length > 0);
      expect(darkestPaper[shot].conflict !== undefined, shot).toBe(conflict !== undefined);
    }
  });
});
