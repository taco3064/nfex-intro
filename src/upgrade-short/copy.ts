import { upgradeShort } from '../storyboard';
import type { Language, ScreenText, UpgradeTextName } from '../storyboard';

export type UpgradeTexts = Readonly<Record<UpgradeTextName, string>>;

/** One text in one language. A missing translation is an error, never a fallback to English. */
export const getUpgradeText = (name: string, { text, zhTW }: ScreenText, language: Language): string => {
  if (language === 'en') {
    return text;
  }
  if (!zhTW) {
    throw new Error(`The text "${name}" of the clay paintings Short has no ${language} translation.`);
  }
  return zhTW.text;
};

/** Every text of the film in one language. */
export const getUpgradeTexts = (language: Language): UpgradeTexts => Object.fromEntries(
  Object.entries(upgradeShort.texts).map(([name, text]) => [name, getUpgradeText(name, text, language)]),
) as UpgradeTexts;
