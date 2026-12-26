import type { CSSProperties } from 'react';
import { interpolate } from 'remotion';
import { easings } from '../theme';

/** Goes from 0 to 1 over `duration` frames from `start`, on one of the theme's curves. */
export const go = (frame: number, start: number, duration = 14, easing = easings.enter): number =>
  interpolate(frame, [start, start + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  });

/** Comes up from `distance` px below while it fades in, as `progress` goes from 0 to 1. */
export const rise = (progress: number, distance = 60): CSSProperties => ({
  opacity: Math.min(1, progress * 1.6),
  transform: `translateY(${(1 - progress) * distance}px)`,
});
