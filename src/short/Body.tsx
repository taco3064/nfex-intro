import type { FC, ReactNode } from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { CheckBadge } from '../components/ResultFrame';
import { SceneFrame } from '../components/SceneFrame';
import { getBeats } from '../scenes/Scene4/beats';
import { Station } from '../scenes/Scene4/Station';
import { verticalLayout } from '../scenes/Scene4/verticalLayout';
import { getCardPosition, WorkCard } from '../scenes/Scene4/WorkCard';
import { IssueCard } from '../scenes/Scene3/IssueCard';
import { layouts } from '../scenes/Scene3/layout';
import { getScene, inLanguage } from '../storyboard';
import type { Language } from '../storyboard';
import { easings } from '../theme';
import type { SentenceTiming } from '../timing';
import { getShortParts, getShortSentenceTimings } from './timing';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** How long an Issue card of the plan takes to come up into place. */
const CARD_ENTER_FRAMES = 15;

/** How long the plan's cards take to leave, ending as the station starts to come in. */
const PLAN_EXIT_FRAMES = 8;

/** Where, as a share of its sentence, the green check comes onto the merged card: near "verified". */
const CHECK_SHARE = 0.45;

const CHECK_RADIUS = 36;

const at = ({ start, end }: SentenceTiming, share: number): number => Math.round(start + (end - start) * share);

/** Rises into place from `start` and fades out over `exit`. */
const Entering: FC<{ readonly start: number; readonly exit: readonly [number, number]; readonly children: ReactNode }> = ({
  start,
  exit,
  children,
}) => {
  const frame = useCurrentFrame();
  const entered = interpolate(frame, [start, start + CARD_ENTER_FRAMES], [0, 1], { ...clamp, easing: easings.enter });
  return (
    <AbsoluteFill
      style={{
        opacity: (frame < start ? 0 : 1) * interpolate(frame, exit, [1, 0], { ...clamp, easing: easings.exit }),
        translate: `0px ${40 * (1 - entered)}px`,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/** Comes in over `span` and stays. */
const FadingIn: FC<{ readonly span: readonly [number, number]; readonly children: ReactNode }> = ({ span, children }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: interpolate(frame, span, [0, 1], { ...clamp, easing: easings.enter }) }}>
      {children}
    </AbsoluteFill>
  );
};

/**
 * The story of the short, in frames relative to its own start. While Nibfin splits the work, two
 * of scene 3's Issue cards come up. They leave as that sentence ends; in the pause after it, scene
 * 4's station comes in with the first Issue as scene 4's card. The card drops onto the rail, passes
 * Shape, Deliver, Review and Merge and turns into the merged PR. While the last sentence of the story
 * plays, the station outline lights up, a green check lands on the PR and the outline settles again.
 */
export const Body: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  const { body } = getShortParts(language);
  const [split, pickUp, build, carry] = getShortSentenceTimings(language).map(timing => ({
    ...timing,
    start: timing.start - body.from,
    end: timing.end - body.from,
  }));
  const plan = inLanguage(getScene('Scene3'), language).texts;
  const station = inLanguage(getScene('Scene4'), language).texts;
  const beats = getBeats([pickUp, build, carry], body.frames);
  const { firstCard, step } = layouts.vertical;
  const second = { x: firstCard.top.x + step.x, y: firstCard.top.y + step.y };
  // The plan leaves as its sentence ends, and the station comes in during the pause before the next one.
  const planExit: [number, number] = [split.end - PLAN_EXIT_FRAMES, split.end];
  const handOver: [number, number] = [split.end, pickUp.start];
  const checkStart = at(carry, CHECK_SHARE);
  const restingCard = getCardPosition(body.frames, beats, verticalLayout);

  return (
    <SceneFrame orientation="vertical">
      <Entering start={split.start} exit={planExit}>
        <IssueCard
          number={41}
          title={plan.firstIssue}
          {...firstCard.top}
          zIndex={1}
          highlights={[{ start: split.start, end: at(split, 0.3) }]}
          checkbox={{ start: at(split, 0.7), end: at(split, 0.8) }}
        />
      </Entering>
      <Entering start={at(split, 0.3)} exit={planExit}>
        <IssueCard
          number={42}
          title={plan.secondIssue}
          {...second}
          zIndex={1}
          highlights={[{ start: at(split, 0.3), end: split.end }]}
          checkbox={{ start: at(split, 0.76), end: at(split, 0.86) }}
        />
      </Entering>
      <FadingIn span={[handOver[0], handOver[1] + 6]}>
        <Station beats={beats} layout={verticalLayout} />
      </FadingIn>
      <FadingIn span={handOver}>
        <WorkCard beats={beats} layout={verticalLayout} texts={station} />
      </FadingIn>
      {frame >= checkStart && (
        <CheckBadge
          x={restingCard.x + verticalLayout.card.width / 2 - 6}
          y={restingCard.y + verticalLayout.card.height / 2 - 6}
          radius={CHECK_RADIUS}
          start={checkStart}
        />
      )}
    </SceneFrame>
  );
};
