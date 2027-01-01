import type { ApprenticeScrollShot } from './scroll-corners';
import type { ApprenticeCaptionStyle, ApprenticeTitleStyle } from './timing';

type PlateColors = {
  readonly plate: string;
  readonly text: string;
};

const ink = '#1b1633';
const white = '#ffffff';
const red = '#d3202c';
const violet = '#4a2fc0';

/** The sorcerer's apprentice film's own colors. Every text has a contrast of at least 4.5:1 to what is behind it. */
export const apprenticeColors = {
  /** The number of brooms. */
  counter: { plate: red, text: white },
  /** The round badge of a title. Its number has the color of the title's plate. */
  badge: white,
  endTitle: { plate: ink, text: white },
  endName: { plate: white, name: ink, address: violet },
  /** The words lie on the clay paper, without a plate. The heading and the bullets are darker than in the reference pictures, for their contrast. */
  scroll: { heading: '#5a2c0c', bullet: '#5a2c0c', line: '#2a1a0c' },
  stroke: '#e8262c',
} as const;

/** The plate and the words of the numbered titles: red for a problem, blue for its answer. */
export const titleColors: Readonly<Record<ApprenticeTitleStyle, PlateColors>> = {
  problem: { plate: red, text: white },
  answer: { plate: '#1673b5', text: white },
};

/** The plate and the words of every caption style. */
export const captionColors: Readonly<Record<ApprenticeCaptionStyle, PlateColors>> = {
  narration: { plate: ink, text: white },
  shout: { plate: '#c4121f', text: white },
  engineer: { plate: '#5b3df0', text: white },
  fish: { plate: white, text: violet },
  broom: { plate: '#ffc83d', text: ink },
};

/**
 * The darkest clay paper behind the heading and behind the lines of every scroll. It was measured on
 * the clips, which have no words in them, over the whole areas of the words and bullets of both
 * languages, in every pose that has the scroll. Each value is the average of 3 by 3 pixels, so that
 * the noise of the video does not decide. The third line of the ask shot was measured only until the
 * red stroke starts: it is crossed out after that, and the clip has a stroke of its own there, which
 * throws a shadow.
 */
export const darkestPaper: Readonly<Record<ApprenticeScrollShot, { readonly heading: string; readonly lines: string | null }>> = {
  spec: { heading: '#c1bbc2', lines: '#bcb2b7' },
  check: { heading: '#a8a7c5', lines: '#a2a1bb' },
  ask: { heading: '#c7b8ae', lines: '#b9a9a5' },
  // This scroll has only its heading.
  end: { heading: '#d2c5bb', lines: null },
};
