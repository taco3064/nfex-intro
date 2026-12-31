import { useEffect, useState } from 'react';
import { useDelayRender } from 'remotion';

export type Font = {
  /** A CSS font stack. */
  readonly family: string;
  readonly weight: number;
};

/**
 * Loads a font for every character of the texts. The fonts are split into many files by
 * character, and the browser reports no file for a character that none of them covers, so that is
 * an error here instead of a fallback font in the picture. `film` names the film in the errors.
 */
export const loadFont = async (
  fontSet: Pick<FontFaceSet, 'load'>,
  { family, weight }: Font,
  texts: readonly string[],
  film: string,
): Promise<void> => {
  const characters = [...new Set(texts.join(''))].filter(character => character.trim() !== '');
  await Promise.all(characters.map(async (character) => {
    // The size has no effect on which files load, but the font shorthand needs one.
    const files = await fontSet.load(`${weight} 100px ${family}`, character)
      .catch((cause: unknown) => {
        throw new Error(`The font file for "${character}" in the ${film} failed to load.`, { cause });
      });
    if (files.length === 0) {
      throw new Error(`No font of the ${film} has the character "${character}".`);
    }
  }));
};

/**
 * Holds the render until `load` is done, and stops it if that fails. `load` runs again whenever it
 * is a new function, so callers keep the same one between frames.
 */
export const useLoadedFonts = (film: string, load: () => Promise<void>): void => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender(`Loading the fonts of the ${film}`));

  useEffect(() => {
    load()
      .then(() => continueRender(handle))
      .catch(cancelRender);
  }, [load, handle, continueRender, cancelRender]);
};
