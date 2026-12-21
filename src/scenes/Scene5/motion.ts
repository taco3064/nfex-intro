import { interpolate } from 'remotion';
import { easings } from '../../theme';

/** Eased progress from 0 to 1 between two frames, holding at both ends. */
export const progress = (
  frame: number,
  from: number,
  to: number,
  easing: keyof typeof easings,
): number => interpolate(frame, [from, to], [0, 1], {
  easing: easings[easing],
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
});
