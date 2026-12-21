import type { FC, ReactNode } from 'react';
import { Interactive, useCurrentFrame } from 'remotion';
import { colors } from '../../theme';
import type { TextSpan } from './cues';
import { getReveal } from './reveal';

/**
 * One entry of the document: its text while it is being read, and plain bars
 * otherwise. A single edge sweeps across, with text on its left and bars on
 * its right, so the two never overlap.
 */
export const DocumentLine: FC<{
  readonly name: string;
  readonly span: TextSpan;
  /** What the entry looks like as bars. Each number is a bar's width in px. */
  readonly bars: { readonly id?: number; readonly lines: readonly number[] };
  readonly lineHeight: number;
  /** Width of the column with the rule's id. */
  readonly idWidth?: number;
  readonly children: ReactNode;
}> = ({ name, span, bars, lineHeight, idWidth = 0, children }) => {
  const reveal = getReveal(useCurrentFrame(), span) * 100;
  const bar = (width: number, left: number, line: number) => (
    <div
      key={`${left}-${line}`}
      style={{
        position: 'absolute',
        left,
        top: (line + 0.5) * lineHeight - 14,
        width,
        height: 28,
        borderRadius: 6,
        backgroundColor: colors.borderSubtle,
      }}
    />
  );

  return (
    <Interactive.Div name={name} style={{ position: 'relative', height: bars.lines.length * lineHeight }}>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${reveal}%)` }}>
        {bars.id !== undefined && bar(bars.id, 0, 0)}
        {bars.lines.map((width, line) => bar(width, idWidth, line))}
      </div>
      {/* The negative inset keeps descenders, which reach below the line box. */}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(-12px ${100 - reveal}% -12px 0)` }}>
        {children}
      </div>
    </Interactive.Div>
  );
};
