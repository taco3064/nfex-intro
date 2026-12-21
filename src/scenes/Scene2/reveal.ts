import { interpolate } from 'remotion';
import { easings } from '../../theme';
import { EXIT_FRAMES } from './cues';
import type { TextSpan } from './cues';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** How much of a text is on screen at a frame, from 0 to 1. */
export const getReveal = (frame: number, { enter, readable, leave }: TextSpan): number => {
  if (leave !== null && frame >= leave) {
    return interpolate(frame, [leave, leave + EXIT_FRAMES], [1, 0], { ...clamp, easing: easings.exit });
  }
  if (frame >= readable) {
    return 1;
  }
  return interpolate(frame, [enter, readable], [0, 1], { ...clamp, easing: easings.enter });
};
