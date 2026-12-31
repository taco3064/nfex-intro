import type { FrameRange } from './mix';

/** Frames in which a sound plays at its open level times the factor. */
export type SteppedBackRange = FrameRange & { readonly factor: number };

/**
 * The factor on a sound's open level at a frame: a range's own factor on all of its frames, and 1
 * from `rampFrames` away from it, which need not be a whole number. Near two ranges, the lower
 * value wins.
 */
export const getStepBackFactor = (frame: number, ranges: readonly SteppedBackRange[], rampFrames: number): number =>
  Math.min(...ranges.map(({ start, end, factor }) => {
    const distance = Math.max(start - frame, frame - (end - 1), 0);
    // Equal steps in decibels sound even; equal steps in volume would not.
    return factor ** (1 - Math.min(1, distance / rampFrames));
  }));
