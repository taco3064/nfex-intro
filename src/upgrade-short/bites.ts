import { progress } from './motion';
import { upgradeTimes } from './timing';

/** The course of the bites that eat the last error. It has no canvas, so that the tests can load it in Node. */

const { bites } = upgradeTimes.fish;

export const BITE_COUNT = bites.length;

/** How many bites the fish has taken. A bite counts from its own time on. */
export const countBites = (seconds: number): number => bites.filter(time => seconds >= time).length;

/** How far the time is from the latest bite to the next, from 0 to 1. Before the first bite and after the last it is 0. */
export const getBiteProgress = (seconds: number): number => {
  const count = countBites(seconds);
  return count === 0 || count === BITE_COUNT ? 0 : progress(seconds, bites[count - 1], bites[count]);
};

/** Where the error is cut after a number of bites: everything left of this x is gone. At 0 the error is whole. */
export const getBiteX = (count: number): number => count <= 0 ? 0 : 262 + count * 93;

/** Whether nothing of the error is left after a number of bites. */
export const isEaten = (count: number): boolean => count >= BITE_COUNT;
