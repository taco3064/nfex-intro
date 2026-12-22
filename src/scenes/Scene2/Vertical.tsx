import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings, fonts } from '../../theme';
import type { Scene2Cues, TextSpan } from './cues';
import { VERTICAL, VERTICAL_AREA } from './layout';
import { getReveal } from './reveal';
import { Sheet, SHEET_RADIUS } from './Sheet';

const { label, sheet, lineWidth } = VERTICAL;

/** The label above the document. It rises into place from below, into the empty gap. */
const VerticalLabel: FC<{ readonly span: TextSpan; readonly text: string }> = ({ span, text }) => {
  const reveal = getReveal(useCurrentFrame(), span);
  return (
    <Interactive.Div
      name="Label"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: label.y,
        height: label.height,
        fontFamily: fonts.heading,
        fontSize: label.fontSize,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        whiteSpace: 'pre',
        textAlign: 'center',
        opacity: reveal,
        translate: `0px ${(1 - reveal) * VERTICAL.enterOffset}px`,
      }}
    >
      {text}
    </Interactive.Div>
  );
};

/** Runs down from the label to the document, then out along the document's top edge. */
const VerticalConnectingLine: FC<Scene2Cues['line']> = ({ start, end }) => {
  const progress = interpolate(useCurrentFrame(), [start, end], [0, 1], {
    easing: easings.move,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const across = Math.min(1, progress * 2);
  const along = Math.max(0, progress * 2 - 1);
  const from = label.y + label.height + VERTICAL.lineMargin;
  const reach = sheet.y - from;
  const edgeWidth = (sheet.width - 2 * SHEET_RADIUS) * along;
  return (
    <>
      <Interactive.Div
        name="Connecting line"
        style={{
          position: 'absolute',
          left: sheet.x + (sheet.width - lineWidth) / 2,
          top: from,
          width: lineWidth,
          height: reach * across,
          backgroundColor: colors.accent,
        }}
      />
      <Interactive.Div
        name="Document edge"
        style={{
          position: 'absolute',
          left: sheet.x + (sheet.width - edgeWidth) / 2,
          top: sheet.y - lineWidth / 2,
          width: edgeWidth,
          height: lineWidth,
          backgroundColor: colors.accent,
        }}
      />
    </>
  );
};

/** Scene 2 laid out for the tall frame: the label on top, the document below it. */
export const VerticalLayout: FC<{
  readonly cues: Scene2Cues;
  readonly texts: Readonly<Record<'rule1' | 'rule2' | 'rule3' | 'label', string>>;
}> = ({ cues, texts }) => (
  <div style={{ position: 'relative', width: VERTICAL_AREA.width, height: VERTICAL_AREA.height }}>
    <VerticalLabel span={cues.label} text={texts.label} />
    <div style={{ position: 'absolute', left: sheet.x, top: sheet.y }}>
      <Sheet
        cues={cues}
        texts={texts}
        width={sheet.width}
        height={sheet.height}
        padding={`${sheet.paddingY}px ${sheet.paddingX}px`}
      />
    </div>
    <VerticalConnectingLine {...cues.line} />
  </div>
);
