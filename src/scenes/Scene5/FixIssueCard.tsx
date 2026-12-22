import type { FC } from 'react';
import { Interactive, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors, easings, fontSizes } from '../../theme';
import { CARD_IN_FRAMES, LOOP_CLOSE_FRAMES } from './beats';
import type { Beats } from './beats';
import { DrawnPath, Person, TICK_PATH } from './glyphs';
import type { Layout } from './layout';
import { progress } from './motion';

type FixIssueCardProps = {
  readonly beats: Beats;
  readonly layout: Layout;
  readonly texts: Readonly<Record<'fixIssue' | 'owner', string>>;
};

/** The Issue the failure opens. It drops out of the failed stop and is marked fixed at the end. */
export const FixIssueCard: FC<FixIssueCardProps> = ({ beats, layout, texts }) => {
  const frame = useCurrentFrame();
  const { card, e2eX } = layout;
  const closed = progress(frame, beats.loopClosed, beats.loopClosed + LOOP_CLOSE_FRAMES, 'move');
  const color = interpolateColors(closed, [0, 1], [colors.accent, colors.success]);

  return (
    <Interactive.Div
      name="Fix Issue card"
      style={{
        position: 'absolute',
        left: card.left,
        top: card.top,
        width: card.width,
        height: card.height,
        boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: '64px 1fr',
        alignContent: 'center',
        alignItems: 'center',
        columnGap: 28,
        rowGap: 20,
        padding: '0 44px',
        backgroundColor: colors.surface,
        border: `5px solid ${color}`,
        borderRadius: 24,
        fontSize: fontSizes.label,
        lineHeight: 1.2,
        whiteSpace: 'nowrap',
        transformOrigin: `${e2eX - card.left}px 0`,
        opacity: interpolate(frame, [beats.cardIn, beats.cardIn + 8], [0, 1], {
          easing: easings.enter,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        scale: interpolate(frame, [beats.cardIn, beats.cardIn + CARD_IN_FRAMES], [0.6, 1], {
          easing: easings.enter,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
        translate: interpolate(frame, [beats.cardIn, beats.cardIn + CARD_IN_FRAMES], ['0px -100px', '0px 0px'], {
          easing: easings.enter,
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {/* An open Issue is a ring with a dot; a fixed one is a filled disc with a tick. */}
      <svg height={64} viewBox="-32 -32 64 64" width={64}>
        <circle
          fill={interpolateColors(closed, [0, 1], [colors.surface, colors.success])}
          r={28}
          stroke={color}
          strokeWidth={6}
        />
        <circle fill={colors.accent} opacity={1 - closed} r={8} />
        <g transform="scale(0.62)">
          <DrawnPath color={colors.background} d={TICK_PATH} drawn={closed} width={11} />
        </g>
      </svg>
      <div style={{ fontWeight: 600 }}>{`#58 ${texts.fixIssue}`}</div>
      <svg height={64} viewBox="-40 -40 80 80" width={64}>
        <Person color={colors.text} />
      </svg>
      <div style={{ color: colors.secondary }}>{`${texts.owner}octo-dev`}</div>
    </Interactive.Div>
  );
};
