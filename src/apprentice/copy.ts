import { apprenticeFilm } from '../storyboard';
import type { ApprenticeTextName, Language, ScreenText } from '../storyboard';

export type ApprenticeTexts = Readonly<Record<ApprenticeTextName, string>>;

/** One text in one language. A missing translation is an error, never a fallback to English. */
export const getApprenticeText = (name: string, { text, zhTW }: ScreenText, language: Language): string => {
  if (language === 'en') {
    return text;
  }
  if (!zhTW) {
    throw new Error(`The text "${name}" of the sorcerer's apprentice film has no ${language} translation.`);
  }
  return zhTW.text;
};

/** Every text of the film in one language. */
export const getApprenticeTexts = (language: Language): ApprenticeTexts => Object.fromEntries(
  Object.entries(apprenticeFilm.texts).map(([name, text]) => [name, getApprenticeText(name, text, language)]),
) as ApprenticeTexts;
