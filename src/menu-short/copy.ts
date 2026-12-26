import { menuShort } from '../storyboard';
import type { Language, ScreenText } from '../storyboard';

export type MenuTextName = keyof typeof menuShort.texts;

export type MenuTexts = Readonly<Record<MenuTextName, string>>;

/** One text in one language. A missing translation is an error, never a fallback to English. */
export const getMenuText = (name: string, { text, zhTW }: ScreenText, language: Language): string => {
  if (language === 'en') {
    return text;
  }
  if (!zhTW) {
    throw new Error(`The text "${name}" of the menu case Short has no ${language} translation.`);
  }
  return zhTW.text;
};

/** Every text of the film in one language. */
export const getMenuTexts = (language: Language): MenuTexts => Object.fromEntries(
  Object.entries(menuShort.texts).map(([name, text]) => [name, getMenuText(name, text, language)]),
) as MenuTexts;

const getCounterName = (dishes: number, categories: number): MenuTextName => {
  if (categories !== 1) {
    return 'counterSeveral';
  }
  return dishes === 1 ? 'counterOneDish' : 'counterOneCategory';
};

/** How many dishes and categories have been read so far, such as "23 dishes, 7 categories". */
export const getCounter = (texts: MenuTexts, dishes: number, categories: number): string =>
  texts[getCounterName(dishes, categories)]
    .replace('{dishes}', String(dishes))
    .replace('{categories}', String(categories));
