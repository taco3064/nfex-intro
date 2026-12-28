import { useEffect, useState } from 'react';
import { useDelayRender } from 'remotion';
import type { Language } from '../storyboard';
import { fonts } from '../theme';
import { getUpgradeTexts } from './copy';

/** The font of every text's plate. */
export const plateFont = { family: fonts.heading, weight: 800 } as const;

/**
 * Loads the plate's font for every character of the texts. The fonts are split into many files by
 * character, and the browser reports no file for a character that none of them covers, so that is
 * an error here instead of a fallback font in the picture.
 */
export const loadPlateFont = async (fontSet: Pick<FontFaceSet, 'load'>, texts: readonly string[]): Promise<void> => {
  const characters = [...new Set(texts.join(''))].filter(character => character.trim() !== '');
  await Promise.all(characters.map(async (character) => {
    // The size has no effect on which files load, but the font shorthand needs one.
    const files = await fontSet.load(`${plateFont.weight} 100px ${plateFont.family}`, character)
      .catch((cause: unknown) => {
        throw new Error(`The font file for "${character}" in the clay paintings Short failed to load.`, { cause });
      });
    if (files.length === 0) {
      throw new Error(`No font of the clay paintings Short has the character "${character}".`);
    }
  }));
};

/** Holds the render until the fonts of all the film's texts in one language are loaded, and stops it if they cannot be. */
export const usePlateFont = (language: Language): void => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender('Loading the fonts of the clay paintings Short'));

  useEffect(() => {
    loadPlateFont(document.fonts, Object.values(getUpgradeTexts(language)))
      .then(() => continueRender(handle))
      .catch(cancelRender);
  }, [language, handle, continueRender, cancelRender]);
};
