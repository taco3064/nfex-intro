import type { FC } from 'react';
import { AbsoluteFill, Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import issueScreenshot from '../../../assets/cards/issue-head-dark.png';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene } from '../../storyboard';
import { colors, easings, fontSizes, safeArea } from '../../theme';
import { getBeats } from './beats';
import type { Beat } from './beats';
import { BlockedByArrow } from './BlockedByArrow';
import { Bubble } from './Bubble';
import { IssueCard } from './IssueCard';
import { BUBBLE_PADDING, FIRST_CARD, REPLY, SCREENSHOT, STEP } from './layout';
import type { Box } from './layout';

const beats = getBeats(getScene('Scene3'));

/** How far a beat has come, from 0 to 1, along one of the theme's curves. */
const progress = (frame: number, { start, end }: Beat, easing: (t: number) => number): number =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

const mix = (from: number, to: number, amount: number): number => from + (to - from) * amount;

const Request: FC = () => {
  const frame = useCurrentFrame();
  const width = 774;
  const height = 144;
  return (
    <Interactive.Div
      name="Request bubble"
      style={{
        position: 'absolute',
        right: safeArea.horizontal,
        top: 90,
        width,
        height,
        opacity: 1 - progress(frame, beats.requestOut, easings.exit),
      }}
    >
      <Bubble width={width} height={height} fill={colors.raised} tail="right" />
      <div
        style={{
          position: 'absolute',
          left: 36,
          top: 24,
          fontSize: fontSizes.label,
          fontWeight: 500,
          lineHeight: '48px',
          whiteSpace: 'nowrap',
        }}
      >
        Shoppers lose their cart when they leave.
        <br />
        Can we keep it?
      </div>
    </Interactive.Div>
  );
};

/** Three dots that hop one after another while Nibfin is typing. */
const TypingDots: FC = () => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={REPLY.typing.width}
      height={REPLY.typing.height}
      style={{ position: 'absolute', opacity: 1 - progress(frame, beats.dotsOut, easings.exit) }}
    >
      {[0, 1, 2].map((index) => {
        const up = { start: index * 3, end: index * 3 + 5 };
        const down = { start: up.end, end: up.end + 5 };
        const lift = progress(frame, up, easings.move) - progress(frame, down, easings.move);
        return (
          <circle
            key={index}
            cx={REPLY.typing.width / 2 + (index - 1) * 40}
            cy={REPLY.typing.height / 2 - 14 * lift}
            r={11}
            fill={colors.secondary}
          />
        );
      })}
    </svg>
  );
};

/** One bubble all along: it grows from the dots to the screenshot, then to the whole plan. */
const Reply: FC = () => {
  const frame = useCurrentFrame();
  const opened = progress(frame, beats.screenshotIn, easings.enter);
  const planned = progress(frame, beats.planOpen, easings.move);
  const size = (key: keyof Box): number =>
    mix(mix(REPLY.typing[key], REPLY.screenshot[key], opened), REPLY.plan[key], planned);
  const screenshotShown = opened * (1 - progress(frame, beats.screenshotOut, easings.exit));

  return (
    <>
      <Interactive.Div name="Reply bubble" style={{ position: 'absolute', left: size('x'), top: size('y') }}>
        <Bubble width={size('width')} height={size('height')} fill={colors.surface} tail="left" />
      </Interactive.Div>
      <div style={{ position: 'absolute', left: REPLY.typing.x, top: REPLY.typing.y }}>
        <TypingDots />
        {/* Grows with the bubble, so the bubble uncovers the picture instead of the picture stretching. */}
        <div
          style={{
            position: 'absolute',
            left: BUBBLE_PADDING,
            top: BUBBLE_PADDING,
            width: Math.min(size('width') - 2 * BUBBLE_PADDING, SCREENSHOT.width),
            height: Math.min(size('height') - 2 * BUBBLE_PADDING, SCREENSHOT.height),
            overflow: 'hidden',
            borderRadius: 18,
            opacity: screenshotShown,
          }}
        >
          <Img
            name="Issue card screenshot"
            src={issueScreenshot}
            style={{ display: 'block', width: SCREENSHOT.width, maxWidth: 'none' }}
          />
        </div>
      </div>
    </>
  );
};

/** The Issues, each splitting off from the one before it, and the arrows that order them. */
const Plan: FC = () => {
  const frame = useCurrentFrame();
  const out = progress(frame, beats.firstCard, easings.enter);
  const up = progress(frame, beats.firstCardMove, easings.move);
  const first = {
    x: mix(mix(FIRST_CARD.hidden.x, FIRST_CARD.beside.x, out), FIRST_CARD.top.x, up),
    y: mix(FIRST_CARD.beside.y, FIRST_CARD.top.y, up),
  };
  const secondStep = progress(frame, beats.secondCard, easings.enter);
  const second = { x: first.x + STEP.x * secondStep, y: first.y + STEP.y * secondStep };
  const thirdStep = progress(frame, beats.thirdCard, easings.enter);
  const third = { x: second.x + STEP.x * thirdStep, y: second.y + STEP.y * thirdStep };

  return (
    <>
      <BlockedByArrow
        name="Arrow from #41 to #42"
        {...FIRST_CARD.top}
        draw={beats.firstArrow}
        pulse={beats.firstPulse}
      />
      <BlockedByArrow
        name="Arrow from #42 to #43"
        x={FIRST_CARD.top.x + STEP.x}
        y={FIRST_CARD.top.y + STEP.y}
        draw={beats.secondArrow}
        pulse={beats.secondPulse}
      />
      {frame > beats.thirdCard.start && (
        <IssueCard
          number={43}
          title="Email a cart reminder"
          {...third}
          zIndex={1}
          highlights={[
            { start: beats.thirdCard.start, end: beats.checkboxes[0].start },
            { start: beats.landing.start, end: beats.landing.start + 4 },
          ]}
          checkbox={beats.checkboxes[2]}
          blockedBy={{ number: 42, appears: beats.blockedBy }}
        />
      )}
      {frame > beats.secondCard.start && (
        <IssueCard
          number={42}
          title="Restore the cart at sign-in"
          {...second}
          zIndex={2}
          highlights={[
            { start: beats.secondCard.start, end: beats.thirdCard.start },
            { start: beats.firstPulse.end, end: beats.firstPulse.end + 4 },
          ]}
          checkbox={beats.checkboxes[1]}
          blockedBy={{ number: 41, appears: beats.blockedBy }}
        />
      )}
      {frame > beats.firstCard.start && (
        <IssueCard
          number={41}
          title="Keep a shopper's cart between visits"
          {...first}
          // Slides out from behind the reply bubble, then lies on top of it once the bubble grows.
          zIndex={frame < beats.planOpen.start ? -1 : 3}
          highlights={[
            { start: beats.firstCard.start, end: beats.secondCard.start },
            { start: beats.firstPulse.start, end: beats.firstPulse.start + 4 },
          ]}
          checkbox={beats.checkboxes[0]}
        />
      )}
    </>
  );
};

/** One message becomes an ordered plan: a chat request splits into Issues linked by Blocked by arrows. */
export const Scene3: FC = () => (
  <SceneFrame>
    {/* Its own stacking context, so the card behind the reply bubble stays in front of the background. */}
    <AbsoluteFill style={{ isolation: 'isolate' }}>
      <Request />
      <Reply />
      <Plan />
    </AbsoluteFill>
  </SceneFrame>
);
