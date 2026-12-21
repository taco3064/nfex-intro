import type { SentenceTiming } from '../../timing';

/** The scene's visible changes, in frames from the scene's start, in the order they happen. */
export type Beats = {
  /** The merged change lands on the start point and the run sets off. */
  readonly runStart: number;
  readonly testRun: number;
  readonly testPass: number;
  readonly deployRun: number;
  readonly deployPass: number;
  readonly e2eRun: number;
  readonly e2eFail: number;
  readonly cardIn: number;
  /** The return arrow leaves the card. */
  readonly arrowStart: number;
  /** The arrow reaches the owner, who sends the fix up to the line's start. */
  readonly ownerReached: number;
  /** The fix reaches the line and the green run sets off. */
  readonly greenStart: number;
  readonly greenEnd: number;
  /** The card is marked fixed and the whole loop turns green. */
  readonly loopClosed: number;
};

export const CARD_IN_FRAMES = 16;

/** Short enough to finish in the 15 frames that always follow the narration. */
export const LOOP_CLOSE_FRAMES = 14;

/** Longest time the finished picture may stand still: 3 seconds. */
const MAX_HOLD_FRAMES = 90;

/** Places every beat inside the sentence it illustrates, so it follows any clip length. */
export const getBeats = (
  timings: readonly Pick<SentenceTiming, 'start' | 'end'>[],
  sceneFrames: number,
): Beats => {
  const [run, failure, green] = timings;
  const at = ({ start, end }: Pick<SentenceTiming, 'start' | 'end'>, fraction: number): number =>
    Math.round(start + (end - start) * fraction);

  return {
    runStart: run.start,
    testRun: at(run, 0.36),
    testPass: at(run, 0.48),
    deployRun: at(run, 0.56),
    deployPass: at(run, 0.68),
    e2eRun: at(run, 0.78),
    e2eFail: failure.start,
    cardIn: at(failure, 0.25),
    arrowStart: at(failure, 0.5),
    ownerReached: at(failure, 0.85),
    greenStart: green.start,
    greenEnd: at(green, 0.7),
    loopClosed: Math.max(green.end, sceneFrames - MAX_HOLD_FRAMES),
  };
};
