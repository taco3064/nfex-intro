import type { Language } from '../storyboard';
import type { UpgradeTexts } from './copy';
import type { Context } from './draw';

export type PartInput = {
  /** The current time in seconds from the start of the film, not of the part. */
  readonly seconds: number;
  readonly language: Language;
  readonly texts: UpgradeTexts;
  /** The loaded picture of assets/logo.png. */
  readonly logo: HTMLImageElement;
};

/** Paints one whole frame of a part. The same input always gives the same picture. */
export type DrawPart = (context: Context, input: PartInput) => void;
