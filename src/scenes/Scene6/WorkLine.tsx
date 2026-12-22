import type { FC } from 'react';
import { interpolateColors, useCurrentFrame } from 'remotion';
import { colors } from '../../theme';
import { durations } from './beats';
import type { Beats } from './beats';
import type { SceneLayout } from './layout';
import { mix, progress } from './motion';

/** Half the size of the travelling marker. */
export const MARKER_RADIUS = 20;

/** The work itself: a marker that travels, stops square while an answer is missing, then runs to the end. */
export const WorkLine: FC<{
  readonly beats: Beats;
  readonly workLine: SceneLayout['workLine'];
  readonly canvas: SceneLayout['canvas'];
}> = ({ beats, workLine, canvas }) => {
  const frame = useCurrentFrame();
  const { from, stop, to, y } = workLine;
  const start = from + MARKER_RADIUS;
  const end = to - MARKER_RADIUS;

  const untilStop = progress(frame, 0, beats.pending, 'move');
  const untilEnd = progress(frame, beats.resume, beats.finish - beats.resume, 'move');
  const x = start + (stop - start) * untilStop + (end - stop) * untilEnd;

  const stopped = progress(frame, beats.pending, durations.enter, 'enter');
  const resumed = progress(frame, beats.resume, durations.enter, 'enter');
  const finished = progress(frame, beats.finish, durations.finish, 'move');
  const markerColor = resumed > 0
    ? interpolateColors(resumed, [0, 1], [colors.warning, colors.success])
    : interpolateColors(stopped, [0, 1], [colors.text, colors.warning]);

  return (
    <svg width={canvas.width} height={canvas.height} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g strokeWidth={6} strokeLinecap="round" fill="none">
        <line x1={start} y1={y} x2={end} y2={y} stroke={colors.borderSubtle} />
        <circle
          cx={end}
          cy={y}
          r={MARKER_RADIUS - 5}
          fill={colors.background}
          stroke={colors.border}
          strokeWidth={4}
        />
        <line x1={start} y1={y} x2={x} y2={y} stroke={colors.border} />
        {finished > 0 && (
          <line x1={start} y1={y} x2={mix(start, end, finished)} y2={y} stroke={colors.success} />
        )}
      </g>
      <rect
        x={x - MARKER_RADIUS}
        y={y - MARKER_RADIUS}
        width={2 * MARKER_RADIUS}
        height={2 * MARKER_RADIUS}
        rx={mix(MARKER_RADIUS, 6, stopped - resumed)}
        fill={markerColor}
      />
      {finished > 0 && (
        <path
          d={`M ${end - 9} ${y + 1} l 6 6 l 12 -13`}
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - finished}
          fill="none"
          stroke={colors.background}
          strokeWidth={5}
        />
      )}
    </svg>
  );
};
