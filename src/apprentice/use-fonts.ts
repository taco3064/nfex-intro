import { useCallback } from 'react';
import { getTextRuns, runFonts } from '../install/text-runs';
import type { RunKind } from '../install/text-runs';
import { loadFont, useLoadedFonts } from '../load-font';
import type { Language } from '../storyboard';
import { getApprenticeTexts } from './copy';
import { apprenticeCounter } from './timing';

/** The film's name in the loader's messages. */
const FILM = 'sorcerer\'s apprentice film';

/** Everything the film writes in one language: its texts, and the numbers of brooms, which are not texts of the storyboard. */
export const getDrawnTexts = (language: Language): readonly string[] =>
  [...Object.values(getApprenticeTexts(language)), ...apprenticeCounter.poses.map(String)];

/** Loads every character of the texts in the font that draws it. A character without a font file is an error. */
export const loadApprenticeFonts = async (fontSet: Pick<FontFaceSet, 'load'>, texts: readonly string[]): Promise<void> => {
  const runs = texts.flatMap(getTextRuns);
  const kinds = Object.keys(runFonts) as RunKind[];
  await Promise.all(kinds.map(kind =>
    loadFont(fontSet, runFonts[kind], runs.filter(run => run.kind === kind).map(({ text }) => text), FILM)));
};

/** Holds the render until the fonts of everything the film writes in one language are loaded, and stops it if they cannot be. */
export const useApprenticeFonts = (language: Language): void => {
  const load = useCallback(() => loadApprenticeFonts(document.fonts, getDrawnTexts(language)), [language]);
  useLoadedFonts(FILM, load);
};
