import type { ApprenticeTextName } from '../storyboard';
import { APPRENTICE_POSE_FRAMES, apprenticeCounter } from './timing';

/**
 * The number of brooms on a frame of the counter's shot, and the unit that goes with it. It is the
 * list's number for the nearest pose, so each one comes one frame before its pose starts: the
 * reference pictures already show the next number on that frame, such as 2 on frame 560.
 */
export const getBroomCount = (frame: number): { readonly count: number; readonly unit: ApprenticeTextName } => {
  const { from, to, poses, unit } = apprenticeCounter;
  const nearestPose = Math.round((frame - from) / APPRENTICE_POSE_FRAMES);
  // The last frame of the shot is nearest to a pose that would start after it, which the list does not have.
  const count = poses[Math.min(nearestPose, poses.length - 1)];
  if (frame < from || frame >= to || count === undefined) {
    throw new Error(`The sorcerer's apprentice film has no number of brooms on frame ${frame}.`);
  }
  return { count, unit: count === 1 ? unit.one : unit.many };
};
