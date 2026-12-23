import type { FC } from 'react';
import { Interactive, interpolate, useCurrentFrame } from 'remotion';
import { verticalLayout } from '../scenes/Scene4/verticalLayout';
import type { Beats, Span } from '../scenes/Scene4/beats';
import type { Scene4Layout } from '../scenes/Scene4/layout';
import { WorkCard } from '../scenes/Scene4/WorkCard';
import { getScene, getTagline, inLanguage } from '../storyboard';
import type { Language } from '../storyboard';
import { colors, easings, fonts, fontSizes, frames } from '../theme';
import { SceneFrame } from './SceneFrame';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

const { width, safeArea, height, captionBandHeight } = frames.vertical;
const left = safeArea.left;
const contentWidth = width - safeArea.left - safeArea.right;
const centreX = left + contentWidth / 2;

/** How much the merged PR card is enlarged from its size in scene 4. */
const CARD_SCALE = 1.5;
const CARD = { width: verticalLayout.card.width * CARD_SCALE, height: verticalLayout.card.height * CARD_SCALE };
const TAGLINE_LINE_HEIGHT = 1.1;
/** The tagline wraps to at most this many lines in either language. */
const TAGLINE_LINES = 3;
const GAP = 64;

/**
 * The card and the tagline, centred as one block in the safe area above the caption band, which
 * stays free so the film that mounts this frame may caption over it.
 */
const blockHeight = CARD.height + GAP + TAGLINE_LINES * TAGLINE_LINE_HEIGHT * fontSizes.title;
const contentTop = safeArea.top;
const contentBottom = height - safeArea.bottom - captionBandHeight;
const cardTop = Math.round(contentTop + (contentBottom - contentTop - blockHeight) / 2);
const cardCentreY = cardTop + CARD.height / 2;
const taglineTop = cardTop + CARD.height + GAP;

const CHECK_RADIUS = 44;

/** Frames the opening motion takes: the card settles and the check sends out a ring. */
const SETTLE_FRAMES = 20;

/**
 * Scene 4's layout with the card's resting place at the centre of the card above. The card is
 * drawn at scene 4's size around that centre and enlarged there.
 */
const resultLayout: Scene4Layout = {
  ...verticalLayout,
  rail: { ...verticalLayout.rail, stops: [cardCentreY, cardCentreY, cardCentreY, cardCentreY] },
  card: { ...verticalLayout.card, track: centreX },
};

const before = (index: number): Span => [-100 + 8 * index, -96 + 8 * index];

/** Scene 4's beats, all over before the first frame: the card has passed every stage and is merged. */
const mergedBeats: Beats = {
  cardDrop: before(0),
  cardSlide: before(0),
  bubbleExit: before(0),
  labelsEnter: before(0),
  moves: [before(1), before(2), before(3), before(4)],
  ticks: [before(1), before(2), before(3), before(5)],
  merge: before(5),
  labelsExit: before(6),
  statementFirstLine: before(6),
  statementSecondLine: before(7),
  underline: before(8),
};

/**
 * A green check in a round badge. It appears at full strength on `start`, shrinks from a little
 * larger into place and sends out one fading ring.
 */
export const CheckBadge: FC<{ readonly x: number; readonly y: number; readonly radius: number; readonly start: number }> = ({
  x,
  y,
  radius,
  start,
}) => {
  const frame = useCurrentFrame();
  const settle = interpolate(frame, [start, start + SETTLE_FRAMES], [0, 1], { ...clamp, easing: easings.enter });
  const size = radius * 2;
  return (
    <Interactive.Svg
      name="Check"
      width={size * 2}
      height={size * 2}
      viewBox={`${-size} ${-size} ${size * 2} ${size * 2}`}
      style={{
        position: 'absolute',
        left: x - size,
        top: y - size,
        overflow: 'visible',
        opacity: frame < start ? 0 : 1,
      }}
    >
      <circle r={radius * (1 + 0.6 * settle)} fill="none" stroke={colors.success} strokeWidth={4} opacity={1 - settle} />
      <g transform={`scale(${1.25 - 0.25 * settle})`}>
        <circle r={radius} fill={colors.success} />
        {/* The tick of scene 4's rail stops, drawn to the badge's size. */}
        <path
          d="M-9 0 L-3 7 L10 -7"
          transform={`scale(${radius / 22})`}
          fill="none"
          stroke={colors.successBackground}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </Interactive.Svg>
  );
};

/**
 * The result the short opens on, for the vertical frame: scene 4's Issue card already turned into
 * its merged PR, a green check and the tagline. Everything is at full strength on the first frame;
 * the card then settles and the check sends out a ring. It needs no timing from the film that
 * mounts it.
 */
export const ResultFrame: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  const { texts } = inLanguage(getScene('Scene4'), language);
  const settle = interpolate(frame, [0, SETTLE_FRAMES], [0, 1], { ...clamp, easing: easings.enter });
  return (
    <SceneFrame orientation="vertical">
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: `${centreX}px ${cardCentreY}px`,
          scale: CARD_SCALE * (1.04 - 0.04 * settle),
        }}
      >
        <WorkCard beats={mergedBeats} layout={resultLayout} texts={texts} />
      </div>
      <CheckBadge x={centreX + CARD.width / 2 - 8} y={cardTop + CARD.height - 8} radius={CHECK_RADIUS} start={0} />
      <Interactive.Div
        name="Tagline"
        style={{
          position: 'absolute',
          left,
          top: taglineTop,
          width: contentWidth,
          color: colors.text,
          fontFamily: fonts.heading,
          fontSize: fontSizes.title,
          fontWeight: 600,
          letterSpacing: '-0.03em',
          lineHeight: TAGLINE_LINE_HEIGHT,
          textAlign: 'center',
          whiteSpace: 'pre-wrap',
          textWrap: 'balance',
        }}
      >
        {getTagline(language)}
      </Interactive.Div>
    </SceneFrame>
  );
};
