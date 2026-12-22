import type { FC } from 'react';
import { Interactive, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors, easings, fontSizes } from '../../theme';
import type { Beats } from './beats';
import { clamp, STOP_RADIUS } from './layout';
import type { Scene4Layout } from './layout';
import { getCardPosition } from './WorkCard';

const STAGES = ['Shape', 'Deliver', 'Review', 'Merge'] as const;
const RAIL_WIDTH = 6;
const TICK_LENGTH = 26;
/** Space between a stop's edge and its stage name. */
const LABEL_GAP = 18;

type StationPartProps = { readonly beats: Beats; readonly layout: Scene4Layout };

/** The owner's computer: a laptop outline that takes the accent while the narration says whose it is. */
const Laptop: FC<StationPartProps> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { screen, deck } = layout;
  const outline = `4px solid ${interpolateColors(
    frame,
    [...beats.statementFirstLine, ...beats.underline],
    [colors.border, colors.accent, colors.accent, colors.border],
    { easing: easings.move },
  )}`;
  return (
    <Interactive.Div name="Station" style={{ position: 'absolute', inset: 0 }}>
      <div
        style={{
          ...screen,
          position: 'absolute',
          boxSizing: 'border-box',
          border: outline,
          borderRadius: '28px 28px 0 0',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: deck.left,
          width: deck.width,
          top: screen.top + screen.height - 4,
          height: 30,
          boxSizing: 'border-box',
          backgroundColor: colors.background,
          border: outline,
          borderRadius: '4px 4px 24px 24px',
        }}
      />
    </Interactive.Div>
  );
};

/** One rail with a stop per stage. It fills behind the card, and each finished stop gets a tick. */
const Rail: FC<StationPartProps> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { rail } = layout;
  const end = rail.stops[rail.stops.length - 1];
  // Until the first stage starts, the card is only on its way to the rail's start.
  const filled = frame < beats.moves[0][0] ? rail.start : getCardPosition(frame, beats, layout)[rail.axis];
  // Turns a place along the rail and across it into canvas x and y.
  const point = (along: number, across: number) =>
    rail.axis === 'x' ? { x: along, y: across } : { x: across, y: along };
  const line = (from: number, to: number) => {
    const start = point(from, rail.cross);
    const finish = point(to, rail.cross);
    return { x1: start.x, y1: start.y, x2: finish.x, y2: finish.y };
  };
  const origin = point(rail.start, rail.cross);
  return (
    <Interactive.Svg name="Rail" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g fill="none" strokeWidth={RAIL_WIDTH}>
        <line {...line(rail.start, end)} stroke={colors.borderSubtle} />
        <line {...line(rail.start, filled)} stroke={colors.success} />
      </g>
      <circle cx={origin.x} cy={origin.y} r={RAIL_WIDTH} fill={colors.border} />
      {rail.stops.map((stop, index) => {
        const done = interpolate(frame, beats.ticks[index], [0, 1], { ...clamp, easing: easings.enter });
        const { x, y } = point(stop, rail.cross);
        return (
          <g key={stop} transform={`translate(${x} ${y})`}>
            <circle r={STOP_RADIUS} fill={colors.background} stroke={colors.border} strokeWidth={4} />
            <circle r={STOP_RADIUS + 2} fill={colors.success} opacity={done} />
            <path
              d="M-9 0 L-3 7 L10 -7"
              fill="none"
              stroke={colors.successBackground}
              strokeWidth={5}
              strokeDasharray={TICK_LENGTH + 4}
              strokeDashoffset={(TICK_LENGTH + 4) * (1 - done)}
            />
          </g>
        );
      })}
    </Interactive.Svg>
  );
};

/** All four names come together, so the last one can also be read for long enough. */
const StageLabels: FC<StationPartProps> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { rail } = layout;
  return (
    <Interactive.Div
      name="Stage labels"
      style={{
        position: 'absolute',
        inset: 0,
        fontSize: fontSizes.label,
        fontWeight: 500,
        lineHeight: 1,
        opacity: interpolate(frame, beats.labelsEnter, [0, 1], { ...clamp, easing: easings.enter })
          * interpolate(frame, beats.labelsExit, [1, 0], { ...clamp, easing: easings.exit }),
        translate: interpolate(frame, beats.labelsEnter, ['0px 14px', '0px 0px'], {
          ...clamp,
          easing: easings.enter,
        }),
      }}
    >
      {STAGES.map((stage, index) => (
        <div
          key={stage}
          style={layout.labels === 'below'
            ? {
                position: 'absolute',
                left: rail.stops[index],
                top: rail.cross + STOP_RADIUS + LABEL_GAP,
                translate: '-50% 0px',
              }
            : {
                position: 'absolute',
                left: rail.cross - STOP_RADIUS - LABEL_GAP,
                top: rail.stops[index],
                translate: '-100% -50%',
                whiteSpace: 'nowrap',
              }}
        >
          {stage}
        </div>
      ))}
    </Interactive.Div>
  );
};

export const Station: FC<StationPartProps> = ({ beats, layout }) => (
  <>
    <Laptop beats={beats} layout={layout} />
    <Rail beats={beats} layout={layout} />
    <StageLabels beats={beats} layout={layout} />
  </>
);
