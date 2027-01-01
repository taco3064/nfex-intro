import type { ApprenticeTextName } from '../storyboard';
import { getPoseIndex } from './scroll-transform';
import { apprenticeCounter } from './timing';

/** The number of brooms in the clay picture on a frame of the counter's shot, and the unit that goes with it. */
export const getBroomCount = (frame: number): { readonly count: number; readonly unit: ApprenticeTextName } => {
  const { from, poses, unit } = apprenticeCounter;
  const count = poses[getPoseIndex(frame, from)];
  if (count === undefined) {
    throw new Error(`The sorcerer's apprentice film has no number of brooms on frame ${frame}.`);
  }
  return { count, unit: count === 1 ? unit.one : unit.many };
};
