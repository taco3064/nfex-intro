import type { FC } from 'react';
import { getTextRuns, runFonts } from './text-runs';

/** The line height of the step titles and the labels beside the hands. It puts their words at the height of the reference pictures; 1 would be a pixel lower. */
export const TITLE_LINE_HEIGHT = 1.3;

type WordsProps = {
  /** The words. A line breaks only where they have a line break. */
  readonly text: string;
  /** The font size in pixels. */
  readonly size: number;
  readonly color: string;
  /** The height of a line as a factor on the font size. */
  readonly lineHeight?: number;
};

/** One text of the film in its two fonts, without a plate. It is as wide as its words. */
export const Words: FC<WordsProps> = ({ text, size, color, lineHeight = 1 }) => (
  <div
    style={{
      width: 'max-content',
      color,
      fontFamily: runFonts.other.family,
      fontWeight: runFonts.other.weight,
      fontSize: size,
      lineHeight,
      textAlign: 'center',
      whiteSpace: 'pre',
    }}
  >
    {getTextRuns(text).map((run, index) => run.kind === 'other'
      ? run.text
      // Without a line height of their own, the digits cannot make their line taller than the others.
      : <span key={index} style={{ fontFamily: runFonts.digits.family, fontWeight: runFonts.digits.weight, lineHeight: 0 }}>{run.text}</span>)}
  </div>
);
