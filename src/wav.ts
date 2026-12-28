// Uses Node's own modules and Vitest, so only tests import this file, never the film.
import { readFileSync } from 'node:fs';
import { expect } from 'vitest';

export type Wav = {
  readonly channels: number;
  readonly sampleRate: number;
  /** All channels interleaved, 1 being full scale. */
  readonly samples: Float64Array;
};

/** Reads the two formats in public/, both with a 44-byte header: 32-bit float, and 16-bit for music, effects and some voices. */
export const readWav = (path: string): Wav => {
  const wav = readFileSync(path);
  expect(wav.toString('latin1', 36, 40)).toBe('data');
  expect(wav.length).toBe(44 + wav.readUInt32LE(40));
  const isFloat = wav.readUInt16LE(20) === 3;
  const bytes = wav.readUInt16LE(34) / 8;
  expect(bytes).toBe(isFloat ? 4 : 2);
  const samples = new Float64Array((wav.length - 44) / bytes);
  for (let index = 0; index < samples.length; index += 1) {
    const offset = 44 + index * bytes;
    samples[index] = isFloat ? wav.readFloatLE(offset) : wav.readInt16LE(offset) / 32768;
  }
  return { channels: wav.readUInt16LE(22), sampleRate: wav.readUInt32LE(24), samples };
};

export const getRms = (samples: Float64Array): number =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length);

export const toDecibels = (level: number): number => 20 * Math.log10(level);
