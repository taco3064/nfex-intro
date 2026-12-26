import type { FC, ReactNode } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import { fonts } from '../theme';
import { column } from './layout';
import { go, rise } from './motion';
import { menuColors, stageColors } from './palette';

type HeadingProps = {
  readonly language: Language;
  readonly text: string;
  /** The frame it starts to come in. */
  readonly start?: number;
  readonly duration?: number;
  readonly color?: string;
  readonly letterSpacing?: number;
};

/** A part's heading, at the top of the safe area. Latin letters run wider, so English is set a little smaller. */
export const Heading: FC<HeadingProps> = ({
  language,
  text,
  start = 0,
  duration = 12,
  color = menuColors.text,
  letterSpacing = language === 'en' ? -2 : 0,
}) => (
  <div
    style={{
      position: 'absolute',
      ...column,
      fontFamily: fonts.heading,
      fontWeight: 800,
      fontSize: language === 'en' ? 80 : 86,
      lineHeight: 1.16,
      letterSpacing,
      color,
      whiteSpace: 'pre-line',
      ...rise(go(useCurrentFrame(), start, duration), 30),
    }}
  >
    {text}
  </div>
);

/** The small label under a heading that says what is made up for the film. */
export const Note: FC<{ readonly fontSize?: number; readonly fontWeight?: number; readonly children: ReactNode }> = ({
  fontSize = 30,
  fontWeight = 500,
  children,
}) => (
  <div style={{ position: 'absolute', left: column.left, top: 500, fontSize, fontWeight, color: stageColors.note }}>
    {children}
  </div>
);
