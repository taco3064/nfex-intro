// The one timing file of the sorcerer's apprentice film: when, where and how large everything in it
// is. Its picture, texts and sound only read it. The imports name the .ts extension because Node
// loads this file directly for scripts/stills.mjs. For the same reason it must not import the theme,
// an image or JSON.
//
// The values are those of the finished material: draft/apprentice-v2/timeline.json at commit
// 99fdf84cb32f92ea6956ae4ad42d854fd5616ef0 of this repository. A comment names those that are not.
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
  talk: 'clips/talk.mp4',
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

/** The look of a title, by name: red for a problem, blue for an answer. */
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
  /** The number in the badge, or null for a title without a badge. A problem and its answer have the same number. */
  readonly mark: ApprenticeTextName | null;
  readonly style: ApprenticeTitleStyle;
  readonly shot: ApprenticeShot;
  readonly from: number;
  readonly to: number;
};

/** The titles at the top left. Each comes in by growing from its left edge. */
export const apprenticeTitleTimings: readonly ApprenticeTitleTiming[] = [
  { text: 'title-many', mark: 'mark-many', style: 'problem', shot: 'many', from: 515, to: 780 },
  { text: 'title-done', mark: 'mark-done', style: 'problem', shot: 'done', from: 785, to: 1020 },
  { text: 'title-fountain', mark: 'mark-fountain', style: 'problem', shot: 'fountain', from: 1025, to: 1260 },
  { text: 'title-talk', mark: null, style: 'answer', shot: 'talk', from: 1565, to: 2070 },
  { text: 'title-queue', mark: 'mark-queue', style: 'answer', shot: 'queue', from: 2075, to: 2310 },
  { text: 'title-check', mark: 'mark-check', style: 'answer', shot: 'check', from: 2315, to: 2580 },
  { text: 'title-ask', mark: 'mark-ask', style: 'answer', shot: 'ask', from: 2585, to: 2850 },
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
   * timeline.json but in draft/apprentice/README.md, at the same commit, under `scrolls`.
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
  /** The frame on which the line starts to grow from its left edge. Without it, the line is there as long as the scroll is. */
  readonly from?: number;
};

export type ApprenticeScroll = {
  readonly shot: ApprenticeScrollShot;
  readonly heading: ApprenticeScrollHeading;
  readonly lines: readonly ApprenticeScrollLine[];
  /** The lines that contradict each other, counted from 0. They and their bullets are red during these frames. */
  readonly conflict?: { readonly lines: readonly number[]; readonly from: number; readonly to: number };
  /** The corners of the paper in every pose of the shot, or null while the scroll is not in the picture. */
  readonly corners: readonly (ApprenticeScrollCorners | null)[];
};

/** The words on the clay scroll, in every shot that shows them. */
export const apprenticeScrolls: readonly ApprenticeScroll[] = [
  {
    shot: 'spec',
    heading: { text: 'scroll-heading', place: 'top' },
    lines: [],
    corners: apprenticeScrollCorners.spec,
  },
  {
    shot: 'talk',
    heading: { text: 'scroll-heading', place: 'top' },
    lines: [
      { text: 'scroll-tank', top: 0.3, size: { 'en': 70, 'zh-TW': 110 }, from: 1698 },
      { text: 'scroll-sunrise', top: 0.53, size: { 'en': 70, 'zh-TW': 110 }, from: 1725 },
      { text: 'scroll-half', top: 0.765, size: { 'en': 70, 'zh-TW': 110 }, from: 1758 },
    ],
    conflict: { lines: [0, 2], from: 1806, to: 1920 },
    corners: apprenticeScrollCorners.talk,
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

export type ApprenticeStroke = {
  readonly shot: ApprenticeScrollShot;
  /** The line it crosses out, counted from 0. */
  readonly line: number;
  readonly from: number;
};

/** The red strokes through a line of the scroll. Each grows from left to right and then stays until its shot ends. */
export const apprenticeStrokes: readonly ApprenticeStroke[] = [
  { shot: 'talk', line: 2, from: 1920 },
  { shot: 'ask', line: 2, from: 2730 },
];

/** The look of every stroke. */
export const apprenticeStrokeLook = {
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
  'ta': { shot: 'talk', speaker: 'engineer', style: 'engineer', start: 52.6, seconds: { 'en': 1.222, 'zh-TW': 1.284 }, music: 0.6, effects: 0.85 },
  'tf': { shot: 'talk', speaker: 'fish', style: 'fish', start: 54.8, seconds: { 'en': 0.766, 'zh-TW': 1.024 }, music: 0.6, effects: 0.85 },
  'tr': { shot: 'talk', speaker: 'engineer', style: 'engineer', start: 56.5, seconds: { 'en': 1.944, 'zh-TW': 2.983 }, music: 0.6, effects: 0.85 },
  'ts': { shot: 'talk', speaker: 'fish', style: 'fish', start: 60.1, seconds: { 'en': 1.933, 'zh-TW': 2.43 }, music: 0.6, effects: 0.85 },
  'tt': { shot: 'talk', speaker: 'engineer', style: 'engineer', start: 63.25, seconds: { 'en': 0.787, 'zh-TW': 1.364 }, music: 0.6, effects: 0.85 },
  // The material has the music factor 0.45 here. With it, the music would be only 11.2 dB below the
  // English voice, and the film needs at least 12 dB under its narrator.
  'tn': { shot: 'talk', speaker: 'narrator', style: 'narration', start: 64.7, seconds: { 'en': 3.373, 'zh-TW': 3.744 }, music: 0.4, effects: 0.6 },
  '7n': { shot: 'queue', speaker: 'narrator', style: 'narration', start: 71, seconds: { 'en': 2.633, 'zh-TW': 2.587 }, music: 0.45, effects: 0.6 },
  '8w': { shot: 'check', speaker: 'broom', style: 'broom', start: 77.8, seconds: { 'en': 0.645, 'zh-TW': 0.718 }, music: 0.6, effects: 0.85 },
  '8f': { shot: 'check', speaker: 'fish', style: 'fish', start: 79.5, seconds: { 'en': 1.765, 'zh-TW': 2 }, music: 0.6, effects: 0.85 },
  '8n': { shot: 'check', speaker: 'narrator', style: 'narration', start: 82, seconds: { 'en': 3.064, 'zh-TW': 3.012 }, music: 0.45, effects: 0.6 },
  '9w': { shot: 'ask', speaker: 'broom', style: 'broom', start: 87, seconds: { 'en': 1.852, 'zh-TW': 1.378 }, music: 0.6, effects: 0.85 },
  '9d': { shot: 'ask', speaker: 'engineer', style: 'engineer', start: 89.8, seconds: { 'en': 0.535, 'zh-TW': 0.395 }, music: 0.6, effects: 0.85 },
  '9n': { shot: 'ask', speaker: 'narrator', style: 'narration', start: 91.8, seconds: { 'en': 1.849, 'zh-TW': 1.888 }, music: 0.45, effects: 0.6 },
  '10b1': { shot: 'dawn', speaker: 'boss', style: 'shout', start: 99.4, seconds: { 'en': 1.139, 'zh-TW': 0.794 }, music: 0.6, effects: 0.85 },
  '10b2': { shot: 'dawn', speaker: 'boss', style: 'shout', start: 101, seconds: { 'en': 1.226, 'zh-TW': 1.221 }, music: 0.6, effects: 0.85 },
  '11n': { shot: 'end', speaker: 'narrator', style: null, start: 104.8, seconds: { 'en': 2.767, 'zh-TW': 3.829 }, music: 0.45, effects: 0.6 },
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
  from: 3135,
  to: 3300,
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
  1612,
  1665,
  1705,
  1740,
  1790,
  1850,
  1900,
  1935,
  1960,
  2020,
  2080,
  2160,
  2280,
  2350,
  2420,
  2500,
  2570,
  2640,
  2710,
  2800,
  2845,
  2910,
  3000,
  3060,
  3135,
  3210,
  3299,
];
