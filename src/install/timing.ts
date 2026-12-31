// The one timing file of the installation film: when, where and how large everything in it is. Its
// picture, texts and sound only read it. The import names the .ts extension because Node loads this
// file directly for scripts/stills.mjs. For the same reason it must not import the theme, an image
// or JSON.
//
// Most values are those of the finished material. The values under a comment that says "Measured"
// were not in it: they were found by drawing the same words in the project's heading font at weight
// 800 over the finished pictures of both languages, until the two matched within a pixel or two. In
// those pictures digits are DM Sans, not the Space Grotesk of the other Latin characters.
import { INSTALL_SHOTS, installFilm } from '../storyboard.ts';
import type { InstallLineId, InstallShot, InstallTextName, Language } from '../storyboard.ts';

// Every `from` and `to` counts frames from the start of the film, and `to` is always the first frame
// after. Every place and size is in pixels of the 1920×1080 picture.

type PerLanguage<Value> = Readonly<Record<Language, Value>>;

export type InstallShotTiming = {
  readonly id: InstallShot;
  readonly from: number;
  readonly to: number;
  /** The clip's path in public/install/. */
  readonly clip: string;
};

const clips: Readonly<Record<InstallShot, string>> = {
  liberty: 'clips/01-liberty1.mp4',
  vitruvian: 'clips/02-vitruvian2.mp4',
  pearl: 'clips/03-pearl3.mp4',
  venus: 'clips/04-venus4.mp4',
  babel: 'clips/05-babel5.mp4',
  watch: 'clips/06-watch6.mp4',
  wedding: 'clips/07-wedding7.mp4',
  oath: 'clips/08-oath8.mp4',
  calling: 'clips/09-calling9.mp4',
  train: 'clips/10-train10.mp4',
  park: 'clips/11-park11.mp4',
};

const addUpFrames = (shots: readonly InstallShot[]): number =>
  shots.reduce((sum, id) => sum + installFilm.frames[id], 0);

/** Every shot in the order the film shows them, each starting where the one before it ends. Both languages share them. */
export const installShotTimings: readonly InstallShotTiming[] = INSTALL_SHOTS.map((id, index) => ({
  id,
  from: addUpFrames(INSTALL_SHOTS.slice(0, index)),
  to: addUpFrames(INSTALL_SHOTS.slice(0, index + 1)),
  clip: clips[id],
}));

/** The film's length in frames. */
export const INSTALL_FILM_FRAMES = addUpFrames(INSTALL_SHOTS);

/** The shot that a frame of the film belongs to. */
export const getInstallShotAt = (frame: number): InstallShotTiming => {
  const shot = installShotTimings.find(({ from, to }) => frame >= from && frame < to);
  if (!shot) {
    throw new Error(`The installation film has no frame ${frame}.`);
  }
  return shot;
};

/** Where the gold-framed screen stands, and how it comes in: from `slide` pixels to the right, in `slideFrames` frames. */
export const installPanel = {
  x: 1024,
  y: 168,
  width: 852,
  height: 672,
  slide: 60,
  slideFrames: 14,
  // Measured.
  radius: 12,
} as const;

export type InstallPanelTiming = {
  readonly shot: InstallShot;
  readonly from: number;
  readonly to: number;
  /** The clip's path in public/install/. It starts with its shot, not at `from`. */
  readonly clip: PerLanguage<string>;
};

export const installPanelTimings: readonly InstallPanelTiming[] = [
  { shot: 'pearl', from: 849, to: 1380, clip: { 'en': 'panels/en-03.mp4', 'zh-TW': 'panels/zh-TW-03.mp4' } },
  { shot: 'venus', from: 1385, to: 1920, clip: { 'en': 'panels/en-04.mp4', 'zh-TW': 'panels/zh-TW-04.mp4' } },
  { shot: 'babel', from: 1925, to: 2700, clip: { 'en': 'panels/en-05.mp4', 'zh-TW': 'panels/zh-TW-05.mp4' } },
  { shot: 'watch', from: 2705, to: 3480, clip: { 'en': 'panels/en-06.mp4', 'zh-TW': 'panels/zh-TW-06.mp4' } },
  { shot: 'wedding', from: 3485, to: 4011, clip: { 'en': 'panels/en-07.mp4', 'zh-TW': 'panels/zh-TW-07.mp4' } },
  { shot: 'oath', from: 4265, to: 4800, clip: { 'en': 'panels/en-08.mp4', 'zh-TW': 'panels/zh-TW-08.mp4' } },
  { shot: 'calling', from: 4805, to: 5520, clip: { 'en': 'panels/en-09.mp4', 'zh-TW': 'panels/zh-TW-09.mp4' } },
];

/** The frame of a panel's clip that belongs to the panel's first frame. Clips start with their shot, so a panel that appears later must not start its clip at 0. */
export const getInstallPanelTrim = ({ shot, from }: InstallPanelTiming): number =>
  from - installShotTimings.find(({ id }) => id === shot)!.from;

/** The look of every text without a caption, by name. */
export type InstallTextStyle = 'step' | 'mark' | 'hand' | 'note' | 'stop' | 'stop-time' | 'end-name' | 'end-address';

/** The font size of every text without a caption. Measured. */
export const installTextSizes: Readonly<Record<InstallTextStyle, number>> = {
  'step': 46,
  'mark': 46,
  'hand': 46,
  'note': 28,
  'stop': 36,
  'stop-time': 32,
  'end-name': 66,
  'end-address': 44,
};

export type InstallStepTiming = {
  readonly text: InstallTextName;
  /** The text in the round badge before the title, or null for a title without a badge. */
  readonly mark: InstallTextName | null;
  readonly style: InstallTextStyle;
  readonly shot: InstallShot;
  readonly from: number;
  readonly to: number;
  /** What `x` is: the plate's left edge or its center. */
  readonly align: 'left' | 'center';
  readonly x: number;
  /** The plate's top edge. */
  readonly y: number;
};

/** The step titles at the top of the picture. */
export const installStepTimings: readonly InstallStepTiming[] = [
  { text: 'step-vitruvian', mark: null, style: 'step', shot: 'vitruvian', from: 366, to: 780, align: 'center', x: 960, y: 28 },
  { text: 'step-pearl', mark: 'mark-pearl', style: 'step', shot: 'pearl', from: 786, to: 1380, align: 'left', x: 44, y: 40 },
  { text: 'step-venus', mark: 'mark-venus', style: 'step', shot: 'venus', from: 1386, to: 1920, align: 'left', x: 44, y: 40 },
  { text: 'step-babel', mark: 'mark-babel', style: 'step', shot: 'babel', from: 1926, to: 2700, align: 'left', x: 44, y: 40 },
  { text: 'step-watch', mark: 'mark-watch', style: 'step', shot: 'watch', from: 2706, to: 3480, align: 'left', x: 44, y: 40 },
  { text: 'step-wedding', mark: 'mark-wedding', style: 'step', shot: 'wedding', from: 3486, to: 4260, align: 'left', x: 44, y: 40 },
  { text: 'step-oath', mark: 'mark-oath', style: 'step', shot: 'oath', from: 4266, to: 4800, align: 'left', x: 44, y: 40 },
  { text: 'step-calling', mark: 'mark-calling', style: 'step', shot: 'calling', from: 4806, to: 5520, align: 'left', x: 44, y: 40 },
  { text: 'step-train', mark: null, style: 'step', shot: 'train', from: 5526, to: 6000, align: 'left', x: 44, y: 40 },
];

/** The plate of a step title, as wide as its words. The badge and the title are centered on its height. Measured. */
export const installStepPlate = {
  height: 88,
  radius: 20,
  paddingLeft: 34,
  paddingRight: 34,
  badge: {
    style: 'mark' satisfies InstallTextStyle,
    /** The diameter. */
    size: 62,
    /** From the plate's left edge to the badge. It replaces `paddingLeft`. */
    left: 22,
    /** From the badge to the title. */
    gap: 18,
  },
} as const;

export type InstallHandTiming = {
  readonly text: InstallTextName;
  readonly style: InstallTextStyle;
  readonly shot: InstallShot;
  readonly from: number;
  readonly to: number;
  /** The center of the clay badge in the picture. */
  readonly x: number;
  readonly y: number;
  /** The side of the badge that the label is on. */
  readonly side: 'left' | 'right';
};

/** The labels beside the six hands of the vitruvian shot. They have no plate. */
export const installHandTimings: readonly InstallHandTiming[] = [
  { text: 'hand-claude', style: 'hand', shot: 'vitruvian', from: 387, to: 780, x: 515, y: 335, side: 'left' },
  { text: 'hand-app', style: 'hand', shot: 'vitruvian', from: 405, to: 780, x: 663, y: 148, side: 'left' },
  { text: 'hand-repo', style: 'hand', shot: 'vitruvian', from: 423, to: 780, x: 1252, y: 148, side: 'right' },
  { text: 'hand-station', style: 'hand', shot: 'vitruvian', from: 441, to: 780, x: 1399, y: 337, side: 'right' },
  { text: 'hand-team', style: 'hand', shot: 'vitruvian', from: 459, to: 780, x: 1433, y: 622, side: 'right' },
  { text: 'hand-issue', style: 'hand', shot: 'vitruvian', from: 480, to: 780, x: 482, y: 622, side: 'left' },
];

/** From the center of a clay badge to the near edge of its label. The label is centered on the badge's height. */
export const INSTALL_HAND_DISTANCE = 66;

export type InstallSpeaker = 'boss' | 'narrator' | 'fish' | 'stranger' | 'engineer';

/** The look of a caption, by name. */
export type InstallCaptionStyle = 'narration' | 'shout' | 'fish' | 'stranger' | 'engineer';

/** A caption's font size, and the distance from its plate to the bottom of the picture. Captions are centered from left to right. */
export const installCaptionStyles: Readonly<Record<InstallCaptionStyle, { readonly size: number; readonly bottom: number }>> = {
  narration: { size: 44, bottom: 34 },
  shout: { size: 74, bottom: 60 },
  fish: { size: 62, bottom: 34 },
  stranger: { size: 54, bottom: 34 },
  engineer: { size: 62, bottom: 60 },
};

/**
 * The plate of every caption, as wide as its words. Measured. No key frame shows an engineer's
 * caption, but the other four styles share these values, so it has them too.
 */
export const installCaptionPlate = {
  paddingTop: 12,
  paddingBottom: 14,
  paddingX: 32,
  radius: 18,
  /** The height of a line as a factor on the font size. */
  lineHeight: 1.28,
} as const;

/** How long a caption stays after its line has been spoken, in seconds. */
export const INSTALL_CAPTION_TAIL_SECONDS = 0.3;

/** When a spoken line starts, who speaks it and how long it is in each language. */
export type InstallLineTiming = {
  /** The line's name, which is also that of its sound file. */
  readonly id: InstallLineId;
  /** The text with the line's words, which is also its caption. */
  readonly text: InstallTextName;
  readonly shot: InstallShot;
  readonly speaker: InstallSpeaker;
  readonly style: InstallCaptionStyle;
  /** In seconds from the start of the film. */
  readonly start: PerLanguage<number>;
  readonly seconds: PerLanguage<number>;
  /** The factors on the level of the music and of the effects while the line is spoken. */
  readonly music: number;
  readonly effects: number;
};

// The `music` of s5d, s10a and s10b is lower than the 0.45 of the finished material: the music is
// louder there, and at 0.45 it would be less than 12 dB below the narrator.
const lineTimes: Readonly<Record<InstallLineId, Omit<InstallLineTiming, 'id' | 'text'>>> = {
  'boss-automate': { shot: 'liberty', speaker: 'boss', style: 'shout', start: { 'en': 2.75, 'zh-TW': 2.75 }, seconds: { 'en': 1.266, 'zh-TW': 1.428 }, music: 0.6, effects: 0.85 },
  's1': { shot: 'liberty', speaker: 'narrator', style: 'narration', start: { 'en': 6.3, 'zh-TW': 6.3 }, seconds: { 'en': 3.051, 'zh-TW': 2.832 }, music: 0.45, effects: 0.6 },
  's2a': { shot: 'vitruvian', speaker: 'narrator', style: 'narration', start: { 'en': 16.6, 'zh-TW': 16.6 }, seconds: { 'en': 1.827, 'zh-TW': 1.904 }, music: 0.45, effects: 0.6 },
  's2b': { shot: 'vitruvian', speaker: 'narrator', style: 'narration', start: { 'en': 18.807, 'zh-TW': 18.884 }, seconds: { 'en': 5.44, 'zh-TW': 5.708 }, music: 0.45, effects: 0.6 },
  's3a': { shot: 'pearl', speaker: 'narrator', style: 'narration', start: { 'en': 29.6, 'zh-TW': 29.6 }, seconds: { 'en': 3.208, 'zh-TW': 3.637 }, music: 0.45, effects: 0.6 },
  's3b': { shot: 'pearl', speaker: 'narrator', style: 'narration', start: { 'en': 33.188, 'zh-TW': 33.617 }, seconds: { 'en': 3.948, 'zh-TW': 4.003 }, music: 0.45, effects: 0.6 },
  's3c': { shot: 'pearl', speaker: 'narrator', style: 'narration', start: { 'en': 37.517, 'zh-TW': 38 }, seconds: { 'en': 2.225, 'zh-TW': 2.957 }, music: 0.45, effects: 0.6 },
  's4a': { shot: 'venus', speaker: 'narrator', style: 'narration', start: { 'en': 49.6, 'zh-TW': 49.6 }, seconds: { 'en': 1.746, 'zh-TW': 2.211 }, music: 0.45, effects: 0.6 },
  's4b': { shot: 'venus', speaker: 'narrator', style: 'narration', start: { 'en': 51.726, 'zh-TW': 52.191 }, seconds: { 'en': 4.299, 'zh-TW': 3.818 }, music: 0.45, effects: 0.6 },
  's4c': { shot: 'venus', speaker: 'narrator', style: 'narration', start: { 'en': 56.405, 'zh-TW': 56.389 }, seconds: { 'en': 2.583, 'zh-TW': 3.103 }, music: 0.45, effects: 0.6 },
  's5a': { shot: 'babel', speaker: 'narrator', style: 'narration', start: { 'en': 68.4, 'zh-TW': 68.4 }, seconds: { 'en': 3.468, 'zh-TW': 3.306 }, music: 0.45, effects: 0.6 },
  's5b': { shot: 'babel', speaker: 'narrator', style: 'narration', start: { 'en': 72.248, 'zh-TW': 72.086 }, seconds: { 'en': 5.232, 'zh-TW': 5.464 }, music: 0.45, effects: 0.6 },
  's5c': { shot: 'babel', speaker: 'narrator', style: 'narration', start: { 'en': 77.86, 'zh-TW': 77.931 }, seconds: { 'en': 3.269, 'zh-TW': 3.339 }, music: 0.45, effects: 0.6 },
  's5d': { shot: 'babel', speaker: 'narrator', style: 'narration', start: { 'en': 81.509, 'zh-TW': 81.65 }, seconds: { 'en': 3.866, 'zh-TW': 5.021 }, music: 0.36, effects: 0.6 },
  's6a': { shot: 'watch', speaker: 'narrator', style: 'narration', start: { 'en': 96.4, 'zh-TW': 96.4 }, seconds: { 'en': 3.435, 'zh-TW': 3.24 }, music: 0.45, effects: 0.6 },
  's6b': { shot: 'watch', speaker: 'narrator', style: 'narration', start: { 'en': 100.215, 'zh-TW': 100.02 }, seconds: { 'en': 6.654, 'zh-TW': 5.762 }, music: 0.45, effects: 0.6 },
  's6c': { shot: 'watch', speaker: 'narrator', style: 'narration', start: { 'en': 107.249, 'zh-TW': 106.162 }, seconds: { 'en': 2.87, 'zh-TW': 3.713 }, music: 0.45, effects: 0.6 },
  's7a': { shot: 'wedding', speaker: 'narrator', style: 'narration', start: { 'en': 118, 'zh-TW': 118 }, seconds: { 'en': 2.515, 'zh-TW': 3.914 }, music: 0.45, effects: 0.6 },
  's7b': { shot: 'wedding', speaker: 'narrator', style: 'narration', start: { 'en': 120.895, 'zh-TW': 122.294 }, seconds: { 'en': 6.138, 'zh-TW': 6.549 }, music: 0.45, effects: 0.6 },
  's7c': { shot: 'wedding', speaker: 'narrator', style: 'narration', start: { 'en': 127.413, 'zh-TW': 129.223 }, seconds: { 'en': 3.39, 'zh-TW': 3.499 }, music: 0.45, effects: 0.6 },
  'fish-duty': { shot: 'wedding', speaker: 'fish', style: 'fish', start: { 'en': 139.9, 'zh-TW': 139.9 }, seconds: { 'en': 0.623, 'zh-TW': 0.71 }, music: 0.6, effects: 0.85 },
  'stranger': { shot: 'oath', speaker: 'stranger', style: 'stranger', start: { 'en': 143.7, 'zh-TW': 143.7 }, seconds: { 'en': 1.48, 'zh-TW': 1.054 }, music: 0.6, effects: 0.85 },
  's8a': { shot: 'oath', speaker: 'narrator', style: 'narration', start: { 'en': 148.3, 'zh-TW': 148.3 }, seconds: { 'en': 1.99, 'zh-TW': 2.138 }, music: 0.45, effects: 0.6 },
  's8b': { shot: 'oath', speaker: 'narrator', style: 'narration', start: { 'en': 150.67, 'zh-TW': 150.818 }, seconds: { 'en': 4.447, 'zh-TW': 4.684 }, music: 0.45, effects: 0.6 },
  's8c': { shot: 'oath', speaker: 'narrator', style: 'narration', start: { 'en': 155.497, 'zh-TW': 155.882 }, seconds: { 'en': 2.971, 'zh-TW': 3.45 }, music: 0.45, effects: 0.6 },
  'fish-me': { shot: 'calling', speaker: 'fish', style: 'fish', start: { 'en': 162, 'zh-TW': 162 }, seconds: { 'en': 0.442, 'zh-TW': 0.57 }, music: 0.6, effects: 0.85 },
  's9a': { shot: 'calling', speaker: 'narrator', style: 'narration', start: { 'en': 164.6, 'zh-TW': 164.6 }, seconds: { 'en': 4.125, 'zh-TW': 4.045 }, music: 0.45, effects: 0.6 },
  's9b': { shot: 'calling', speaker: 'narrator', style: 'narration', start: { 'en': 171.5, 'zh-TW': 171.5 }, seconds: { 'en': 4.013, 'zh-TW': 4.895 }, music: 0.45, effects: 0.6 },
  's10a': { shot: 'train', speaker: 'narrator', style: 'narration', start: { 'en': 188, 'zh-TW': 188 }, seconds: { 'en': 3.506, 'zh-TW': 4.023 }, music: 0.25, effects: 0.6 },
  's10b': { shot: 'train', speaker: 'narrator', style: 'narration', start: { 'en': 191.886, 'zh-TW': 192.403 }, seconds: { 'en': 2.153, 'zh-TW': 2.069 }, music: 0.25, effects: 0.6 },
  'boss-ask': { shot: 'park', speaker: 'boss', style: 'shout', start: { 'en': 201.2, 'zh-TW': 201.2 }, seconds: { 'en': 1.309, 'zh-TW': 0.876 }, music: 0.6, effects: 0.85 },
  'engineer-done': { shot: 'park', speaker: 'engineer', style: 'engineer', start: { 'en': 203.7, 'zh-TW': 203.7 }, seconds: { 'en': 0.92, 'zh-TW': 0.953 }, music: 0.6, effects: 0.85 },
  's11': { shot: 'park', speaker: 'narrator', style: 'narration', start: { 'en': 208.6, 'zh-TW': 208.6 }, seconds: { 'en': 3.286, 'zh-TW': 3.381 }, music: 0.45, effects: 0.6 },
};

/** Every spoken line, in the order the film speaks them. */
export const installLineTimings: readonly InstallLineTiming[] = installFilm.lines.map(({ id, text }) => ({
  id,
  text,
  ...lineTimes[id],
}));

export type InstallRoadStop = {
  readonly text: InstallTextName;
  readonly time: InstallTextName;
  readonly from: PerLanguage<number>;
};

const roadStops: readonly InstallRoadStop[] = [
  { text: 'road-scope', time: 'road-scope-time', from: { 'en': 5562, 'zh-TW': 5562 } },
  { text: 'road-shaped', time: 'road-shaped-time', from: { 'en': 5670, 'zh-TW': 5670 } },
  { text: 'road-pr', time: 'road-pr-time', from: { 'en': 5718, 'zh-TW': 5718 } },
  { text: 'road-delivered', time: 'road-delivered-time', from: { 'en': 5778, 'zh-TW': 5793 } },
];

/** The strip of the train shot with the real times of the demo Issue, the note above it and the picture of that Issue's labels. */
export const installRoad = {
  shot: 'train' satisfies InstallShot,
  from: 5547,
  to: 6000,
  x: 44,
  y: 150,
  width: 1240,
  height: 148,
  // Measured.
  radius: 20,
  stops: roadStops,
  /** The plates of the stops. The first and the last touch the insets, and the gaps between all of them are equal. Measured. */
  stopPlate: {
    style: 'stop' satisfies InstallTextStyle,
    y: 168,
    height: 61,
    insetX: 26,
    paddingTop: 6,
    paddingBottom: 8,
    paddingX: 22,
    radius: 12,
    lineHeight: 1.3,
  },
  /** The times, each centered under its stop. `y` is the middle of their height. Measured. */
  time: { style: 'stop-time' satisfies InstallTextStyle, y: 255 },
  /** The line between two stops: the middle of its height, and the space between it and a plate. Measured. */
  connector: { y: 197, thickness: 6, gap: 10 },
  /** The note's plate, as wide as its words and placed by its right edge. Measured. */
  note: {
    text: 'road-note' satisfies InstallTextName,
    style: 'note' satisfies InstallTextStyle,
    right: 1258,
    y: 104,
    height: 44,
    paddingTop: 3,
    paddingBottom: 5,
    paddingX: 14,
    radius: 10,
    lineHeight: 1.3,
  },
  /** The picture of the labels. Its width includes the border. */
  proof: {
    image: 'img/delivered.jpg',
    x: 1340,
    y: 150,
    width: 520,
    // Measured. The height includes the border too.
    height: 189,
    border: 10,
    radius: 12,
    from: { 'en': 5790, 'zh-TW': 5805 },
  },
} as const;

/** The end card of the park shot, over the picture frame. */
export const installEnd = {
  shot: 'park' satisfies InstallShot,
  from: 6246,
  to: 6480,
  // Everything below is measured.
  plate: { x: 734, y: 56, width: 452, height: 172, radius: 28 },
  /** The whole square image assets/logo.png, whose circle is a little smaller than the image. */
  logo: { x: 760, y: 80, size: 124 },
  /** The left and top edge of each text's line box, whose height is the font size. */
  name: { text: 'end-name' satisfies InstallTextName, style: 'end-name' satisfies InstallTextStyle, x: 914, y: 78 },
  address: { text: 'end-address' satisfies InstallTextName, style: 'end-address' satisfies InstallTextStyle, x: 914, y: 153 },
} as const;

/** The frames of the film that show its main moments. `npm run stills` renders them. */
export const installKeyFrames: readonly number[] = [
  60,
  200,
  330,
  420,
  560,
  760,
  900,
  1010,
  1200,
  1330,
  1420,
  1600,
  1800,
  1880,
  2060,
  2180,
  2400,
  2600,
  2760,
  2900,
  3100,
  3300,
  3400,
  3540,
  3720,
  3850,
  4080,
  4200,
  4350,
  4480,
  4600,
  4700,
  4780,
  4900,
  5050,
  5200,
  5300,
  5420,
  5560,
  5700,
  5800,
  5900,
  6060,
  6150,
  6260,
  6400,
  6479,
];
