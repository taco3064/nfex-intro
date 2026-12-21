import type { FC } from 'react';
import { Interactive, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors, easings, fontSizes, safeArea } from '../../theme';
import type { Beats } from './beats';
import { clamp, rail, screen } from './layout';
import { getCardX } from './WorkCard';

const STAGES = ['Shape', 'Deliver', 'Review', 'Merge'] as const;
const RAIL_WIDTH = 6;
const STOP_RADIUS = 20;
const TICK_LENGTH = 26;

/** The owner's computer: a laptop outline that takes the accent while the narration says whose it is. */
const Laptop: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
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
          left: safeArea.horizontal,
          right: safeArea.horizontal,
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
const Rail: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const endX = rail.stopXs[rail.stopXs.length - 1];
  // Until the first stage starts, the card is only on its way to the rail's start.
  const filledX = frame < beats.moves[0][0] ? rail.startX : getCardX(frame, beats);
  return (
    <Interactive.Svg name="Rail" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      <g fill="none" strokeWidth={RAIL_WIDTH}>
        <line x1={rail.startX} x2={endX} y1={rail.y} y2={rail.y} stroke={colors.borderSubtle} />
        <line x1={rail.startX} x2={filledX} y1={rail.y} y2={rail.y} stroke={colors.success} />
      </g>
      <circle cx={rail.startX} cy={rail.y} r={RAIL_WIDTH} fill={colors.border} />
      {rail.stopXs.map((x, index) => {
        const done = interpolate(frame, beats.ticks[index], [0, 1], { ...clamp, easing: easings.enter });
        return (
          <g key={x} transform={`translate(${x} ${rail.y})`}>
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
const StageLabels: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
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
          style={{
            position: 'absolute',
            left: rail.stopXs[index],
            top: rail.y + STOP_RADIUS + 18,
            translate: '-50% 0px',
          }}
        >
          {stage}
        </div>
      ))}
    </Interactive.Div>
  );
};

export const Station: FC<{ readonly beats: Beats }> = ({ beats }) => (
  <>
    <Laptop beats={beats} />
    <Rail beats={beats} />
    <StageLabels beats={beats} />
  </>
);
