import { installFilm } from '../storyboard';
import type { InstallTextName, Language, ScreenText } from '../storyboard';

export type InstallTexts = Readonly<Record<InstallTextName, string>>;

/** One text in one language. A missing translation is an error, never a fallback to English. */
export const getInstallText = (name: string, { text, zhTW }: ScreenText, language: Language): string => {
  if (language === 'en') {
    return text;
  }
  if (!zhTW) {
    throw new Error(`The text "${name}" of the installation film has no ${language} translation.`);
  }
  return zhTW.text;
};

/** Every text of the film in one language. */
export const getInstallTexts = (language: Language): InstallTexts => Object.fromEntries(
  Object.entries(installFilm.texts).map(([name, text]) => [name, getInstallText(name, text, language)]),
) as InstallTexts;
