import { interpolate } from 'remotion';
import { easings } from '../../theme';

/** Goes from 0 to 1 along a theme curve and holds both ends, so the scene can rest on any frame. */
export const progress = (
  frame: number,
  start: number,
  duration: number,
  curve: keyof typeof easings,
): number => interpolate(frame, [start, start + duration], [0, 1], {
  easing: easings[curve],
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});

export const mix = (from: number, to: number, amount: number): number => from + (to - from) * amount;
