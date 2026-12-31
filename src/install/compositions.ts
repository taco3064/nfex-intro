import { languageSuffixes } from '../compositions';
import { LANGUAGES } from '../storyboard';
import type { Language } from '../storyboard';
import { frames } from '../theme';
import { INSTALL_FILM_FRAMES } from './timing';

/** One language's installation film. */
export type InstallFilmCompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** The installation film of every language: `InstallFilm` and `InstallZhTWFilm`. */
export const getInstallFilmCompositions = (): readonly InstallFilmCompositionEntry[] => LANGUAGES.map(language => ({
  id: `Install${languageSuffixes[language]}Film`,
  language,
  durationInFrames: INSTALL_FILM_FRAMES,
  width: frames.landscape.width,
  height: frames.landscape.height,
}));
