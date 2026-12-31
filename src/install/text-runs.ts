import type { Font } from '../load-font';
import { fonts } from '../theme';

/** Digits have a font of their own in this film; every other character is in the heading font. */
export type RunKind = 'digits' | 'other';

export const runFonts: Readonly<Record<RunKind, Font>> = {
  digits: { family: fonts.body, weight: 800 },
  other: { family: fonts.heading, weight: 800 },
};

export type TextRun = {
  readonly kind: RunKind;
  readonly text: string;
};

/** Splits a text into parts that each have one font. Together they are the whole text. */
export const getTextRuns = (text: string): readonly TextRun[] =>
  (text.match(/[0-9]+|[^0-9]+/g) ?? []).map(run => ({ kind: /[0-9]/.test(run) ? 'digits' : 'other', text: run }));
