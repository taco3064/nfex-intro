import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings } from '../../theme';
import type { Beat } from './beats';
import { CARD, STEP } from './layout';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** The arrow leaves the blocker's bottom edge here and stops just short of the next card. */
const EXIT_X = 160;
const TIP = { x: STEP.x - 8, y: STEP.y + CARD.height / 2 } as const;
const CORNER = 28;
const LINE = [
  `M ${EXIT_X} ${CARD.height}`,
  `V ${TIP.y - CORNER}`,
  `Q ${EXIT_X} ${TIP.y} ${EXIT_X + CORNER} ${TIP.y}`,
  `H ${TIP.x}`,
].join(' ');

/** The arrowhead grows during the last part of the line's drawing. */
const HEAD_FRAMES = 5;

/** The pulse's length, as a share of the arrow's. */
const PULSE = 0.16;

/** An arrow from the card at (x, y) to the one on the next step, and the pulse that later runs along it. */
export const BlockedByArrow: FC<{
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly draw: Beat;
  readonly pulse: Beat;
}> = ({ name, x, y, draw, pulse }) => {
  const frame = useCurrentFrame();
  if (frame <= draw.start) {
    return null;
  }

  return (
    <Interactive.Svg
      name={name}
      width={STEP.x}
      height={STEP.y + CARD.height}
      fill="none"
      stroke={colors.accent}
      style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}
    >
      <path
        d={LINE}
        strokeWidth={6}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={interpolate(frame, [draw.start, draw.end], [1, 0], {
          ...clamp,
          easing: easings.move,
        })}
      />
      <path
        d={`M ${TIP.x - 22} ${TIP.y - 20} L ${TIP.x} ${TIP.y} L ${TIP.x - 22} ${TIP.y + 20}`}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transformOrigin: `${TIP.x}px ${TIP.y}px`,
          scale: interpolate(frame, [draw.end - HEAD_FRAMES, draw.end], [0, 1], {
            ...clamp,
            easing: easings.enter,
          }),
        }}
      />
      {frame > pulse.start && frame < pulse.end && (
        <path
          d={LINE}
          strokeWidth={20}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={`${PULSE} 2`}
          strokeDashoffset={interpolate(frame, [pulse.start, pulse.end], [PULSE, PULSE - 1], {
            ...clamp,
            easing: easings.move,
          })}
        />
      )}
    </Interactive.Svg>
  );
};
