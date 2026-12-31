import type { InstallTextName } from '../storyboard';
import { colors } from '../theme';
import type { InstallCaptionStyle } from './timing';

type PlateColors = {
  readonly plate: string;
  readonly text: string;
};

const ink = '#1b1633';
const white = '#ffffff';

/** The installation film's own colors. Every text has a contrast of at least 4.5:1 to what is behind it. */
export const installColors = {
  /** The soft shadow that the gold-framed screen throws on the clay picture. */
  panelShadow: 'rgba(0, 0, 0, 0.62)',
  /** The step titles, the note above the strip, and the strip with its times. */
  plate: { plate: ink, text: white },
  /** The round badge before a step title. */
  badge: { plate: '#f0c85a', text: ink },
  /** The labels beside the hands, which have no plate. Darker than in the reference pictures, because clay strands lie behind some of them. */
  hand: '#120a02',
  /** The line between two stops of the strip. */
  connector: '#f1c85f',
  /** The picture of the Issue's labels. */
  proofBorder: '#e0a93a',
  proofShadow: 'rgba(0, 0, 0, 0.5)',
  end: { plate: ink, name: colors.text, address: '#ffc93a' },
} as const;

/** The plate and the words of every caption style. */
export const captionColors: Readonly<Record<InstallCaptionStyle, PlateColors>> = {
  narration: { plate: ink, text: white },
  shout: { plate: '#c4121f', text: white },
  fish: { plate: white, text: '#4a2fc0' },
  stranger: { plate: '#5a5f75', text: white },
  engineer: { plate: '#5b3df0', text: white },
};

/** The stops of the strip. The three plates with white words are a little darker than in the reference pictures, for their contrast. */
export const stopColors: Readonly<Partial<Record<InstallTextName, PlateColors>>> = {
  'road-scope': { plate: '#7557fa', text: white },
  'road-shaped': { plate: '#2a76c8', text: white },
  'road-pr': { plate: '#e08a2b', text: '#2b1a06' },
  'road-delivered': { plate: '#19854e', text: white },
};

/**
 * The darkest clay behind the labels beside the hands. It was measured on the vitruvian clip, which
 * has no labels in it, over the areas of all six labels, each from its first frame to the end of the
 * shot, with the 24 pixels below it that it comes in from.
 */
export const DARKEST_CLAY_BEHIND_HANDS = '#927548';
