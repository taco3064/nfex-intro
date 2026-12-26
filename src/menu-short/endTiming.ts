import type { Language } from '../storyboard';
import { getMenuLogoStartFrame } from './timing';

/** When something comes in, in frames of the part, and how many frames it takes. */
type Entrance = { readonly start: number; readonly duration: number };

/**
 * The entrances of part 8, in order: the logo with the sentence, then the line, then the address.
 * The line and the address are quick because the part is short: the complete address has to stand
 * for 2 seconds before the film ends. The logo's sound plays on the same start frame.
 */
export const getMenuEndTiming = (language: Language): Readonly<Record<'logo' | 'built' | 'address', Entrance>> => {
  const start = getMenuLogoStartFrame(language);
  return {
    logo: { start, duration: 18 },
    built: { start: start + 3, duration: 8 },
    address: { start: start + 6, duration: 8 },
  };
};
