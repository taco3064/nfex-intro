import type { FC } from 'react';
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors } from '../../theme';
import { LOOP_CLOSE_FRAMES } from './beats';
import type { Beats } from './beats';
import { DrawnPath, Person } from './glyphs';
import type { Layout } from './layout';
import { progress } from './motion';

const LOOP_WIDTH = 10;

/** The return arrow's stroke and its arrowhead, which stops just short of the owner's ring. */
const arrowPaths = ({ arrow, card, owner }: Layout): { readonly line: string; readonly head: string } => {
  if (arrow === 'left') {
    const tipX = owner.x + owner.radius + 16;
    return {
      line: `M ${card.left} ${owner.y} H ${tipX + 6}`,
      head: `M ${tipX + 30} ${owner.y - 28} L ${tipX} ${owner.y} L ${tipX + 30} ${owner.y + 28}`,
    };
  }
  const tipY = owner.y + owner.radius + 16;
  return {
    line: `M ${owner.x} ${card.top} V ${tipY - 6}`,
    head: `M ${owner.x - 28} ${tipY + 30} L ${owner.x} ${tipY} L ${owner.x + 28} ${tipY + 30}`,
  };
};

/** The way back: failed stop to card, card to owner, owner up to the line's start. */
export const ReturnLoop: FC<{ readonly beats: Beats; readonly layout: Layout }> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { frame: size, card, owner, startX, e2eX, lineY, stopRadius } = layout;
  const ownerTop = owner.y - owner.radius;
  const startBottom = lineY + stopRadius;
  const returnArrow = arrowPaths(layout);

  const arrow = progress(frame, beats.arrowStart, beats.ownerReached, 'move');
  const arrowhead = progress(frame, beats.ownerReached - 5, beats.ownerReached + 5, 'enter');
  const reached = progress(frame, beats.ownerReached, beats.ownerReached + 10, 'enter');
  const relaxed = progress(frame, beats.ownerReached + 6, beats.ownerReached + 18, 'move');
  const fix = progress(frame, beats.ownerReached + 4, beats.greenStart, 'move');
  const closed = progress(frame, beats.loopClosed, beats.loopClosed + LOOP_CLOSE_FRAMES, 'move');
  const color = interpolateColors(closed, [0, 1], [colors.accent, colors.success]);

  return (
    <AbsoluteFill>
      <svg height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} width={size.width}>
        <DrawnPath
          color={color}
          d={`M ${e2eX} ${lineY + stopRadius} V ${card.top}`}
          drawn={progress(frame, beats.cardIn, beats.cardIn + 10, 'enter')}
          width={LOOP_WIDTH}
        />
        <DrawnPath
          color={color}
          d={returnArrow.line}
          drawn={arrow}
          width={LOOP_WIDTH}
        />
        <path
          d={returnArrow.head}
          fill="none"
          opacity={arrowhead}
          stroke={color}
          strokeWidth={LOOP_WIDTH}
        />

        <path
          d={`M ${startX} ${ownerTop} V ${startBottom}`}
          stroke={colors.borderSubtle}
          strokeWidth={LOOP_WIDTH}
        />
        <DrawnPath
          color={color}
          d={`M ${startX} ${ownerTop} V ${startBottom}`}
          drawn={fix}
          width={LOOP_WIDTH}
        />
        {fix > 0 && fix < 1 && (
          <circle
            cx={startX}
            cy={interpolate(fix, [0, 1], [ownerTop, startBottom])}
            fill={colors.accent}
            r={18}
          />
        )}

        <g transform={`translate(${owner.x} ${owner.y}) scale(${1 + 0.14 * (reached - relaxed)})`}>
          <circle
            fill={colors.surface}
            r={owner.radius - 3}
            stroke={interpolateColors(reached, [0, 1], [colors.border, color])}
            strokeWidth={6}
          />
          <Person color={colors.text} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
