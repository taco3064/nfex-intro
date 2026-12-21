import type { FC } from 'react';
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors } from '../../theme';
import { LOOP_CLOSE_FRAMES } from './beats';
import type { Beats } from './beats';
import { DrawnPath, Person } from './glyphs';
import { CARD, E2E_X, LINE_Y, LOOP_Y, OWNER_RADIUS, START_X, STOP_RADIUS } from './layout';
import { progress } from './motion';

const LOOP_WIDTH = 10;
const ARROW_TIP_X = START_X + OWNER_RADIUS + 16;
const OWNER_TOP = LOOP_Y - OWNER_RADIUS;
const START_BOTTOM = LINE_Y + STOP_RADIUS;

/** The way back: failed stop to card, card to owner, owner up to the line's start. */
export const ReturnLoop: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();

  const arrow = progress(frame, beats.arrowStart, beats.ownerReached, 'move');
  const arrowhead = progress(frame, beats.ownerReached - 5, beats.ownerReached + 5, 'enter');
  const reached = progress(frame, beats.ownerReached, beats.ownerReached + 10, 'enter');
  const relaxed = progress(frame, beats.ownerReached + 6, beats.ownerReached + 18, 'move');
  const fix = progress(frame, beats.ownerReached + 4, beats.greenStart, 'move');
  const closed = progress(frame, beats.loopClosed, beats.loopClosed + LOOP_CLOSE_FRAMES, 'move');
  const color = interpolateColors(closed, [0, 1], [colors.accent, colors.success]);

  return (
    <AbsoluteFill>
      <svg height={1080} viewBox="0 0 1920 1080" width={1920}>
        <DrawnPath
          color={color}
          d={`M ${E2E_X} ${LINE_Y + STOP_RADIUS} V ${CARD.top}`}
          drawn={progress(frame, beats.cardIn, beats.cardIn + 10, 'enter')}
          width={LOOP_WIDTH}
        />
        <DrawnPath
          color={color}
          d={`M ${CARD.left} ${LOOP_Y} H ${ARROW_TIP_X + 6}`}
          drawn={arrow}
          width={LOOP_WIDTH}
        />
        <path
          d={`M ${ARROW_TIP_X + 30} ${LOOP_Y - 28} L ${ARROW_TIP_X} ${LOOP_Y} L ${ARROW_TIP_X + 30} ${LOOP_Y + 28}`}
          fill="none"
          opacity={arrowhead}
          stroke={color}
          strokeWidth={LOOP_WIDTH}
        />

        <path
          d={`M ${START_X} ${OWNER_TOP} V ${START_BOTTOM}`}
          stroke={colors.borderSubtle}
          strokeWidth={LOOP_WIDTH}
        />
        <DrawnPath
          color={color}
          d={`M ${START_X} ${OWNER_TOP} V ${START_BOTTOM}`}
          drawn={fix}
          width={LOOP_WIDTH}
        />
        {fix > 0 && fix < 1 && (
          <circle
            cx={START_X}
            cy={interpolate(fix, [0, 1], [OWNER_TOP, START_BOTTOM])}
            fill={colors.accent}
            r={18}
          />
        )}

        <g transform={`translate(${START_X} ${LOOP_Y}) scale(${1 + 0.14 * (reached - relaxed)})`}>
          <circle
            fill={colors.surface}
            r={OWNER_RADIUS - 3}
            stroke={interpolateColors(reached, [0, 1], [colors.border, color])}
            strokeWidth={6}
          />
          <Person color={colors.text} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
