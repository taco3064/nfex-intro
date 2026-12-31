import { describe, expect, it, vi } from 'vitest';
import { LANGUAGES } from '../storyboard';
import { fonts } from '../theme';
import { getInstallTexts } from './copy';
import { getTextRuns } from './text-runs';
import { loadInstallFonts } from './use-fonts';

const file = {} as FontFace;

describe('the installation film\'s fonts', () => {
  it('are the body font for digits and the heading font for everything else, once per character', async () => {
    const load = vi.fn<FontFaceSet['load']>(async () => [file]);
    await loadInstallFonts({ load }, ['1:48\n好', '✓ 4']);
    const getCharacters = (font: string) =>
      load.mock.calls.filter(([shorthand]) => shorthand === `800 100px ${font}`).map(([, character]) => character);
    expect(getCharacters(fonts.body)).toEqual(['1', '4', '8']);
    expect(getCharacters(fonts.heading)).toEqual([':', '好', '✓']);
    expect(load).toHaveBeenCalledTimes(6);
  });

  it('are an error for a character that no font file has', async () => {
    const load = async (_font: string, text?: string): Promise<FontFace[]> => text === '✓' ? [] : [file];
    await expect(loadInstallFonts({ load }, ['1✓'])).rejects.toThrow('No font of the installation film has the character "✓"');
  });

  it('are an error when a font file fails to load', async () => {
    const load = async (): Promise<FontFace[]> => {
      throw new Error('network');
    };
    await expect(loadInstallFonts({ load }, ['N'])).rejects.toThrow('font file for "N" in the installation film');
  });

  it.each(LANGUAGES)('draw every text of the film in %s completely', (language) => {
    for (const text of Object.values(getInstallTexts(language))) {
      expect(getTextRuns(text).map(run => run.text).join('')).toBe(text);
    }
  });
});
