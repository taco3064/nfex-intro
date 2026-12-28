/** Movement of the upgrade horror Short: everything here depends only on the numbers it is given. */

export const clamp = (value: number, low = 0, high = 1): number => Math.min(high, Math.max(low, value));

/** How far `time` is from `start` to `end`: 0 before, 1 after. Put it through a curve to move something. */
export const progress = (time: number, start: number, end: number): number => clamp((time - start) / (end - start));

/** The value `amount` of the way from `from` to `to`. */
export const mix = (from: number, to: number, amount: number): number => from + (to - from) * amount;

/** Arrives fast and settles. */
export const out = (amount: number): number => 1 - (1 - amount) ** 4;

/** Eases at both ends. */
export const io = (amount: number): number =>
  amount < 0.5 ? 4 * amount ** 3 : 1 - (-2 * amount + 2) ** 3 / 2;

/** Grows from nothing, a little past full size, and settles. */
export const pop = (amount: number): number => {
  if (amount <= 0) {
    return 0;
  }
  return amount >= 1 ? 1 : 1 + 2.7 * (amount - 1) ** 3 + 1.7 * (amount - 1) ** 2;
};

/** A value from 0 to 1 that looks random but is always the same for the same seed. */
export const rnd = (seed: number): number => {
  const value = Math.sin(seed * 127.1 + 3.7) * 43758.5453;
  return value - Math.floor(value);
};
