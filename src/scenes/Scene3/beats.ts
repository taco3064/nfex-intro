import type { LocalizedScene } from '../../storyboard';
import { FPS } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';

/** One change on screen: its first frame, and the frame where it has settled. */
export type Beat = {
  readonly start: number;
  readonly end: number;
};

/** The request must stay up until here: 2 s after the incoming transition uncovers it, plus slack. */
const REQUEST_EARLIEST_EXIT = 75;

/** The longest wait between two visible changes, and between the last one and the scene's end. */
const MAX_STILL_FRAMES = 3 * FPS;

const beat = (start: number, length: number): Beat => ({ start, end: start + length });

/**
 * When everything in the scene happens, in frames. Each beat is placed as a
 * fraction of the sentence it illustrates, so it follows the voice clips when
 * their lengths change.
 */
export const getBeats = (scene: LocalizedScene, manifest?: VoiceManifest | null) => {
  const [chat, split, order] = getSentenceTimings(scene, manifest);
  const within = (sentence: Beat, fraction: number): number =>
    Math.round(sentence.start + (sentence.end - sentence.start) * fraction);
  const span = (sentence: Beat, from: number, to: number): Beat => ({
    start: within(sentence, from),
    end: within(sentence, to),
  });

  const planStart = within(split, 0.3);
  const secondArrow = span(order, 0.35, 0.62);

  // The pulse is the scene's last change. When the scene runs on long after the
  // narration, it moves later so that neither side of it holds still too long.
  const pulseEnd = Math.max(order.end, getSceneFrames(scene) - MAX_STILL_FRAMES);
  const pulseStart = Math.min(
    pulseEnd - (order.end - within(order, 0.65)),
    secondArrow.end + MAX_STILL_FRAMES,
  );
  const pulseMiddle = Math.round((pulseStart + pulseEnd) / 2);

  return {
    /** The typing dots give way to the card screenshot. */
    dotsOut: beat(chat.start, 3),
    screenshotIn: beat(chat.start, 16),
    /** Issue #41 slides out from behind the screenshot. */
    firstCard: beat(split.start, 20),
    requestOut: beat(Math.max(split.start, REQUEST_EARLIEST_EXIT), 12),
    screenshotOut: beat(planStart, 9),
    /** The reply bubble grows into the plan while #41 moves to its top step. */
    planOpen: beat(planStart, 22),
    firstCardMove: beat(planStart + 3, 22),
    secondCard: beat(planStart + 10, 22),
    thirdCard: beat(within(split, 0.55), 22),
    checkboxes: [span(split, 0.7, 0.78), span(split, 0.76, 0.84), span(split, 0.82, 0.9)],
    blockedBy: beat(order.start, 10),
    firstArrow: span(order, 0, 0.28),
    secondArrow,
    /** The pulse runs along the first arrow, then along the second one. */
    firstPulse: { start: pulseStart, end: pulseMiddle },
    secondPulse: { start: pulseMiddle, end: pulseEnd },
    /** The edge of #43 lights up as the pulse lands, then calms down. */
    landing: beat(pulseEnd, 12),
  } as const;
};

export type Beats = ReturnType<typeof getBeats>;
