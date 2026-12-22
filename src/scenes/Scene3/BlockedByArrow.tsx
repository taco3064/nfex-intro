import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { colors, easings } from '../../theme';
import type { Beat } from './beats';
import { CARD, STEP } from './layout';
import type { Scene3Layout } from './layout';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** The arrow leaves the blocker's bottom edge here and stops just short of the next card. */
const EXIT_X = 160;
const CORNER = 28;
/** How far short of the next card the tip stops. */
const GAP = 8;

type Shape = {
  readonly width: number;
  readonly height: number;
  readonly line: string;
  readonly head: string;
  readonly tip: { readonly x: number; readonly y: number };
};

/** On the staircase: down from the blocker, then a rounded turn right into the side of the next card. */
const cornerShape = (): Shape => {
  const tip = { x: STEP.x - GAP, y: STEP.y + CARD.height / 2 };
  return {
    width: STEP.x,
    height: STEP.y + CARD.height,
    line: [
      `M ${EXIT_X} ${CARD.height}`,
      `V ${tip.y - CORNER}`,
      `Q ${EXIT_X} ${tip.y} ${EXIT_X + CORNER} ${tip.y}`,
      `H ${tip.x}`,
    ].join(' '),
    head: `M ${tip.x - 22} ${tip.y - 20} L ${tip.x} ${tip.y} L ${tip.x - 22} ${tip.y + 20}`,
    tip,
  };
};

/**
 * In a column: straight down from the middle of the blocker's bottom edge to the top of the next
 * card, clear of the Blocked by line at the bottom left and the checkbox at the bottom right.
 */
const straightShape = (step: Scene3Layout['step']): Shape => {
  const tip = { x: CARD.width / 2, y: step.y - GAP };
  return {
    width: CARD.width,
    height: step.y,
    line: `M ${tip.x} ${CARD.height} V ${tip.y}`,
    head: `M ${tip.x - 20} ${tip.y - 22} L ${tip.x} ${tip.y} L ${tip.x + 20} ${tip.y - 22}`,
    tip,
  };
};

/** The arrowhead grows during the last part of the line's drawing. */
const HEAD_FRAMES = 5;

/** The pulse's length, as a share of the arrow's. */
const PULSE = 0.16;

/** An arrow from the card at (x, y) to the next one of the plan, and the pulse that later runs along it. */
export const BlockedByArrow: FC<{
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly step: Scene3Layout['step'];
  readonly kind: Scene3Layout['arrow'];
  readonly draw: Beat;
  readonly pulse: Beat;
}> = ({ name, x, y, step, kind, draw, pulse }) => {
  const frame = useCurrentFrame();
  if (frame <= draw.start) {
    return null;
  }
  const { width, height, line, head, tip } = kind === 'corner' ? cornerShape() : straightShape(step);

  return (
    <Interactive.Svg
      name={name}
      width={width}
      height={height}
      fill="none"
      stroke={colors.accent}
      style={{ position: 'absolute', left: x, top: y, overflow: 'visible' }}
    >
      <path
        d={line}
        strokeWidth={6}
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={interpolate(frame, [draw.start, draw.end], [1, 0], {
          ...clamp,
          easing: easings.move,
        })}
      />
      <path
        d={head}
        strokeWidth={6}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{
          transformOrigin: `${tip.x}px ${tip.y}px`,
          scale: interpolate(frame, [draw.end - HEAD_FRAMES, draw.end], [0, 1], {
            ...clamp,
            easing: easings.enter,
          }),
        }}
      />
      {frame > pulse.start && frame < pulse.end && (
        <path
          d={line}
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
