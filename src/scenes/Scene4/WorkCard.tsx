import type { FC, ReactNode } from 'react';
import { Interactive, interpolate, interpolateColors, useCurrentFrame } from 'remotion';
import { colors, easings, fontSizes } from '../../theme';
import type { Beats } from './beats';
import { clamp } from './layout';
import type { Scene4Layout } from './layout';

/** Positions along the rail's axis that the card passes, one pair per move: from the previous place, to this stop. */
const alongRail = ({ rail }: Scene4Layout): number[] =>
  [rail.start, ...rail.stops].flatMap((place, index, places) => index === 0 ? [] : [places[index - 1], place]);

/**
 * The card's centre. In a horizontal rail it waits beside the bubble, drops to the height of its
 * track, slides to the rail's start and then moves stop by stop. In a vertical rail it comes down
 * out of the bubble to the rail's start, slides across to its track and then moves down stop by stop.
 */
export const getCardPosition = (
  frame: number,
  { cardDrop, cardSlide, moves }: Beats,
  layout: Scene4Layout,
): { x: number; y: number } => {
  const { card, rail } = layout;
  const options = { ...clamp, easing: easings.move };
  if (rail.axis === 'x') {
    return {
      x: interpolate(frame, [cardSlide, ...moves].flat(), [card.waiting.x, rail.start, ...alongRail(layout)], options),
      y: interpolate(frame, cardDrop, [card.waiting.y, card.track], options),
    };
  }
  return {
    x: interpolate(frame, cardSlide, [card.waiting.x, card.track], options),
    y: interpolate(frame, [cardDrop, ...moves].flat(), [card.waiting.y, rail.start, ...alongRail(layout)], options),
  };
};

const Header: FC<{ readonly opacity: number; readonly children: ReactNode }> = ({ opacity, children }) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      opacity,
    }}
  >
    {children}
  </div>
);

type WorkCardProps = {
  readonly beats: Beats;
  readonly layout: Scene4Layout;
  readonly texts: Readonly<Record<'issue' | 'merged', string>>;
};

/** One card for the whole scene: an Issue that becomes its merged PR. */
export const WorkCard: FC<WorkCardProps> = ({ beats, layout, texts }) => {
  const frame = useCurrentFrame();
  const { card } = layout;
  const position = getCardPosition(frame, beats, layout);
  const [mergeStart, mergeEnd] = beats.merge;
  // The Issue's header is gone before the PR's appears, so the two never overlap.
  const swap = Math.round(mergeStart + (mergeEnd - mergeStart) * 0.4);

  return (
    <Interactive.Div
      name="Issue card"
      style={{
        position: 'absolute',
        left: position.x - card.width / 2,
        top: position.y - card.height / 2,
        width: card.width,
        height: card.height,
        boxSizing: 'border-box',
        padding: '20px 28px',
        backgroundColor: colors.surface,
        border: `3px solid ${interpolateColors(
          frame,
          beats.merge,
          [colors.accent, colors.success],
          { easing: easings.enter },
        )}`,
        borderRadius: 20,
      }}
    >
      <div
        style={{
          position: 'relative',
          height: 44,
          marginBottom: 10,
          color: colors.secondary,
          fontSize: fontSizes.note,
          fontWeight: 500,
        }}
      >
        <Header opacity={interpolate(frame, [mergeStart, swap], [1, 0], { ...clamp, easing: easings.exit })}>
          <svg width={28} height={28} fill="none" stroke="currentColor" strokeWidth={3}>
            <circle cx={14} cy={14} r={11} />
            <circle cx={14} cy={14} r={2} />
          </svg>
          Issue #41
        </Header>
        <Header opacity={interpolate(frame, [swap, mergeEnd], [0, 1], { ...clamp, easing: easings.enter })}>
          <svg width={28} height={28} fill="none" stroke="currentColor" strokeWidth={3}>
            <circle cx={7} cy={5} r={3.5} />
            <circle cx={7} cy={23} r={3.5} />
            <circle cx={21} cy={15} r={3.5} />
            <path d="M7 8.5 V19.5 M7 8.5 C7 13 11 15 17.5 15" />
          </svg>
          PR #52
          <div
            style={{
              marginLeft: 'auto',
              padding: '0 20px',
              lineHeight: '44px',
              color: colors.success,
              backgroundColor: colors.successBackground,
              borderRadius: 22,
            }}
          >
            {texts.merged}
          </div>
        </Header>
      </div>
      <div style={{ fontSize: fontSizes.label, fontWeight: 500, lineHeight: 1.2, whiteSpace: 'pre' }}>
        {texts.issue}
      </div>
    </Interactive.Div>
  );
};
