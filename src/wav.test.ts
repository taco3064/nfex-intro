import { describe, expect, it } from 'vitest';
import { parseWav } from './wav';

const chunk = (id: string, data: Buffer): Buffer => {
  const size = Buffer.alloc(4);
  size.writeUInt32LE(data.length);
  // A chunk of an odd size is followed by one byte that its size does not count.
  return Buffer.concat([Buffer.from(id, 'latin1'), size, data, Buffer.alloc(data.length % 2)]);
};

const format = (code: number, bits: number): Buffer => {
  const data = Buffer.alloc(16);
  data.writeUInt16LE(code, 0);
  data.writeUInt16LE(2, 2);
  data.writeUInt32LE(48000, 4);
  data.writeUInt16LE(bits, 14);
  return chunk('fmt ', data);
};

const wav = (...chunks: readonly Buffer[]): Buffer => chunk('RIFF', Buffer.concat([Buffer.from('WAVE', 'latin1'), ...chunks]));

const integers = chunk('data', Buffer.from(Int16Array.of(16384, -32768).buffer));
const floats = chunk('data', Buffer.from(Float32Array.of(0.5, -1).buffer));
const expected = { channels: 2, sampleRate: 48000, samples: Float64Array.of(0.5, -1) };

describe('the WAV reader', () => {
  it('reads 16-bit integers and 32-bit floats', () => {
    expect(parseWav(wav(format(1, 16), integers))).toEqual(expected);
    expect(parseWav(wav(format(3, 32), floats))).toEqual(expected);
  });

  it('takes only the samples, whatever other chunks stand before and after them', () => {
    const other = chunk('C2PA', Buffer.from('odd'));
    expect(parseWav(wav(other, format(1, 16), other, integers, other))).toEqual(expected);
  });

  it('fails without a format or without samples', () => {
    expect(() => parseWav(wav(integers))).toThrow('no "fmt " chunk');
    expect(() => parseWav(wav(format(1, 16)))).toThrow('no "data" chunk');
  });

  it('fails on a file that is cut off', () => {
    const whole = wav(format(1, 16), integers);
    expect(() => parseWav(whole.subarray(0, -1))).toThrow('runs past the end');
    expect(() => parseWav(Buffer.concat([whole, Buffer.from('junk')]))).toThrow('runs past the end');
  });

  it.each([[1, 24], [1, 32], [3, 64], [3, 16], [0xfffe, 16]])('fails on format %i with %i bits', (code, bits) => {
    expect(() => parseWav(wav(format(code, bits), integers))).toThrow('neither 16-bit integer nor 32-bit float');
  });

  it('fails on a file that is not a WAV', () => {
    expect(() => parseWav(Buffer.from('not a sound file'))).toThrow('not a WAV');
  });
});
