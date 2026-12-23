import { FPS } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getLogoCueFrame, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';

/** How long an element takes to come on screen, in frames. */
export const ENTER_FRAMES = 15;

/** How long the chat window takes to shrink into the token. */
export const CLOSE_FRAMES = 24;

/** The logo is given this long to be recognised before it sets off. */
const LOGO_SETTLE_FRAMES = 8;

/** The journey takes no longer than this, so the picture never goes more than 3 s without a change. */
const LONGEST_CARRY_FRAMES = 3 * FPS;

/** The frames, relative to the scene, where each part of the animation starts or ends. */
export type Beats = {
  /** The new message has arrived; it slides in from the scene's first frame. */
  readonly messageSettled: number;
  /** "Close the chat." enters and the chat window starts to close. */
  readonly closeStart: number;
  readonly closeEnd: number;
  /** "Your project keeps moving." enters, the track appears and the token sets off. */
  readonly moveStart: number;
  /** The logo takes over from the token. */
  readonly logoStart: number;
  /** The logo sets off from where it took over towards the final stop. */
  readonly carryStart: number;
  /** It arrives when its sentence ends, or 3 s after setting off if the sentence is longer. */
  readonly carryEnd: number;
};

/** Derives every beat from the narration, so the animation follows the sentences when they change length. */
export const getBeats = (scene: LocalizedScene, manifest?: VoiceManifest | null): Beats => {
  const [close, move, carry] = getSentenceTimings(scene, manifest);
  const logoStart = getLogoCueFrame(scene, manifest);
  const carryStart = logoStart + LOGO_SETTLE_FRAMES;
  return {
    messageSettled: close.start,
    closeStart: close.start,
    closeEnd: Math.min(close.start + CLOSE_FRAMES, move.start),
    moveStart: move.start,
    logoStart,
    carryStart,
    carryEnd: Math.min(carry.end, carryStart + LONGEST_CARRY_FRAMES),
  };
};
