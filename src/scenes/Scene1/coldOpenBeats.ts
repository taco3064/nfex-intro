import { FPS, TRANSITION_FRAMES } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import type { VoiceManifest } from '../../timing';
import { CLOSE_FRAMES, getBeats } from './beats';
import type { Beats } from './beats';

/**
 * In the vertical films, scene 1 opens on the short's result frame. It is fully on screen from the
 * first frame for this long, so its tagline can be read, and then wipes away over
 * TRANSITION_FRAMES.
 */
export const COLD_OPEN_HOLD_FRAMES = 2 * FPS;

/**
 * Scene 1's beats for the vertical films. The opening under the result frame waits until the frame
 * starts to leave: "Close the chat." and the closing chat window start as the wipe starts, the
 * close is shortened so the second line and the token still set off with their sentence, and the
 * logo and its journey keep the beats of the landscape film.
 */
export const getVerticalBeats = (scene: LocalizedScene, manifest?: VoiceManifest | null): Beats => {
  const beats = getBeats(scene, manifest);
  const closeStart = Math.max(beats.closeStart, COLD_OPEN_HOLD_FRAMES);
  const moveStart = Math.max(beats.moveStart, closeStart + TRANSITION_FRAMES);
  return {
    ...beats,
    messageSettled: Math.min(beats.messageSettled, closeStart),
    closeStart,
    closeEnd: Math.min(closeStart + CLOSE_FRAMES, moveStart),
    moveStart,
  };
};
