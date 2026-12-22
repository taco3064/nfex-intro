import type { FC } from 'react';
import { AbsoluteFill, Img, Interactive, interpolate, useCurrentFrame } from 'remotion';
import issueScreenshot from '../../../assets/cards/issue-head-dark.png';
import { SceneFrame } from '../../components/SceneFrame';
import { getScene, inLanguage } from '../../storyboard';
import { colors, easings, fontSizes } from '../../theme';
import type { SceneProps } from '../props';
import { getBeats } from './beats';
import type { Beat, Beats } from './beats';
import { BlockedByArrow } from './BlockedByArrow';
import { Bubble } from './Bubble';
import { IssueCard } from './IssueCard';
import { BUBBLE_PADDING, layouts, REQUEST } from './layout';
import type { Box, Scene3Layout } from './layout';

/** How far a beat has come, from 0 to 1, along one of the theme's curves. */
const progress = (frame: number, { start, end }: Beat, easing: (t: number) => number): number =>
  interpolate(frame, [start, end], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

const mix = (from: number, to: number, amount: number): number => from + (to - from) * amount;

type RequestProps = {
  readonly beats: Beats;
  readonly layout: Scene3Layout;
  readonly width: number;
  readonly text: string;
};

const Request: FC<RequestProps> = ({ beats, layout, width, text }) => {
  const frame = useCurrentFrame();
  const { height } = REQUEST;
  return (
    <Interactive.Div
      name="Request bubble"
      style={{
        position: 'absolute',
        right: layout.request.right,
        top: layout.request.top,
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
          whiteSpace: 'pre',
        }}
      >
        {text}
      </div>
    </Interactive.Div>
  );
};

/** Three dots that hop one after another while Nibfin is typing. */
const TypingDots: FC<{ readonly beats: Beats; readonly box: Box }> = ({ beats, box }) => {
  const frame = useCurrentFrame();
  return (
    <svg
      width={box.width}
      height={box.height}
      style={{ position: 'absolute', opacity: 1 - progress(frame, beats.dotsOut, easings.exit) }}
    >
      {[0, 1, 2].map((index) => {
        const up = { start: index * 3, end: index * 3 + 5 };
        const down = { start: up.end, end: up.end + 5 };
        const lift = progress(frame, up, easings.move) - progress(frame, down, easings.move);
        return (
          <circle
            key={index}
            cx={box.width / 2 + (index - 1) * 40}
            cy={box.height / 2 - 14 * lift}
            r={11}
            fill={colors.secondary}
          />
        );
      })}
    </svg>
  );
};

/** One bubble all along: it grows from the dots to the screenshot, then to the whole plan. */
const Reply: FC<{ readonly beats: Beats; readonly layout: Scene3Layout }> = ({ beats, layout }) => {
  const frame = useCurrentFrame();
  const { reply, screenshot } = layout;
  const opened = progress(frame, beats.screenshotIn, easings.enter);
  const planned = progress(frame, beats.planOpen, easings.move);
  const size = (key: keyof Box): number =>
    mix(mix(reply.typing[key], reply.screenshot[key], opened), reply.plan[key], planned);
  const screenshotShown = opened * (1 - progress(frame, beats.screenshotOut, easings.exit));

  return (
    <>
      <Interactive.Div name="Reply bubble" style={{ position: 'absolute', left: size('x'), top: size('y') }}>
        <Bubble width={size('width')} height={size('height')} fill={colors.surface} tail="left" />
      </Interactive.Div>
      <div style={{ position: 'absolute', left: reply.typing.x, top: reply.typing.y }}>
        <TypingDots beats={beats} box={reply.typing} />
        {/* Grows with the bubble, so the bubble uncovers the picture instead of the picture stretching. */}
        <div
          style={{
            position: 'absolute',
            left: BUBBLE_PADDING,
            top: BUBBLE_PADDING,
            width: Math.min(size('width') - 2 * BUBBLE_PADDING, screenshot.width),
            height: Math.min(size('height') - 2 * BUBBLE_PADDING, screenshot.height),
            overflow: 'hidden',
            borderRadius: 18,
            opacity: screenshotShown,
          }}
        >
          <Img
            name="Issue card screenshot"
            src={issueScreenshot}
            style={{ display: 'block', width: screenshot.width, maxWidth: 'none' }}
          />
        </div>
      </div>
    </>
  );
};

type PlanProps = {
  readonly beats: Beats;
  readonly layout: Scene3Layout;
  readonly titles: Readonly<Record<'firstIssue' | 'secondIssue' | 'thirdIssue', string>>;
};

/** The Issues, each splitting off from the one before it, and the arrows that order them. */
const Plan: FC<PlanProps> = ({ beats, layout, titles }) => {
  const frame = useCurrentFrame();
  const { firstCard, step, arrow } = layout;
  const out = progress(frame, beats.firstCard, easings.enter);
  const up = progress(frame, beats.firstCardMove, easings.move);
  const first = {
    x: mix(mix(firstCard.hidden.x, firstCard.beside.x, out), firstCard.top.x, up),
    y: mix(mix(firstCard.hidden.y, firstCard.beside.y, out), firstCard.top.y, up),
  };
  const secondStep = progress(frame, beats.secondCard, easings.enter);
  const second = { x: first.x + step.x * secondStep, y: first.y + step.y * secondStep };
  const thirdStep = progress(frame, beats.thirdCard, easings.enter);
  const third = { x: second.x + step.x * thirdStep, y: second.y + step.y * thirdStep };

  return (
    <>
      <BlockedByArrow
        name="Arrow from #41 to #42"
        {...firstCard.top}
        step={step}
        kind={arrow}
        draw={beats.firstArrow}
        pulse={beats.firstPulse}
      />
      <BlockedByArrow
        name="Arrow from #42 to #43"
        x={firstCard.top.x + step.x}
        y={firstCard.top.y + step.y}
        step={step}
        kind={arrow}
        draw={beats.secondArrow}
        pulse={beats.secondPulse}
      />
      {frame > beats.thirdCard.start && (
        <IssueCard
          number={43}
          title={titles.thirdIssue}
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
          title={titles.secondIssue}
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
          title={titles.firstIssue}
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
export const Scene3: FC<SceneProps> = ({ language, orientation }) => {
  const scene = inLanguage(getScene('Scene3'), language);
  const beats = getBeats(scene);
  const layout = layouts[orientation];
  return (
    <SceneFrame orientation={orientation}>
      {/* Its own stacking context, so the card behind the reply bubble stays in front of the background. */}
      <AbsoluteFill style={{ isolation: 'isolate' }}>
        <Request beats={beats} layout={layout} width={REQUEST.width[language]} text={scene.texts.request} />
        <Reply beats={beats} layout={layout} />
        <Plan beats={beats} layout={layout} titles={scene.texts} />
      </AbsoluteFill>
    </SceneFrame>
  );
};
