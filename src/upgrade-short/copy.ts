import { upgradeShort } from '../storyboard';
import type { Language, ScreenText } from '../storyboard';

export type UpgradeTextName = keyof typeof upgradeShort.texts;

export type UpgradeTexts = Readonly<Record<UpgradeTextName, string>>;

/** The signs the film draws next to its texts: an error's cross, a notification's mark and the snoring. */
export const DRAWN_SIGNS = '✕!Z';

const COUNT = '{count}';

/** One text in one language. A missing translation is an error, never a fallback to English. */
export const getUpgradeText = (name: string, { text, zhTW }: ScreenText, language: Language): string => {
  if (language === 'en') {
    return text;
  }
  if (!zhTW) {
    throw new Error(`The text "${name}" of the upgrade horror Short has no ${language} translation.`);
  }
  return zhTW.text;
};

/** Every text of the film in one language. */
export const getUpgradeTexts = (language: Language): UpgradeTexts => Object.fromEntries(
  Object.entries(upgradeShort.texts).map(([name, text]) => [name, getUpgradeText(name, text, language)]),
) as UpgradeTexts;

/** How many errors there are, such as "284 errors". */
export const getErrorCount = (texts: UpgradeTexts, count: number): string => texts.errors.replace(COUNT, String(count));

/** Every character the film draws in one language, each once. Its fonts are loaded for exactly these. */
export const getUpgradeCharacters = (language: Language): string => {
  const { address, clock, wallErrors } = upgradeShort.sharedTexts;
  const drawn = [
    ...Object.values(getUpgradeTexts(language)).map(text => text.replace(COUNT, '').replaceAll('\n', '')),
    address,
    clock,
    ...wallErrors,
    '0123456789',
    DRAWN_SIGNS,
  ];
  return [...new Set(drawn.join(''))].join('');
};
