import type { FC } from 'react';
import { AbsoluteFill, Interactive, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors, fontSizes } from '../../theme';
import type { Beats } from './beats';
import { DrawnPath, MergeGlyph, TICK_PATH } from './glyphs';
import type { Layout } from './layout';
import { progress } from './motion';

const TRACK_WIDTH = 24;

type StopProps = {
  readonly x: number;
  readonly y: number;
  readonly ringRadius: number;
  /** How far the running ring has closed. */
  readonly run: number;
  /** How far the first run's result has appeared. */
  readonly settled: number;
  readonly failed?: boolean;
  /** How far the green run has turned this stop. */
  readonly green: number;
};

const Stop: FC<StopProps> = ({ x, y, ringRadius, run, settled, failed = false, green }) => {
  const result = failed ? colors.danger : colors.secondary;
  const firstFill = failed
    ? interpolateColors(settled, [0, 1], [colors.background, colors.danger])
    : colors.background;
  // The cross leaves in the first half of the green turn; the tick replaces it in the second.
  const cross = failed ? settled * Math.max(0, 1 - 2 * green) : 0;
  const tick = failed ? Math.max(0, 2 * green - 1) : settled;
  const tickColor = interpolateColors(green, [0, 1], [colors.secondary, colors.background]);

  return (
    <g transform={`translate(${x} ${y})`}>
      <circle
        fill={interpolateColors(green, [0, 1], [firstFill, colors.success])}
        r={ringRadius}
        stroke={interpolateColors(green, [0, 1], [
          interpolateColors(settled, [0, 1], [colors.border, result]),
          colors.success,
        ])}
        strokeWidth={8}
      />
      <g transform="rotate(-90)">
        <DrawnPath
          color={colors.text}
          d={`M ${ringRadius} 0 A ${ringRadius} ${ringRadius} 0 1 1 ${-ringRadius} 0 A ${ringRadius} ${ringRadius} 0 1 1 ${ringRadius} 0`}
          drawn={run}
          opacity={1 - settled}
          width={8}
        />
      </g>
      <DrawnPath color={failed ? colors.background : tickColor} d={TICK_PATH} drawn={tick} width={10} />
      {cross > 0 && (
        <path
          d="M -20 -20 L 20 20 M 20 -20 L -20 20"
          stroke={colors.background}
          strokeWidth={10}
          transform={`scale(${cross})`}
        />
      )}
    </g>
  );
};

/** One track with a start point and three stops: it runs once and fails, then runs again in green. */
export const VerificationLine: FC<{ readonly beats: Beats; readonly layout: Layout }> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { frame: size, lineY, stopRadius, labelTop, labelWidth, startX, testX, deployX, e2eX } = layout;
  const ringRadius = stopRadius - 4;
  const between = (from: number, to: number): string => `M ${from} ${lineY} H ${to}`;

  const landed = progress(frame, beats.runStart, beats.runStart + 14, 'enter');
  const failed = progress(frame, beats.e2eFail, beats.e2eFail + 12, 'enter');
  const startGreen = progress(frame, beats.greenStart, beats.greenStart + 8, 'enter');

  // Each stop turns green as the head of the sweep passes under it.
  const sweep = progress(frame, beats.greenStart, beats.greenEnd, 'move');
  const sweepX = interpolate(sweep, [0, 1], [startX, e2eX]);
  const greenAt = (x: number): number =>
    interpolate(sweepX, [x - 2 * stopRadius, x], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill>
      <svg height={size.height} viewBox={`0 0 ${size.width} ${size.height}`} width={size.width}>
        <path d={between(startX, e2eX)} stroke={colors.borderSubtle} strokeWidth={TRACK_WIDTH} />
        <DrawnPath
          color={colors.border}
          d={between(startX, testX)}
          drawn={progress(frame, beats.runStart, beats.testRun, 'move')}
          width={TRACK_WIDTH}
        />
        <DrawnPath
          color={colors.border}
          d={between(testX, deployX)}
          drawn={progress(frame, beats.testPass, beats.deployRun, 'move')}
          width={TRACK_WIDTH}
        />
        <DrawnPath
          color={interpolateColors(failed, [0, 1], [colors.border, colors.danger])}
          d={between(deployX, e2eX)}
          drawn={progress(frame, beats.deployPass, beats.e2eRun, 'move')}
          opacity={1 - greenAt(e2eX)}
          width={TRACK_WIDTH}
        />
        <DrawnPath color={colors.success} d={between(startX, e2eX)} drawn={sweep} width={TRACK_WIDTH} />

        <g transform={`translate(${startX} ${lineY})`}>
          <circle
            fill={interpolateColors(startGreen, [0, 1], [colors.background, colors.success])}
            r={ringRadius}
            stroke={interpolateColors(startGreen, [0, 1], [
              interpolateColors(landed, [0, 1], [colors.border, colors.secondary]),
              colors.success,
            ])}
            strokeWidth={8}
          />
          <g
            opacity={landed}
            transform={`translate(0 ${interpolate(landed, [0, 1], [-40, 0])}) scale(${interpolate(landed, [0, 1], [1.5, 1])})`}
          >
            <MergeGlyph color={interpolateColors(startGreen, [0, 1], [colors.text, colors.background])} />
          </g>
        </g>

        <Stop
          green={greenAt(testX)}
          ringRadius={ringRadius}
          run={progress(frame, beats.testRun, beats.testPass, 'move')}
          settled={progress(frame, beats.testPass, beats.testPass + 10, 'enter')}
          x={testX}
          y={lineY}
        />
        <Stop
          green={greenAt(deployX)}
          ringRadius={ringRadius}
          run={progress(frame, beats.deployRun, beats.deployPass, 'move')}
          settled={progress(frame, beats.deployPass, beats.deployPass + 10, 'enter')}
          x={deployX}
          y={lineY}
        />
        {/* This ring never closes: the run breaks off before it is done. */}
        <Stop
          failed
          green={greenAt(e2eX)}
          ringRadius={ringRadius}
          run={0.8 * progress(frame, beats.e2eRun, beats.e2eFail, 'move')}
          settled={failed}
          x={e2eX}
          y={lineY}
        />
      </svg>

      <Interactive.Div
        name="Start label"
        style={{
          position: 'absolute',
          left: startX - labelWidth / 2,
          top: labelTop,
          width: labelWidth,
          color: interpolateColors(startGreen, [0, 1], [colors.text, colors.success]),
          fontSize: fontSizes.label,
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: 'center',
          whiteSpace: 'nowrap',
        }}
      >
        #41 octo-dev
      </Interactive.Div>
      <Interactive.Div
        name="Test label"
        style={{
          position: 'absolute',
          left: testX - labelWidth / 2,
          top: labelTop,
          width: labelWidth,
          color: interpolateColors(greenAt(testX), [0, 1], [colors.text, colors.success]),
          fontSize: fontSizes.label,
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: 'center',
        }}
      >
        test
      </Interactive.Div>
      <Interactive.Div
        name="Deploy label"
        style={{
          position: 'absolute',
          left: deployX - labelWidth / 2,
          top: labelTop,
          width: labelWidth,
          color: interpolateColors(greenAt(deployX), [0, 1], [colors.text, colors.success]),
          fontSize: fontSizes.label,
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: 'center',
        }}
      >
        deploy
      </Interactive.Div>
      <Interactive.Div
        name="E2e label"
        style={{
          position: 'absolute',
          left: e2eX - labelWidth / 2,
          top: labelTop,
          width: labelWidth,
          color: interpolateColors(greenAt(e2eX), [0, 1], [
            interpolateColors(failed, [0, 1], [colors.text, colors.danger]),
            colors.success,
          ]),
          fontSize: fontSizes.label,
          fontWeight: 600,
          lineHeight: 1.2,
          textAlign: 'center',
        }}
      >
        e2e
      </Interactive.Div>
    </AbsoluteFill>
  );
};
