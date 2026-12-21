import type { Scene } from '../../storyboard';
import { getLogoCueFrame, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';

/** How long an element takes to come on screen, in frames. */
export const ENTER_FRAMES = 15;

/** How long the chat window takes to shrink into the token. */
const CLOSE_FRAMES = 24;

/** The logo is given this long to be recognised before it sets off. */
const LOGO_SETTLE_FRAMES = 8;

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
  /** The logo travels from where it took over to the final stop. */
  readonly carryStart: number;
  readonly carryEnd: number;
};

/** Derives every beat from the narration, so the animation follows the sentences when they change length. */
export const getBeats = (scene: Scene, manifest?: VoiceManifest | null): Beats => {
  const [close, move, carry] = getSentenceTimings(scene, manifest);
  const logoStart = getLogoCueFrame(scene, manifest);
  return {
    messageSettled: close.start,
    closeStart: close.start,
    closeEnd: Math.min(close.start + CLOSE_FRAMES, move.start),
    moveStart: move.start,
    logoStart,
    carryStart: logoStart + LOGO_SETTLE_FRAMES,
    carryEnd: carry.end,
  };
};
