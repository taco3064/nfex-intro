import type { FC } from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { ResultFrame } from '../../components/ResultFrame';
import { TRANSITION_FRAMES } from '../../storyboard';
import type { Language } from '../../storyboard';
import { easings } from '../../theme';
import { COLD_OPEN_HOLD_FRAMES } from './coldOpenBeats';

/**
 * The result frame, leaving the way the film's scene wipes look: the edge sweeps from left to right
 * over TRANSITION_FRAMES with the transitions' easing, uncovering what lies beneath.
 */
const LeavingResult: FC<{ readonly language: Language }> = ({ language }) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [COLD_OPEN_HOLD_FRAMES, COLD_OPEN_HOLD_FRAMES + TRANSITION_FRAMES], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easings.move,
  });
  return (
    <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${progress}%)` }}>
      <ResultFrame language={language} />
    </AbsoluteFill>
  );
};

/**
 * The short's result frame and tagline laid over the start of the vertical scene 1: on screen from
 * the first frame, held for COLD_OPEN_HOLD_FRAMES, then wiped away to show the opening beneath,
 * which keeps running on the scene's own frames the whole time.
 */
export const ColdOpen: FC<{ readonly language: Language }> = ({ language }) => (
  <Sequence name="Result frame" durationInFrames={COLD_OPEN_HOLD_FRAMES + TRANSITION_FRAMES}>
    <LeavingResult language={language} />
  </Sequence>
);
