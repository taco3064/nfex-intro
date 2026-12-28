import type { UpgradeTextStyle } from './timing';

/** The clay paintings Short's own colors: the plate and the words of every text style. */
export const plateColors: Readonly<Record<UpgradeTextStyle, { readonly plate: string; readonly text: string }>> = {
  news: { plate: '#fff4e0', text: '#1b1633' },
  alarm: { plate: '#ffc21a', text: '#1b1633' },
  shout: { plate: '#c4121f', text: '#ffffff' },
  fish: { plate: '#ffffff', text: '#4a2fc0' },
  narration: { plate: '#1b1633', text: '#ffffff' },
  step: { plate: '#5b3df0', text: '#ffffff' },
  address: { plate: '#5b3df0', text: '#ffffff' },
};
