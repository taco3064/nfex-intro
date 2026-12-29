import { interpolate } from 'remotion';
import type { UpgradeTextTiming } from './timing';

/**
 * The center of a text's plate on a frame of the film. A text with a path follows something in the
 * picture: it goes in a straight line from each point to the next, on every frame, and stays at the
 * first point before the path and at the last one after it. Every other text stays at its center.
 */
export const getTextCenter = (frame: number, { center, path }: Pick<UpgradeTextTiming, 'center' | 'path'>): UpgradeTextTiming['center'] => {
  if (!path) {
    return center;
  }
  const frames = path.map(([at]) => at);
  const options = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
  return [
    interpolate(frame, frames, path.map(([, x]) => x), options),
    interpolate(frame, frames, path.map(([, , y]) => y), options),
  ];
};
