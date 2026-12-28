import { languageSuffixes } from '../compositions';
import { LANGUAGES } from '../storyboard';
import type { Language } from '../storyboard';
import { frames } from '../theme';
import { UPGRADE_SHORT_FRAMES } from './timing';

/** One language's clay paintings Short. */
export type UpgradeShortCompositionEntry = {
  readonly id: string;
  readonly language: Language;
  readonly durationInFrames: number;
  readonly width: number;
  readonly height: number;
};

/** The clay paintings Short of every language: `UpgradeShort` and `UpgradeZhTWShort`. */
export const getUpgradeShortCompositions = (): readonly UpgradeShortCompositionEntry[] => LANGUAGES.map(language => ({
  id: `Upgrade${languageSuffixes[language]}Short`,
  language,
  durationInFrames: UPGRADE_SHORT_FRAMES,
  width: frames.vertical.width,
  height: frames.vertical.height,
}));
