// The one timing file of the sorcerer's apprentice film: when, where and how large everything in it
// is. Its picture, texts and sound only read it. The imports name the .ts extension because Node
// loads this file directly for scripts/stills.mjs. For the same reason it must not import the theme,
// an image or JSON.
//
// The values are those of the finished material: draft/apprentice/timeline.json at commit
// bb3c4de4e430a76e0a906658e92db028c5c7ad87 of this repository. A comment names those that are not.
import { APPRENTICE_SHOTS, apprenticeFilm } from '../storyboard.ts';
import type { ApprenticeLineId, ApprenticeShot, ApprenticeTextName, Language } from '../storyboard.ts';
import { apprenticeScrollCorners } from './scroll-corners.ts';
import type { ApprenticeScrollCorners, ApprenticeScrollShot } from './scroll-corners.ts';

// Every `from` and `to` counts frames from the start of the film, and `to` is always the first frame
// after. Every place and size is in pixels of the 1920×1080 picture, unless it says otherwise.

type PerLanguage<Value> = Readonly<Record<Language, Value>>;

/** How many frames the clay picture holds each pose. The scroll changes with it, counted from the first frame of its shot. The broom counter's number comes one frame before its pose. */
export const APPRENTICE_POSE_FRAMES = 3;

export type ApprenticeShotTiming = {
  readonly id: ApprenticeShot;
  readonly from: number;
  readonly to: number;
  /** The clip's path in public/apprentice/. */
  readonly clip: string;
};

const clips: Readonly<Record<ApprenticeShot, string>> = {
  order: 'clips/01-order1.mp4',
  hat: 'clips/02-hat2.mp4',
  many: 'clips/03-many3.mp4',
  done: 'clips/04-done4.mp4',
  fountain: 'clips/05-fountain5.mp4',
  spec: 'clips/06-spec6.mp4',
  queue: 'clips/07-queue7.mp4',
  check: 'clips/08-check8.mp4',
  ask: 'clips/09-ask9.mp4',
  dawn: 'clips/10-dawn10.mp4',
  end: 'clips/11-end11.mp4',
};

const addUpFrames = (shots: readonly ApprenticeShot[]): number =>
  shots.reduce((sum, id) => sum + apprenticeFilm.frames[id], 0);

/** Every shot in the order the film shows them, each starting where the one before it ends. Both languages share them. */
export const apprenticeShotTimings: readonly ApprenticeShotTiming[] = APPRENTICE_SHOTS.map((id, index) => ({
  id,
  from: addUpFrames(APPRENTICE_SHOTS.slice(0, index)),
  to: addUpFrames(APPRENTICE_SHOTS.slice(0, index + 1)),
  clip: clips[id],
}));

/** The film's length in frames. */
export const APPRENTICE_FILM_FRAMES = addUpFrames(APPRENTICE_SHOTS);

/** The shot that a frame of the film belongs to. */
export const getApprenticeShotAt = (frame: number): ApprenticeShotTiming => {
  const shot = apprenticeShotTimings.find(({ from, to }) => frame >= from && frame < to);
  if (!shot) {
    throw new Error(`The sorcerer's apprentice film has no frame ${frame}.`);
  }
  return shot;
};

/** The look of a numbered title, by name: red for a problem, blue for its answer. */
export type ApprenticeTitleStyle = 'problem' | 'answer';

/** The font size of a title, the top left corner, height and corner radius of its plate, and the diameter of its round badge. */
export const apprenticeTitleStyles: Readonly<Record<ApprenticeTitleStyle, {
  readonly size: number;
  readonly x: number;
  readonly y: number;
  readonly height: number;
  readonly radius: number;
  readonly badge: number;
}>> = {
  problem: { size: 54, x: 44, y: 40, height: 96, radius: 22, badge: 66 },
  answer: { size: 54, x: 44, y: 40, height: 96, radius: 22, badge: 66 },
};

export type ApprenticeTitleTiming = {
  readonly text: ApprenticeTextName;
  /** The number in the badge. A problem and its answer have the same one. */
  readonly mark: ApprenticeTextName;
  readonly style: ApprenticeTitleStyle;
  readonly shot: ApprenticeShot;
  readonly from: number;
  readonly to: number;
};

/** The numbered titles at the top left. Each comes in by growing from its left edge. */
export const apprenticeTitleTimings: readonly ApprenticeTitleTiming[] = [
  { text: 'title-many', mark: 'mark-many', style: 'problem', shot: 'many', from: 515, to: 780 },
  { text: 'title-done', mark: 'mark-done', style: 'problem', shot: 'done', from: 785, to: 1020 },
  { text: 'title-fountain', mark: 'mark-fountain', style: 'problem', shot: 'fountain', from: 1025, to: 1260 },
  { text: 'title-queue', mark: 'mark-queue', style: 'answer', shot: 'queue', from: 1565, to: 1800 },
  { text: 'title-check', mark: 'mark-check', style: 'answer', shot: 'check', from: 1805, to: 2070 },
  { text: 'title-ask', mark: 'mark-ask', style: 'answer', shot: 'ask', from: 2075, to: 2340 },
];

/** How many brooms there are, at the top right. */
export const apprenticeCounter: {
  readonly shot: ApprenticeShot;
  readonly from: number;
  readonly to: number;
  /** From the plate's right edge to that of the picture. */
  readonly right: number;
  /** The plate's top edge. */
  readonly y: number;
  /** The font size of the number. */
  readonly size: number;
  readonly unitSize: number;
  /** The word after the number: `one` after 1, `many` after any other. */
  readonly unit: { readonly one: ApprenticeTextName; readonly many: ApprenticeTextName };
  /** The number of brooms in every pose of the shot. */
  readonly poses: readonly number[];
} = {
  shot: 'many',
  from: 510,
  to: 780,
  right: 56,
  y: 40,
  size: 92,
  unitSize: 48,
  unit: { one: 'counter-one', many: 'counter-many' },
  poses: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 3, 4, 5, 5, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 19, 20, 21, 23, 25, 26, 28, 30, 31, 33, 35, 37, 39, 41, 43, 45, 47, 49, 51, 53, 56, 58, 60, 62, 65, 67, 69, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70, 70],
};

/**
 * How the words lie on the scroll. They are laid out on a flat box, which is then put on the four
 * corners of the paper with a perspective transform, so that they move and tilt with it.
 *
 * The box is `width` wide. Its height follows from the corners of the pose shown: the length of
 * their left edge, divided by the length of their top edge, times `width`. Every value called a
 * share, here and in the scrolls below, is a share of that height.
 */
export const apprenticeScrollLayout = {
  width: 600,
  /** From the box's left edge to the lines. A small round bullet stands before each line. */
  left: 34,
  /**
   * A heading at the top of the box, centered from left to right. These three values are not in
   * timeline.json but in the README.md beside it, at the same commit, under `scrolls`.
   */
  topHeading: {
    /** The share at which its top edge is. */
    top: 0.03,
    /** Its font size as a share. */
    size: 0.2,
    /** The largest font size, in pixels of the box. */
    maxSize: 120,
  },
} as const;

/** Where the heading is: at the top of the box, as the shared layout says, or in the middle of it in both directions, at a font size of its own. */
export type ApprenticeScrollHeading =
  | { readonly text: ApprenticeTextName; readonly place: 'top' }
  | { readonly text: ApprenticeTextName; readonly place: 'middle'; readonly size: PerLanguage<number> };

export type ApprenticeScrollLine = {
  readonly text: ApprenticeTextName;
  /** The share at which the line's top edge is. */
  readonly top: number;
  /** The font size, in pixels of the box. */
  readonly size: PerLanguage<number>;
};

export type ApprenticeScroll = {
  readonly shot: ApprenticeScrollShot;
  readonly heading: ApprenticeScrollHeading;
  readonly lines: readonly ApprenticeScrollLine[];
  /** The corners of the paper in every pose of the shot, or null while the scroll is not in the picture. */
  readonly corners: readonly (ApprenticeScrollCorners | null)[];
};

/** The words on the clay scroll, in every shot that shows them. */
export const apprenticeScrolls: readonly ApprenticeScroll[] = [
  {
    shot: 'spec',
    heading: { text: 'scroll-heading', place: 'top' },
    lines: [
      { text: 'scroll-tank', top: 0.38, size: { 'en': 70, 'zh-TW': 110 } },
      { text: 'scroll-sunrise', top: 0.66, size: { 'en': 70, 'zh-TW': 110 } },
    ],
    corners: apprenticeScrollCorners.spec,
  },
  {
    shot: 'check',
    heading: { text: 'scroll-heading', place: 'top' },
    lines: [
      { text: 'scroll-tank', top: 0.45, size: { 'en': 78, 'zh-TW': 110 } },
    ],
    corners: apprenticeScrollCorners.check,
  },
  {
    shot: 'ask',
    heading: { text: 'scroll-heading', place: 'top' },
    lines: [
      { text: 'scroll-tank', top: 0.3, size: { 'en': 70, 'zh-TW': 110 } },
      { text: 'scroll-sunrise', top: 0.53, size: { 'en': 70, 'zh-TW': 110 } },
      { text: 'scroll-fountain', top: 0.765, size: { 'en': 70, 'zh-TW': 110 } },
    ],
    corners: apprenticeScrollCorners.ask,
  },
  {
    shot: 'end',
    heading: { text: 'scroll-heading', place: 'middle', size: { 'en': 190, 'zh-TW': 230 } },
    lines: [],
    corners: apprenticeScrollCorners.end,
  },
];

/** The red stroke through a line of the scroll. It grows from left to right and then stays until the shot ends. */
export const apprenticeStroke = {
  shot: 'ask' satisfies ApprenticeScrollShot,
  /** Counted from 0, so 2 is the third line: the fountain. */
  line: 2,
  from: 2220,
  /** How many frames it takes to grow. */
  frames: 27,
  /** Both in pixels of the scroll's box. */
  width: 540,
  height: 36,
} as const;

export type ApprenticeSpeaker = 'boss' | 'engineer' | 'broom' | 'fish' | 'narrator';

/** The look of a caption, by name. */
export type ApprenticeCaptionStyle = 'narration' | 'shout' | 'engineer' | 'fish' | 'broom';

/** A caption's font size, and the distance from its plate to the bottom of the picture. */
export const apprenticeCaptionStyles: Readonly<Record<ApprenticeCaptionStyle, { readonly size: number; readonly bottom: number }>> = {
  narration: { size: 50, bottom: 40 },
  shout: { size: 74, bottom: 52 },
  engineer: { size: 62, bottom: 40 },
  fish: { size: 66, bottom: 40 },
  broom: { size: 62, bottom: 40 },
};

/**
 * How long a caption stays after its line has been spoken, in seconds. It ends earlier when the next
 * line starts before that, as after the Chinese line 2d.
 */
export const APPRENTICE_CAPTION_TAIL_SECONDS = 0.25;

/** When a spoken line starts, who speaks it and how long it is in each language. */
export type ApprenticeLineTiming = {
  /** The line's name, which is also that of its sound file. */
  readonly id: ApprenticeLineId;
  /** The text with the line's words, which is also its caption. */
  readonly text: ApprenticeTextName;
  readonly shot: ApprenticeShot;
  readonly speaker: ApprenticeSpeaker;
  /** Null for the last line, which has no caption because the end card shows its words. */
  readonly style: ApprenticeCaptionStyle | null;
  /** In seconds from the start of the film, the same in both languages. */
  readonly start: number;
  readonly seconds: PerLanguage<number>;
  /** The factors on the level of the music and of the effects while the line is spoken. */
  readonly music: number;
  readonly effects: number;
};

const lineTimes: Readonly<Record<ApprenticeLineId, Omit<ApprenticeLineTiming, 'id' | 'text'>>> = {
  '1b': { shot: 'order', speaker: 'boss', style: 'shout', start: 2.2, seconds: { 'en': 1.566, 'zh-TW': 1.787 }, music: 0.6, effects: 0.85 },
  '2d': { shot: 'hat', speaker: 'engineer', style: 'engineer', start: 10.4, seconds: { 'en': 1.561, 'zh-TW': 3.215 }, music: 0.6, effects: 0.85 },
  '2w': { shot: 'hat', speaker: 'broom', style: 'broom', start: 13.8, seconds: { 'en': 0.832, 'zh-TW': 0.296 }, music: 0.6, effects: 0.85 },
  '3n': { shot: 'many', speaker: 'narrator', style: 'narration', start: 18.5, seconds: { 'en': 2.765, 'zh-TW': 2.739 }, music: 0.45, effects: 0.6 },
  '4w': { shot: 'done', speaker: 'broom', style: 'broom', start: 27, seconds: { 'en': 0.595, 'zh-TW': 0.836 }, music: 0.6, effects: 0.85 },
  '4x': { shot: 'done', speaker: 'broom', style: 'broom', start: 28.2, seconds: { 'en': 0.546, 'zh-TW': 0.56 }, music: 0.6, effects: 0.85 },
  '4d': { shot: 'done', speaker: 'engineer', style: 'engineer', start: 30.6, seconds: { 'en': 1.177, 'zh-TW': 1.259 }, music: 0.6, effects: 0.85 },
  '5w': { shot: 'fountain', speaker: 'broom', style: 'broom', start: 35.6, seconds: { 'en': 1.398, 'zh-TW': 1.366 }, music: 0.6, effects: 0.85 },
  '5d': { shot: 'fountain', speaker: 'engineer', style: 'engineer', start: 38.6, seconds: { 'en': 0.923, 'zh-TW': 1.365 }, music: 0.6, effects: 0.85 },
  '6d': { shot: 'spec', speaker: 'engineer', style: 'engineer', start: 42.8, seconds: { 'en': 1.01, 'zh-TW': 0.782 }, music: 0.6, effects: 0.85 },
  '6f': { shot: 'spec', speaker: 'fish', style: 'fish', start: 46.4, seconds: { 'en': 1.285, 'zh-TW': 1.396 }, music: 0.6, effects: 0.85 },
  '6n': { shot: 'spec', speaker: 'narrator', style: 'narration', start: 48.9, seconds: { 'en': 1.73, 'zh-TW': 2.034 }, music: 0.45, effects: 0.6 },
  '7n': { shot: 'queue', speaker: 'narrator', style: 'narration', start: 54, seconds: { 'en': 2.633, 'zh-TW': 2.587 }, music: 0.45, effects: 0.6 },
  '8w': { shot: 'check', speaker: 'broom', style: 'broom', start: 60.8, seconds: { 'en': 0.645, 'zh-TW': 0.718 }, music: 0.6, effects: 0.85 },
  '8f': { shot: 'check', speaker: 'fish', style: 'fish', start: 62.5, seconds: { 'en': 1.765, 'zh-TW': 2 }, music: 0.6, effects: 0.85 },
  '8n': { shot: 'check', speaker: 'narrator', style: 'narration', start: 65, seconds: { 'en': 3.064, 'zh-TW': 3.012 }, music: 0.45, effects: 0.6 },
  '9w': { shot: 'ask', speaker: 'broom', style: 'broom', start: 70, seconds: { 'en': 1.852, 'zh-TW': 1.378 }, music: 0.6, effects: 0.85 },
  '9d': { shot: 'ask', speaker: 'engineer', style: 'engineer', start: 72.8, seconds: { 'en': 0.535, 'zh-TW': 0.395 }, music: 0.6, effects: 0.85 },
  '9n': { shot: 'ask', speaker: 'narrator', style: 'narration', start: 74.8, seconds: { 'en': 1.849, 'zh-TW': 1.888 }, music: 0.45, effects: 0.6 },
  '10b1': { shot: 'dawn', speaker: 'boss', style: 'shout', start: 82.4, seconds: { 'en': 1.139, 'zh-TW': 0.794 }, music: 0.6, effects: 0.85 },
  '10b2': { shot: 'dawn', speaker: 'boss', style: 'shout', start: 84, seconds: { 'en': 1.226, 'zh-TW': 1.221 }, music: 0.6, effects: 0.85 },
  '11n': { shot: 'end', speaker: 'narrator', style: null, start: 87.8, seconds: { 'en': 2.767, 'zh-TW': 3.829 }, music: 0.45, effects: 0.6 },
};

/** Every spoken line, in the order the film speaks them. */
export const apprenticeLineTimings: readonly ApprenticeLineTiming[] = apprenticeFilm.lines.map(({ id, text }) => ({
  id,
  text,
  ...lineTimes[id],
}));

/** The end card: a plate with the title, and below it a plate with the logo, the name and the address. */
export const apprenticeEnd = {
  shot: 'end' satisfies ApprenticeShot,
  from: 2625,
  to: 2790,
  /** How many frames it takes to fade in. */
  fadeFrames: 9,
  /** The card's top edge. */
  top: 560,
  title: { text: 'end-title' satisfies ApprenticeTextName, size: 86 },
  name: { text: 'end-name' satisfies ApprenticeTextName, size: 64 },
  address: { text: 'end-address' satisfies ApprenticeTextName, size: 64 },
  /** The side of the logo. */
  logoSize: 104,
} as const;

/** The frames of the film that show its main moments. `npm run stills` renders them. */
export const apprenticeKeyFrames: readonly number[] = [
  90,
  290,
  430,
  560,
  600,
  690,
  800,
  820,
  870,
  960,
  1100,
  1190,
  1300,
  1420,
  1500,
  1570,
  1650,
  1770,
  1840,
  1910,
  1990,
  2060,
  2130,
  2200,
  2290,
  2335,
  2400,
  2490,
  2550,
  2625,
  2700,
  2789,
];
