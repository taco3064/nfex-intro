import { languageSuffixes } from '../compositions';
import { LANGUAGES } from '../storyboard';
import type { Language } from '../storyboard';
import { frames } from '../theme';
import { getMenuShortFrames } from './timing';

/** One language's menu case Short. */
export type MenuShortCompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** The menu case Short of every language: `MenuShort` and `MenuZhTWShort`. */
export const getMenuShortCompositions = (): readonly MenuShortCompositionEntry[] => LANGUAGES.map(language => ({
  id: `Menu${languageSuffixes[language]}Short`,
  language,
  durationInFrames: getMenuShortFrames(language),
  width: frames.vertical.width,
  height: frames.vertical.height,
}));
