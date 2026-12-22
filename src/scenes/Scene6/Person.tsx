import { useId } from 'react';
import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { colors } from '../../theme';
import { durations } from './beats';
import type { Beats } from './beats';
import type { SceneLayout } from './layout';
import { mix, progress } from './motion';

/** Half the height of the silhouette, which is drawn around its own centre. */
const HALF_HEIGHT = 170;
/** The outline's width on screen, whatever the silhouette's scale. */
const STROKE = 5;

/**
 * How far the drawn person reaches from their centre at a scale, outline included: the
 * silhouette spans 300 by 332 units, and its outline keeps the same width on screen.
 */
export const personReach = (scale: number): { readonly x: number; readonly y: number } => ({
  x: 150 * scale + STROKE / 2,
  y: 166 * scale + STROKE / 2,
});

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
export const Person: FC<{
  readonly beats: Beats;
  readonly person: SceneLayout['person'];
  readonly connector: SceneLayout['connector'];
  readonly canvas: SceneLayout['canvas'];
}> = ({ beats, person, connector, canvas }) => {
  const frame = useCurrentFrame();
  const clipId = useId();
  const filled = progress(frame, beats.statement, durations.enter + 6, 'enter');
  const asked = progress(frame, beats.connector, durations.connector, 'move');
  const replied = progress(frame, beats.answer, durations.pulse, 'move');
  const { from, to } = connector;
  const askedX = mix(from.x, to.x, asked);
  const askedY = mix(from.y, to.y, asked);
  const repliedX = mix(to.x, from.x, replied);
  const repliedY = mix(to.y, from.y, replied);
  const fillHeight = 2 * HALF_HEIGHT * filled;
  const { x, y, scale } = person;
  const transform = scale === 1 ? `translate(${x} ${y})` : `translate(${x} ${y}) scale(${scale})`;
  // Undoes the scale on the outline, so a smaller person keeps the same line weight.
  const outline = STROKE / scale;

  return (
    <svg width={canvas.width} height={canvas.height} style={{ position: 'absolute', left: 0, top: 0 }}>
      <g transform={transform} strokeLinejoin="round">
        <clipPath id={clipId}>
          <rect x={-160} y={HALF_HEIGHT - fillHeight} width={320} height={fillHeight} />
        </clipPath>
        <g fill={colors.surface} stroke={colors.border} strokeWidth={outline}><Silhouette /></g>
        <g clipPath={`url(#${clipId})`} fill={colors.accent} stroke={colors.accent} strokeWidth={outline}>
          <Silhouette />
        </g>
      </g>
      {asked > 0 && (
        <g fill={colors.secondary} stroke={colors.secondary} strokeWidth={5}>
          <line x1={from.x} y1={from.y} x2={askedX} y2={askedY} />
          <circle cx={askedX} cy={askedY} r={9} />
        </g>
      )}
      {replied > 0 && (
        <g fill={colors.accent} stroke={colors.accent} strokeWidth={5}>
          <line x1={to.x} y1={to.y} x2={repliedX} y2={repliedY} />
          <circle cx={to.x} cy={to.y} r={9} />
          <circle cx={repliedX} cy={repliedY} r={11} />
        </g>
      )}
    </svg>
  );
};
