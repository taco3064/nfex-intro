import { describe, expect, it, vi } from 'vitest';
import { loadPlateFont } from './use-fonts';

const file = {} as FontFace;

describe('the clay paintings Short\'s font', () => {
  it('is loaded once for every different character, without white space', async () => {
    const load = vi.fn<FontFaceSet['load']>(async () => [file]);
    await loadPlateFont({ load }, ['No.\n好 N', '好！']);
    expect(load.mock.calls.map(([, character]) => character)).toEqual(['N', 'o', '.', '好', '！']);
  });

  it('is an error for a character that no font file has', async () => {
    const load = async (_font: string, text?: string): Promise<FontFace[]> => text === '好' ? [] : [file];
    await expect(loadPlateFont({ load }, ['N好'])).rejects.toThrow('has the character "好"');
  });

  it('is an error when a font file fails to load', async () => {
    const load = async (): Promise<FontFace[]> => {
      throw new Error('network');
    };
    await expect(loadPlateFont({ load }, ['N'])).rejects.toThrow('font file for "N"');
  });
});
