// Random numbers and 16-bit floats for the BreezyVoice pipeline.

/** A repeatable random source (mulberry32) for values from 0 up to 1. */
export const createRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6D2B79F5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), state | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
};

/** Normally distributed noise, by the Box-Muller transform. */
export const createNoise = (length, random) => Float32Array.from({ length }, () =>
  Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()));

const floatView = new Float32Array(1);
const bitsView = new Uint32Array(floatView.buffer);

/** The bits of a number as a 16-bit float, rounded to the nearest even one. */
export const toHalf = (value) => {
  floatView[0] = value;
  const bits = bitsView[0];
  const sign = (bits >>> 16) & 0x8000;
  const exponent = ((bits >>> 23) & 0xff) - 112;
  if (exponent <= 0) {
    // Too small for a normal 16-bit float; the model's vectors do not need such values.
    return sign;
  }
  if (exponent >= 31) {
    return sign | 0x7c00;
  }
  const half = sign | (exponent << 10) | ((bits & 0x7fffff) >>> 13);
  const rest = bits & 0x1fff;
  return rest > 0x1000 || (rest === 0x1000 && (half & 1)) ? half + 1 : half;
};

export const fromHalf = (half) => {
  const sign = half & 0x8000 ? -1 : 1;
  const exponent = (half >>> 10) & 0x1f;
  const fraction = half & 0x3ff;
  if (exponent === 0) {
    return sign * fraction * 2 ** -24;
  }
  return exponent === 31 ? sign * (fraction ? NaN : Infinity) : sign * (1 + fraction / 1024) * 2 ** (exponent - 15);
};
