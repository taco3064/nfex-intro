import { useCallback } from 'react';
import { loadFont, useLoadedFonts } from '../load-font';
import type { Language } from '../storyboard';
import { fonts } from '../theme';
import { getUpgradeTexts } from './copy';

/** The film's name in the loader's messages. */
const FILM = 'clay paintings Short';

/** The font of every text's plate. */
export const plateFont = { family: fonts.heading, weight: 800 } as const;

/** Loads the plate's font for every character of the texts. A character without a font file is an error. */
export const loadPlateFont = (fontSet: Pick<FontFaceSet, 'load'>, texts: readonly string[]): Promise<void> =>
  loadFont(fontSet, plateFont, texts, FILM);

/** Holds the render until the fonts of all the film's texts in one language are loaded, and stops it if they cannot be. */
export const usePlateFont = (language: Language): void => {
  const load = useCallback(() => loadPlateFont(document.fonts, Object.values(getUpgradeTexts(language))), [language]);
  useLoadedFonts(FILM, load);
};
