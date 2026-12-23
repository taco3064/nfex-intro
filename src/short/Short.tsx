import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { wipe } from '@remotion/transitions/wipe';
import type { FC } from 'react';
import { ResultFrame } from '../components/ResultFrame';
import { TRANSITION_FRAMES } from '../storyboard';
import type { Language } from '../storyboard';
import { easings } from '../theme';
import { Body } from './Body';
import { EndCard } from './EndCard';
import { ShortNarration } from './Narration';
import { ShortSoundtrack } from './Soundtrack';
import { getShortParts } from './timing';

/** TransitionSeries only takes its own elements as children, so the wipe is an element, not a component. */
const wipeTransition = (
  <TransitionSeries.Transition
    presentation={wipe()}
    timing={linearTiming({ durationInFrames: TRANSITION_FRAMES, easing: easings.move })}
  />
);

/**
 * The vertical short in one language: the result, the story of one Issue and the end card, each
 * wiping over the one before it, with the narration, its captions and the sounds on top. The
 * first two parts run on for the length of the wipe that covers them, so the short stays as long
 * as its parts added up.
 */
export const Short: FC<{ readonly language: Language }> = ({ language }) => {
  const { result, body, end } = getShortParts(language);
  return (
    <>
      <TransitionSeries>
        <TransitionSeries.Sequence name="Result" durationInFrames={result.frames + TRANSITION_FRAMES}>
          <ResultFrame language={language} />
        </TransitionSeries.Sequence>
        {wipeTransition}
        <TransitionSeries.Sequence name="Story" durationInFrames={body.frames + TRANSITION_FRAMES}>
          <Body language={language} />
        </TransitionSeries.Sequence>
        {wipeTransition}
        <TransitionSeries.Sequence name="End card" durationInFrames={end.frames}>
          <EndCard language={language} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <ShortNarration language={language} />
      <ShortSoundtrack language={language} />
    </>
  );
};
