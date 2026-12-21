import { FPS } from '../../storyboard';
import type { SentenceTiming } from '../../timing';

/** First and last frame of one movement, relative to the start of the scene. */
export type Span = readonly [start: number, end: number];

export type Beats = {
  /** The Issue card drops from the top zone into the station… */
  readonly cardDrop: Span;
  /** …and slides to the start of the rail. */
  readonly cardSlide: Span;
  readonly bubbleExit: Span;
  readonly labelsEnter: Span;
  /** The card's moves to Shape, Deliver, Review and Merge, in that order. */
  readonly moves: readonly [Span, Span, Span, Span];
  /** Each stop's tick, in the same order. The last one comes with the merge. */
  readonly ticks: readonly [Span, Span, Span, Span];
  /** The Issue card turns into the merged PR. */
  readonly merge: Span;
  readonly labelsExit: Span;
  /** The first statement line enters and the station outline takes the accent. */
  readonly statementFirstLine: Span;
  readonly statementSecondLine: Span;
  /** The underline draws and takes the accent over from the station outline. */
  readonly underline: Span;
};

/** Where the card sets off for each stop, as a share of the second sentence: near the word naming it. */
const MOVE_STARTS = [0.02, 0.22, 0.42, 0.64] as const;
const MOVE_SHARE = 0.13;
const MERGE_START = 0.8;
const MERGE_SHARE = 0.1;

/**
 * "with" and "Claude" are the seventh and tenth of the third sentence's eleven words. The Chinese
 * sentence says them at nearly the same shares: 用 is its 11th word of 18, Claude its 15th.
 */
const WITH_START = 6 / 11;
const CLAUDE_START = 9 / 11;

const ENTER_FRAMES = 18;
const LABELS_ENTER_FRAMES = 12;
const TICK_FRAMES = 8;

/** The last change starts no earlier than this before the scene ends, so the end never stands still for 3 s. */
const LONGEST_HOLD_FRAMES = 84;

/** Every text stays at least this long after it has entered, so it can be read. */
const SHORTEST_TEXT_FRAMES = 2 * FPS;

/** The frames of every change in the scene, derived from its three sentences and its length. */
export const getBeats = (timings: readonly SentenceTiming[], sceneFrames: number): Beats => {
  if (timings.length !== 3) {
    throw new Error(`Scene 4 is timed to 3 sentences, not ${timings.length}.`);
  }
  const [pickUp, build, own] = timings;

  const at = ({ start, end }: SentenceTiming, share: number): number =>
    Math.round(start + (end - start) * share);
  const during = (sentence: SentenceTiming, from: number, share: number): Span =>
    [at(sentence, from), at(sentence, from + share)];
  const lasting = (start: number, frames: number): Span => [start, start + frames];

  const [toShape, toDeliver, toReview, toMerge] = MOVE_STARTS;
  const merge = during(build, MERGE_START, MERGE_SHARE);

  return {
    cardDrop: during(pickUp, 0, 0.3),
    cardSlide: during(pickUp, 0.2, 0.4),
    bubbleExit: [pickUp.end, build.start],
    labelsEnter: lasting(build.start, LABELS_ENTER_FRAMES),
    moves: [
      during(build, toShape, MOVE_SHARE),
      during(build, toDeliver, MOVE_SHARE),
      during(build, toReview, MOVE_SHARE),
      during(build, toMerge, MOVE_SHARE),
    ],
    // A stage is complete when the card leaves it for the next one.
    ticks: [
      lasting(at(build, toDeliver), TICK_FRAMES),
      lasting(at(build, toReview), TICK_FRAMES),
      lasting(at(build, toMerge), TICK_FRAMES),
      merge,
    ],
    merge,
    labelsExit: [build.end, own.start],
    statementFirstLine: lasting(own.start, ENTER_FRAMES),
    // Arrives with its word, or earlier when a long sentence would leave too little time to read it.
    statementSecondLine: lasting(
      Math.min(at(own, WITH_START), sceneFrames - SHORTEST_TEXT_FRAMES - ENTER_FRAMES),
      ENTER_FRAMES,
    ),
    underline: lasting(
      Math.max(at(own, CLAUDE_START), sceneFrames - LONGEST_HOLD_FRAMES),
      ENTER_FRAMES,
    ),
  };
};
