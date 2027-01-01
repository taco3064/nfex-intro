import { describe, expect, it, vi } from 'vitest';
import { LANGUAGES } from '../storyboard';
import { fonts } from '../theme';
import { getDrawnTexts, loadApprenticeFonts } from './use-fonts';

const file = {} as FontFace;

describe('the sorcerer\'s apprentice film\'s fonts', () => {
  it.each(LANGUAGES)('are loaded in %s for every digit of the counter, in the body font', async (language) => {
    const load = vi.fn<FontFaceSet['load']>(async () => [file]);
    await loadApprenticeFonts({ load }, getDrawnTexts(language));
    const digits = load.mock.calls.filter(([font]) => font === `800 100px ${fonts.body}`).map(([, character]) => character);
    expect(digits.sort()).toEqual([...'0123456789']);
    expect(load.mock.calls.filter(([font, character]) => font === `800 100px ${fonts.heading}` && /[0-9]/.test(character!))).toEqual([]);
  });

  it('are an error for a character that no font file has', async () => {
    const load = async (_font: string, text?: string): Promise<FontFace[]> => text === '支' ? [] : [file];
    await expect(loadApprenticeFonts({ load }, ['1支'])).rejects.toThrow('No font of the sorcerer\'s apprentice film has the character "支"');
  });
});
