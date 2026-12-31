import { useCallback } from 'react';
import { loadFont, useLoadedFonts } from '../load-font';
import type { Language } from '../storyboard';
import { getInstallTexts } from './copy';
import { getTextRuns, runFonts } from './text-runs';
import type { RunKind } from './text-runs';

/** The film's name in the loader's messages. */
const FILM = 'installation film';

/** Loads every character of the texts in the font that draws it. A character without a font file is an error. */
export const loadInstallFonts = async (fontSet: Pick<FontFaceSet, 'load'>, texts: readonly string[]): Promise<void> => {
  const runs = texts.flatMap(getTextRuns);
  const kinds = Object.keys(runFonts) as RunKind[];
  await Promise.all(kinds.map(kind =>
    loadFont(fontSet, runFonts[kind], runs.filter(run => run.kind === kind).map(({ text }) => text), FILM)));
};

/** Holds the render until the fonts of all the film's texts in one language are loaded, and stops it if they cannot be. */
export const useInstallFonts = (language: Language): void => {
  const load = useCallback(() => loadInstallFonts(document.fonts, Object.values(getInstallTexts(language))), [language]);
  useLoadedFonts(FILM, load);
};
