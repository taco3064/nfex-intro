import type { FC } from 'react';
import { interpolateColors, useCurrentFrame } from 'remotion';
import { colors, easings, fonts, fontSizes } from '../../theme';
import type { TextSpan } from './cues';
import { EXIT_FRAMES } from './cues';
import { DocumentLine } from './DocumentLine';

/** Height of one text line of the document, in px. */
export const LINE_HEIGHT = 78;
const ID_WIDTH = 204;

/** A numbered rule. Its id has the accent colour until the next thing arrives. */
export const Rule: FC<{
  readonly id: string;
  readonly span: TextSpan;
  /** The frame where something newer takes over the accent. */
  readonly accentUntil: number;
  /** Widths of the bars that stand in for the two text lines, in px. */
  readonly bars: readonly [number, number];
  readonly text: string;
}> = ({ id, span, accentUntil, bars, text }) => {
  const frame = useCurrentFrame();
  return (
    <DocumentLine
      name={`Rule ${id}`}
      span={span}
      bars={{ id: 132, lines: bars }}
      lineHeight={LINE_HEIGHT}
      idWidth={ID_WIDTH}
    >
      <div style={{ display: 'flex', fontSize: fontSizes.title, lineHeight: `${LINE_HEIGHT}px`, letterSpacing: '-0.03em' }}>
        <div
          style={{
            width: ID_WIDTH,
            fontFamily: fonts.heading,
            fontWeight: 600,
            letterSpacing: '0.04em',
            color: interpolateColors(
              frame,
              [accentUntil, accentUntil + EXIT_FRAMES],
              [colors.accent, colors.secondary],
              { easing: easings.move },
            ),
          }}
        >
          {id}
        </div>
        <div style={{ fontWeight: 500, whiteSpace: 'pre' }}>{text}</div>
      </div>
    </DocumentLine>
  );
};
