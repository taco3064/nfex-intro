import type { FC } from 'react';
import { AbsoluteFill, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../../storyboard';
import { colors, easings } from '../../theme';
import type { Beats, Completion } from './beats';
import { cards, MAP_BOUNDS, OUTLINE_STROKE, PROJECT_OUTLINE, TASK_OUTLINE } from './layout';
import type { Box, Rect } from './layout';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** From the middle of a card's lower edge, down and across into the side of the next card. */
const getConnectorPath = (from: Rect, to: Rect): string => {
  const startX = from.x + from.width / 2;
  const endX = to.x > from.x ? to.x : to.x + to.width;
  return `M ${startX} ${from.y + from.height} V ${to.y + to.height / 2} H ${endX}`;
};

type StepProps = Completion & {
  readonly index: number;
};

/** The line into a card. It fills just before its card completes, carrying the work along the path. */
const Connector: FC<StepProps> = ({ index, start, duration }) => {
  const frame = useCurrentFrame();
  const path = getConnectorPath(cards[index - 1], cards[index]);
  return (
    <g fill="none" strokeWidth={4}>
      <path d={path} stroke={colors.border} />
      <path
        d={path}
        stroke={colors.success}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={interpolate(frame, [start - duration / 2, start], [1, 0], {
          ...clamp,
          easing: easings.move,
        })}
      />
    </g>
  );
};

/** One Issue card. Its empty status ring turns into a check mark when it completes. */
const Card: FC<StepProps> = ({ index, start, duration }) => {
  const frame = useCurrentFrame();
  const { x, y, width, height } = cards[index];
  const done = interpolate(frame, [start, start + duration], [0, 1], { ...clamp, easing: easings.enter });
  const ink = interpolateColors(done, [0, 1], [colors.border, colors.success]);
  const centerY = y + height / 2;
  return (
    <g fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        rx={16}
        fill={interpolateColors(done, [0, 1], [colors.surface, colors.successBackground])}
      />
      <circle cx={x + 52} cy={centerY} r={22} />
      <path
        d={`M ${x + 42} ${centerY + 1} l 7 8 l 14 -16`}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - done}
        opacity={done === 0 ? 0 : 1}
      />
      <path d={`M ${x + 98} ${centerY - 13} h 100 M ${x + 98} ${centerY + 13} h 62`} strokeWidth={8} />
    </g>
  );
};

type OutlineProps = {
  readonly start: number;
  /** The frame where the outline, drawn around one card, starts to grow. */
  readonly grow: number;
  /** The frame by which the outline holds the whole project. */
  readonly end: number;
  /** From here the accent belongs to the website address, so the outline steps back. */
  readonly neutralFrom: number;
};

const Outline: FC<OutlineProps> = ({ start, grow, end, neutralFrom }) => {
  const frame = useCurrentFrame();
  const grown = interpolate(frame, [grow, end], [0, 1], { ...clamp, easing: easings.move });
  const neutral = interpolate(frame, [neutralFrom - 1, neutralFrom + 2], [0, 1], { ...clamp, easing: easings.enter });
  const between = (key: keyof Rect): number =>
    interpolate(grown, [0, 1], [TASK_OUTLINE[key], PROJECT_OUTLINE[key]]);
  return (
    <rect
      x={between('x')}
      y={between('y')}
      width={between('width')}
      height={between('height')}
      rx={28}
      fill="none"
      stroke={interpolateColors(neutral, [0, 1], [colors.accent, colors.border])}
      strokeWidth={interpolate(neutral, [0, 1], [OUTLINE_STROKE, 4])}
      pathLength={1}
      strokeDasharray="1 1"
      strokeDashoffset={interpolate(frame, [start - 1, grow], [1, 0], {
        ...clamp,
        easing: easings.enter,
      })}
      opacity={frame < start ? 0 : 1}
    />
  );
};

/**
 * A project as a path of connected Issue cards. An outline first holds one
 * card, then all of them, and the cards complete one after another.
 *
 * Without a box the map is drawn across the full landscape frame. With one, the same drawing is
 * cropped to what it covers and fitted into the box.
 */
export const ProjectMap: FC<{ readonly beats: Beats; readonly box?: Box }> = ({ beats, box }) => {
  const steps = beats.completions.map((completion, index) => ({ index, ...completion }));
  const drawing = (
    <>
      {steps.slice(1).map(props => <Connector key={props.index} {...props} />)}
      {steps.map(props => <Card key={props.index} {...props} />)}
      <Outline {...beats.outline} neutralFrom={beats.website} />
    </>
  );
  if (!box) {
    return (
      <AbsoluteFill>
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width={WIDTH} height={HEIGHT}>
          {drawing}
        </svg>
      </AbsoluteFill>
    );
  }
  const { x, y, width, height } = MAP_BOUNDS;
  return (
    <svg
      viewBox={`${x} ${y} ${width} ${height}`}
      width={box.width}
      height={box.height}
      style={{ position: 'absolute', left: box.left, top: box.top }}
    >
      {drawing}
    </svg>
  );
};
