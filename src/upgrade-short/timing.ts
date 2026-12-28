// The imports name the .ts extension because Node loads this file directly for scripts/stills.mjs
// and the film's sound. For the same reason it must not import the theme, an image or JSON.
import { UPGRADE_PARTS, upgradeShort } from '../storyboard.ts';
import type { UpgradePart } from '../storyboard.ts';

/** One part's place in the film, in frames. `to` is the first frame after the part. */
export type UpgradePartTiming = { readonly id: UpgradePart; readonly from: number; readonly to: number };

const addUpFrames = (parts: readonly UpgradePart[]): number =>
  parts.reduce((sum, id) => sum + upgradeShort.frames[id], 0);

/** Every part in the order the film shows them, each starting where the one before it ends. Both languages share them. */
export const upgradePartTimings: readonly UpgradePartTiming[] = UPGRADE_PARTS.map((id, index) => ({
  id,
  from: addUpFrames(UPGRADE_PARTS.slice(0, index)),
  to: addUpFrames(UPGRADE_PARTS.slice(0, index + 1)),
}));

/** The film's length in frames. */
export const UPGRADE_SHORT_FRAMES = addUpFrames(UPGRADE_PARTS);

/** The frames of the film that show each part's main moments. `npm run stills` renders them. */
export const upgradeKeyFrames: Readonly<Record<UpgradePart, readonly number[]>> = {
  'press': [0, 24, 50],
  'news': [70, 108, 162],
  'first-error': [225, 264, 291],
  'chat': [360, 506, 522, 535],
  'dawn': [564, 615],
  'fish': [660, 690, 720, 762],
  'end': [800, 837, 864, 885],
};

/** One line of the conversation: when it appears, who says it, and the name of its text. */
export type ChatLine = {
  readonly at: number;
  readonly speaker: 'ai' | 'engineer';
  readonly text: Extract<keyof typeof upgradeShort.texts, 'chatFixed' | 'chatBroken' | 'chatRight'>;
};

const chatLines: readonly ChatLine[] = [
  { at: 10.2, speaker: 'ai', text: 'chatFixed' },
  { at: 11.1, speaker: 'engineer', text: 'chatBroken' },
  { at: 11.9, speaker: 'ai', text: 'chatRight' },
  { at: 12.6, speaker: 'ai', text: 'chatFixed' },
  { at: 13.2, speaker: 'engineer', text: 'chatBroken' },
  { at: 13.75, speaker: 'ai', text: 'chatRight' },
  { at: 14.2, speaker: 'ai', text: 'chatFixed' },
  { at: 14.6, speaker: 'engineer', text: 'chatBroken' },
  { at: 14.95, speaker: 'ai', text: 'chatRight' },
  { at: 15.25, speaker: 'ai', text: 'chatFixed' },
  { at: 15.5, speaker: 'engineer', text: 'chatBroken' },
  { at: 15.72, speaker: 'ai', text: 'chatRight' },
  { at: 15.92, speaker: 'ai', text: 'chatFixed' },
  { at: 16.1, speaker: 'engineer', text: 'chatBroken' },
  { at: 16.27, speaker: 'ai', text: 'chatRight' },
  { at: 16.42, speaker: 'ai', text: 'chatFixed' },
  { at: 16.56, speaker: 'engineer', text: 'chatBroken' },
  { at: 16.7, speaker: 'ai', text: 'chatRight' },
  { at: 16.82, speaker: 'ai', text: 'chatFixed' },
  { at: 16.94, speaker: 'engineer', text: 'chatBroken' },
];

/**
 * The moments that picture and sound share, in seconds from the start of the film, by the part they
 * happen in. A time that only one part's picture uses stays in that part's file, and a time that
 * only the sound uses stays with the sound.
 */
export const upgradeTimes = {
  'press': {
    /** The cursor presses the button. */
    click: 1.15,
  },
  'news': {
    rewind: 2,
    newsArrives: 2.6,
    bossLeansIn: 4,
    bossSpeaks: 4.35,
  },
  'first-error': {
    firstError: 6.5,
    doorOpens: 6.9,
    /** The engineer fixes the first error. */
    repair: 7.9,
    /** Each error that appears after the repair. */
    newErrors: [8.3, 8.34, 9, 9.04, 9.4, 9.44],
  },
  'chat': {
    lines: chatLines,
    scream: 17,
    black: 17.72,
  },
  'dawn': {
    fishPassesWindow: 19.95,
  },
  'fish': {
    /** The fish has left the window it began to pass at dawn. */
    fishLeavesWindow: 21.05,
    fishComesIn: 21,
    bites: [22.42, 22.66, 22.9, 23.14, 23.38, 23.62],
    /** The fish spits out the check mark. */
    spit: 23.96,
    /** The fish says that the error is fixed. */
    fishSpeaks: 24.3,
    /** The engineer asks who the fish is. */
    engineerAsks: 24.9,
  },
  'end': {
    logo: 26,
    notification: 28.3,
    lastScream: 29.05,
  },
} as const satisfies Readonly<Record<UpgradePart, unknown>>;
