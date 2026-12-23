import { languageSuffixes } from '../compositions';
import { LANGUAGES } from '../storyboard';
import type { Language } from '../storyboard';
import { frames } from '../theme';
import { getShortFrames } from './timing';

/** One language's vertical short. */
export type ShortCompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** The vertical short of every language, such as `IntroShort` and `IntroZhTWShort`. */
export const getShortCompositions = (): readonly ShortCompositionEntry[] => LANGUAGES.map(language => ({
  id: `Intro${languageSuffixes[language]}Short`,
  language,
  durationInFrames: getShortFrames(language),
  width: frames.vertical.width,
  height: frames.vertical.height,
}));
