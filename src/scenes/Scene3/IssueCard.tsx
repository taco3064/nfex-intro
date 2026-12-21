import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings, fontSizes } from '../../theme';
import type { Beat } from './beats';
import { CARD } from './layout';

/** How long the accent edge takes to come up and to fade. */
const EDGE_IN = 4;
const EDGE_OUT = 8;

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const edgeOpacity = (frame: number, { start, end }: Beat): number =>
  frame < end
    ? interpolate(frame, [start, start + EDGE_IN], [0, 1], { ...clamp, easing: easings.enter })
    : interpolate(frame, [end, end + EDGE_OUT], [1, 0], { ...clamp, easing: easings.move });

/** An open Issue: a ring with a dot. */
const IssueIcon: FC = () => (
  <svg width={40} height={40} viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
    <circle cx={20} cy={20} r={16} fill="none" stroke={colors.secondary} strokeWidth={4} />
    <circle cx={20} cy={20} r={5} fill={colors.secondary} />
  </svg>
);

/** One Issue of the plan. The Blocked by line and the checkbox have their space from the start. */
export const IssueCard: FC<{
  readonly number: number;
  readonly title: string;
  readonly x: number;
  readonly y: number;
  readonly zIndex: number;
  /** While the narration is about this card, its edge carries the accent colour. */
  readonly highlights: readonly Beat[];
  readonly checkbox: Beat;
  readonly blockedBy?: { readonly number: number; readonly appears: Beat };
}> = ({ number, title, x, y, zIndex, highlights, checkbox, blockedBy }) => {
  const frame = useCurrentFrame();

  return (
    <Interactive.Div
      name={`Issue #${number}`}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        translate: `${x}px ${y}px`,
        zIndex,
        boxSizing: 'border-box',
        width: CARD.width,
        height: CARD.height,
        padding: '30px 28px',
        borderRadius: 20,
        border: `3px solid ${colors.borderSubtle}`,
        backgroundColor: colors.raised,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -3,
          borderRadius: 20,
          border: `4px solid ${colors.accent}`,
          opacity: Math.max(...highlights.map(highlight => edgeOpacity(frame, highlight))),
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, height: 44 }}>
        <IssueIcon />
        <div style={{ fontSize: fontSizes.label, fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1, whiteSpace: 'nowrap' }}>
          <span style={{ color: colors.secondary, fontVariantNumeric: 'tabular-nums' }}>{`#${number}`}</span>
          {` ${title}`}
        </div>
      </div>
      {blockedBy && (
        <Interactive.Div
          name={`Blocked by #${blockedBy.number}`}
          style={{
            position: 'absolute',
            left: 84,
            bottom: 28,
            color: colors.secondary,
            fontSize: fontSizes.note,
            lineHeight: '36px',
            opacity: interpolate(frame, [blockedBy.appears.start, blockedBy.appears.end], [0, 1], {
              ...clamp,
              easing: easings.enter,
            }),
          }}
        >
          {`Blocked by #${blockedBy.number}`}
        </Interactive.Div>
      )}
      <svg
        width={36}
        height={36}
        style={{ position: 'absolute', right: 28, bottom: 28, visibility: frame > checkbox.start ? 'visible' : 'hidden' }}
      >
        <rect
          x={2}
          y={2}
          width={32}
          height={32}
          rx={8}
          fill="none"
          stroke={colors.secondary}
          strokeWidth={4}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={interpolate(frame, [checkbox.start, checkbox.end], [1, 0], {
            ...clamp,
            easing: easings.move,
          })}
        />
      </svg>
    </Interactive.Div>
  );
};
