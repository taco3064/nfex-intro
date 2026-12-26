import type { Language } from '../storyboard';
import { easings } from '../theme';
import { go } from './motion';
import { recordings } from './Order';
import type { Tap } from './Phone';
import { getMenuSentenceTiming } from './timing';

/** The recorded order plays a little faster than it was filmed. */
export const GUEST_SPEED = 1.15;

/** The frame of part 6 where the phone comes in and its recording starts: the first one of the part's sentence. */
export const getGuestStart = (language: Language): number => getMenuSentenceTiming('guest', language).start;

/** How far the phone has come in at a frame of the part, from 0, where it is hidden, to 1. */
export const getPhoneProgress = (language: Language, frame: number): number => go(frame, getGuestStart(language), 16);

/**
 * The tap on screen at a frame of the part. Its marker comes down from 7 to 1 recorded frames
 * before the tap, and lifts off from 1 to 5 frames after it.
 */
export const findTap = (language: Language, frame: number): Tap | undefined => {
  const played = frame - getGuestStart(language);
  return recordings[language].taps
    .map(({ frame: tapFrame, x, y }) => {
      const down = go(played, (tapFrame - 7) / GUEST_SPEED, 6 / GUEST_SPEED, easings.enter);
      const up = go(played, (tapFrame + 1) / GUEST_SPEED, 4 / GUEST_SPEED, easings.exit);
      return { x, y, progress: down * (1 - up) };
    })
    .find(({ progress }) => progress > 0);
};
