import type { Language } from '../storyboard';
import { getMenuSentenceTiming } from './timing';

/** A picked color is complete when its name has come in, the last of its steps. */
export const SWATCH_NAME_DELAY = 20;
export const SWATCH_NAME_FRAMES = 10;
export const SWATCH_FRAMES = SWATCH_NAME_DELAY + SWATCH_NAME_FRAMES;

/** How long the font tag and the corners tag each take to come in. */
export const TAG_FRAMES = 14;

/** The first color is picked this long after the sentence starts, and the others this far apart. */
const FIRST_SWATCH_DELAY = 11;
const SWATCH_GAP = 8;
const SWATCH_COUNT = 4;

/**
 * Where in the sentence the voice names the font and the corners, as a share of its length.
 * Measured from the loudness of the committed clips, so check them when a clip is made again.
 */
const wordShares: Readonly<Record<Language, { readonly font: number; readonly corners: number }>> = {
  'en': { font: 0.54, corners: 0.76 },
  'zh-TW': { font: 0.54, corners: 0.82 },
};

export type ThemeStarts = {
  readonly swatches: readonly number[];
  readonly font: number;
  readonly corners: number;
};

/** The frames of part 3 where each color is picked and where the two tags start to come in. */
export const getThemeStarts = (language: Language): ThemeStarts => {
  const { start, end } = getMenuSentenceTiming('theme', language);
  const at = (share: number): number => start + Math.round((end - start) * share);
  const { font, corners } = wordShares[language];
  return {
    swatches: Array.from({ length: SWATCH_COUNT }, (_, index) => start + FIRST_SWATCH_DELAY + index * SWATCH_GAP),
    font: at(font),
    corners: at(corners),
  };
};
