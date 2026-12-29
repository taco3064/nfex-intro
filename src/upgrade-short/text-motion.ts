import { go } from '../menu-short/motion';
import { easings } from '../theme';
import { UPGRADE_SHORT_FRAMES } from './timing';
import type { UpgradeTextTiming } from './timing';

/** How a text differs from its settled place and look on one frame. */
export type TextMotion = {
  readonly scale: number;
  /** The distance from the text's center in pixels. */
  readonly x: number;
  readonly y: number;
  readonly opacity: number;
};

const POP_FRAMES = 6;
const POP_SCALE = 0.6;
const SLAM_FRAMES = 5;
const SLAM_SCALE = 2;
/** The shake starts when a shout lands and is over this many frames later. */
const SHAKE_FRAMES = 7;
const SHAKE_X = 14;
const SHAKE_Y = 8;
/** A text changes on this many frames before `to`. */
const LEAVE_FRAMES = 4;
const LEAVE_SCALE = 0.85;

const settled: TextMotion = { scale: 1, x: 0, y: 0, opacity: 1 };

const popIn = (age: number): TextMotion => ({
  ...settled,
  scale: POP_SCALE + (1 - POP_SCALE) * go(age, 0, POP_FRAMES),
});

const slamIn = (age: number): TextMotion => {
  const scale = SLAM_SCALE + (1 - SLAM_SCALE) * go(age, 0, SLAM_FRAMES);
  const shakeAge = age - SLAM_FRAMES;
  if (shakeAge < 0 || shakeAge >= SHAKE_FRAMES) {
    return { ...settled, scale };
  }
  const strength = 1 - go(shakeAge, 0, SHAKE_FRAMES, easings.move);
  // Changes sides on every frame sideways and on every second frame up and down.
  const sideways = shakeAge % 2 === 0 ? 1 : -1;
  const upwards = shakeAge % 4 < 2 ? 1 : -1;
  return { ...settled, scale, x: sideways * SHAKE_X * strength, y: upwards * SHAKE_Y * strength };
};

/**
 * A text's motion on a frame of the film, or null when the text is not on screen. Shouts slam in
 * and shake; the others pop in. Every text is opaque from its first frame, stands still at its
 * place, and shrinks and fades in its last few frames. A text that ends with the film stays to the end.
 */
export const getTextMotion = (frame: number, { from, to, style }: Pick<UpgradeTextTiming, 'from' | 'to' | 'style'>): TextMotion | null => {
  if (frame < from || frame >= to) {
    return null;
  }
  // The last frame that stands still. The text would be gone exactly at `to`.
  const leaveFrom = to - LEAVE_FRAMES - 1;
  // The film's last texts stay readable up to its last frame, so they have no exit.
  if (frame > leaveFrom && to < UPGRADE_SHORT_FRAMES) {
    const duration = to - leaveFrom;
    return {
      ...settled,
      scale: 1 - (1 - LEAVE_SCALE) * go(frame, leaveFrom, duration, easings.exit),
      // The exit curve would still be mostly opaque on the last frame; this one fades evenly enough to be seen.
      opacity: 1 - go(frame, leaveFrom, duration, easings.move),
    };
  }
  // The film opens on a finished picture, so its first text has no entrance.
  if (from === 0) {
    return settled;
  }
  return style === 'shout' ? slamIn(frame - from) : popIn(frame - from);
};
