// Uses Node's own modules, so only tests import this file, never the film.
import { readFileSync } from 'node:fs';

export type Wav = {
  readonly channels: number;
  readonly sampleRate: number;
  /** All channels interleaved, 1 being full scale. */
  readonly samples: Float64Array;
};

/** The chunks of a WAV file by name. Each has a four-letter name, its size and its data, and an odd size is followed by one more byte. */
const findChunks = (wav: Buffer): ReadonlyMap<string, Buffer> => {
  if (wav.toString('latin1', 0, 4) !== 'RIFF' || wav.toString('latin1', 8, 12) !== 'WAVE') {
    throw new Error('This is not a WAV file.');
  }
  const chunks = new Map<string, Buffer>();
  let offset = 12;
  while (offset < wav.length) {
    const start = offset + 8;
    const end = start <= wav.length ? start + wav.readUInt32LE(offset + 4) : Infinity;
    const name = wav.toString('latin1', offset, offset + 4);
    if (end > wav.length) {
      throw new Error(`The "${name}" chunk runs past the end of the WAV file.`);
    }
    chunks.set(name, wav.subarray(start, end));
    offset = end + (end - start) % 2;
  }
  return chunks;
};

/** Reads the two formats in public/: 32-bit float, and 16-bit for music, effects and some voices. Chunks other than the format and the samples, such as a record of where the file comes from, are ignored. */
export const parseWav = (wav: Buffer): Wav => {
  const chunks = findChunks(wav);
  const format = chunks.get('fmt ');
  const data = chunks.get('data');
  if (!format || !data) {
    throw new Error(`The WAV file has no "${format ? 'data' : 'fmt '}" chunk.`);
  }
  const code = format.readUInt16LE(0);
  const bits = format.readUInt16LE(14);
  const isFloat = code === 3 && bits === 32;
  if (!isFloat && !(code === 1 && bits === 16)) {
    throw new Error(`The WAV file is neither 16-bit integer nor 32-bit float: format ${code} with ${bits} bits.`);
  }
  const bytes = bits / 8;
  const samples = new Float64Array(data.length / bytes);
  for (let index = 0; index < samples.length; index += 1) {
    const offset = index * bytes;
    samples[index] = isFloat ? data.readFloatLE(offset) : data.readInt16LE(offset) / 32768;
  }
  return { channels: format.readUInt16LE(2), sampleRate: format.readUInt32LE(4), samples };
};

export const readWav = (path: string): Wav => parseWav(readFileSync(path));

export const getRms = (samples: Float64Array): number =>
  Math.sqrt(samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length);

export const toDecibels = (level: number): number => 20 * Math.log10(level);
