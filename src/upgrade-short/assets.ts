import logoSource from '../../assets/logo.png';
import type { Language } from '../storyboard';
import { getUpgradeCharacters } from './copy';
import { FONT_WEIGHTS, getFont } from './draw';

/** The characters that none of the fonts' `unicode-range` values, such as "U+0-FF, U+131", includes. */
export const getMissingCharacters = (characters: string, unicodeRanges: readonly string[]): string => {
  const ranges = unicodeRanges.flatMap(value => value.split(',')).map((range) => {
    const [first, last = first] = range.trim().slice('U+'.length).split('-').map(code => parseInt(code, 16));
    return { first, last };
  });
  return [...characters].filter((character) => {
    const code = character.codePointAt(0)!;
    return !ranges.some(({ first, last }) => code >= first && code <= last);
  }).join('');
};

/**
 * Loads the font files of one weight for exactly these characters. The Chinese font is split into
 * many files, and text on a canvas does not make the browser load any of them. A stack with one
 * font missing still loads the others, so every character is looked up in what was loaded.
 */
const loadFont = async (weight: typeof FONT_WEIGHTS[number], characters: string): Promise<void> => {
  const font = getFont(40, weight);
  let faces: readonly FontFace[];
  try {
    faces = await document.fonts.load(font, characters);
  }
  catch (cause) {
    throw new Error(`The font "${font}" of the upgrade horror Short could not be loaded.`, { cause });
  }
  const missing = getMissingCharacters(characters, faces.map(({ unicodeRange }) => unicodeRange));
  if (missing !== '') {
    throw new Error(`The font "${font}" of the upgrade horror Short was not loaded for these characters: ${missing}`);
  }
};

const loadLogo = async (): Promise<HTMLImageElement> => {
  const logo = new Image();
  logo.src = logoSource;
  try {
    await logo.decode();
  }
  catch (cause) {
    throw new Error('The logo assets/logo.png of the upgrade horror Short could not be loaded.', { cause });
  }
  return logo;
};

/** Loads all that one language's film needs before its first frame can be painted, and gives the logo. */
export const loadUpgradeAssets = async (language: Language): Promise<HTMLImageElement> => {
  const characters = getUpgradeCharacters(language);
  const [logo] = await Promise.all([loadLogo(), ...FONT_WEIGHTS.map(weight => loadFont(weight, characters))]);
  return logo;
};
