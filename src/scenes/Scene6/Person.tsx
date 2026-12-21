import { useId } from 'react';
import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { HEIGHT, WIDTH } from '../../storyboard';
import { colors } from '../../theme';
import { durations } from './beats';
import type { Beats } from './beats';
import { layout } from './layout';
import { mix, progress } from './motion';

/** Half the height of the silhouette, which is drawn around its own centre. */
const HALF_HEIGHT = 170;

const Silhouette: FC = () => (
  <>
    <circle cx={0} cy={-90} r={76} />
    <path d="M -150 166 V 146 A 150 132 0 0 1 150 146 V 166 Z" />
  </>
);

/**
 * The person who decides, and the line between them and the question. The
 * person starts as an outline and fills when the choice becomes theirs. The
 * line runs out to them with the question and back with their answer.
 */
export const Person: FC<{ readonly beats: Beats }> = ({ beats }) => {
  const frame = useCurrentFrame();
  const clipId = useId();
  const filled = progress(frame, beats.statement, durations.enter + 6, 'enter');
  const asked = progress(frame, beats.connector, durations.connector, 'move');
  const replied = progress(frame, beats.answer, durations.pulse, 'move');
  const { from, to, y } = layout.connector;
  const askedX = mix(from, to, asked);
  const repliedX = mix(to, from, replied);
  const fillHeight = 2 * HALF_HEIGHT * filled;

  return (
    <svg width={WIDTH} height={HEIGHT} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={`translate(${layout.person.x} ${layout.person.y})`} strokeLinejoin="round">
        <clipPath id={clipId}>
          <rect x={-160} y={HALF_HEIGHT - fillHeight} width={320} height={fillHeight} />
        </clipPath>
        <g fill={colors.surface} stroke={colors.border} strokeWidth={5}><Silhouette /></g>
        <g clipPath={`url(#${clipId})`} fill={colors.accent} stroke={colors.accent} strokeWidth={5}>
          <Silhouette />
        </g>
      </g>
      {asked > 0 && (
        <g fill={colors.secondary} stroke={colors.secondary} strokeWidth={5}>
          <line x1={from} y1={y} x2={askedX} y2={y} />
          <circle cx={askedX} cy={y} r={9} />
        </g>
      )}
      {replied > 0 && (
        <g fill={colors.accent} stroke={colors.accent} strokeWidth={5}>
          <line x1={to} y1={y} x2={repliedX} y2={y} />
          <circle cx={to} cy={y} r={9} />
          <circle cx={repliedX} cy={y} r={11} />
        </g>
      )}
    </svg>
  );
};
