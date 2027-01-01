import { go } from '../menu-short/motion';
import { easings } from '../theme';
import { APPRENTICE_POSE_FRAMES, apprenticeEnd, apprenticeStroke } from './timing';
import type { ApprenticeScroll } from './timing';

type Time = {
  readonly from: number;
  /** The first frame after. */
  readonly to: number;
};

/** The scale that a title reaches before it settles at 1. */
export const TITLE_PEAK_SCALE = 1.09;
const TITLE_GROW_FRAMES = 5;
const TITLE_SETTLE_FRAMES = 7;

const SCROLL_FADE_FRAMES = 4;

export const isShown = (frame: number, { from, to }: Time): boolean => frame >= from && frame < to;

/** A title grows from nothing to a little over its size, settles, and then stands still until the cut. */
export const getTitleScale = (frame: number, { from }: Time): number => {
  const grown = go(frame, from, TITLE_GROW_FRAMES);
  const settled = go(frame, from + TITLE_GROW_FRAMES, TITLE_SETTLE_FRAMES, easings.move);
  return TITLE_PEAK_SCALE * grown - (TITLE_PEAK_SCALE - 1) * settled;
};

/**
 * The opacity of the words on the scroll. They fade in when the scroll comes into the picture
 * during its shot, and are there at once when it is there from the shot's first frame.
 */
export const getScrollOpacity = (frame: number, { corners }: Pick<ApprenticeScroll, 'corners'>, shotFrom: number): number => {
  const firstPose = corners.findIndex(pose => pose !== null);
  return firstPose === 0 ? 1 : go(frame, shotFrom + firstPose * APPRENTICE_POSE_FRAMES, SCROLL_FADE_FRAMES);
};

/** How much of the red stroke is drawn, in pixels from its left end. */
export const getStrokeLength = (frame: number): number =>
  apprenticeStroke.width * go(frame, apprenticeStroke.from, apprenticeStroke.frames, easings.move);

/** The opacity of the end card, which stays until the last frame of the film. */
export const getEndOpacity = (frame: number): number => go(frame, apprenticeEnd.from, apprenticeEnd.fadeFrames);
