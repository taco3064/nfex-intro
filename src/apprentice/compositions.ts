import { languageSuffixes } from '../compositions';
import { LANGUAGES } from '../storyboard';
import type { Language } from '../storyboard';
import { frames } from '../theme';
import { APPRENTICE_FILM_FRAMES } from './timing';

/** One language's sorcerer's apprentice film. */
export type ApprenticeFilmCompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** The sorcerer's apprentice film of every language: `ApprenticeFilm` and `ApprenticeZhTWFilm`. */
export const getApprenticeFilmCompositions = (): readonly ApprenticeFilmCompositionEntry[] => LANGUAGES.map(language => ({
  id: `Apprentice${languageSuffixes[language]}Film`,
  language,
  durationInFrames: APPRENTICE_FILM_FRAMES,
  width: frames.landscape.width,
  height: frames.landscape.height,
}));
