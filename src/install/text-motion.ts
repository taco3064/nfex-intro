import type { CSSProperties } from 'react';
import { go } from '../menu-short/motion';
import { easings } from '../theme';

/** How a text differs from its settled place and look on one frame. */
export type TextMotion = {
  /** The distance below its place in pixels. */
  readonly y: number;
  readonly scale: number;
  readonly opacity: number;
};

type Time = {
  readonly from: number;
  /** The first frame after. */
  readonly to: number;
};

/** The labels of the vitruvian shot have no plate, and the clay behind them was measured down to this distance below them. */
export const RISE_DISTANCE = 24;
const RISE_FRAMES = 14;

/** A stop shrinks from this factor on its size to its size. */
export const STOP_SCALE = 1.18;
const STOP_FRAMES = 14;
const STOP_FADE_FRAMES = 4;

const CONNECTOR_FRAMES = 7;

const isShown = (frame: number, { from, to }: Time): boolean => frame >= from && frame < to;

/** Comes up from a little below while it fades in, then stands still until the cut. Null while it is not on screen. */
export const getRiseMotion = (frame: number, time: Time): TextMotion | null => {
  if (!isShown(frame, time)) {
    return null;
  }
  const progress = go(frame, time.from, RISE_FRAMES);
  return { y: (1 - progress) * RISE_DISTANCE, scale: 1, opacity: Math.min(1, progress * 1.6) };
};

/** A stop of the strip lands from above its size, then stands still until the cut. Null while it is not on screen. */
export const getStopMotion = (frame: number, time: Time): TextMotion | null => {
  if (!isShown(frame, time)) {
    return null;
  }
  return {
    y: 0,
    scale: STOP_SCALE - (STOP_SCALE - 1) * go(frame, time.from, STOP_FRAMES, easings.move),
    opacity: go(frame, time.from, STOP_FADE_FRAMES),
  };
};

/** How much of the line to a stop is drawn, from 0 to 1. It starts with the stop. */
export const getConnectorProgress = (frame: number, time: Time): number =>
  isShown(frame, time) ? go(frame, time.from, CONNECTOR_FRAMES, easings.move) : 0;

/** The style that draws a motion. */
export const getMotionStyle = ({ y, scale, opacity }: TextMotion): CSSProperties => ({
  opacity,
  transform: `translateY(${y}px) scale(${scale})`,
});
