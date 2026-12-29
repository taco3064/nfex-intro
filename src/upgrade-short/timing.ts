// The one timing file of the clay paintings Short: its picture, texts and sound only read it. The
// import names the .ts extension because Node loads this file directly for scripts/stills.mjs. For
// the same reason it must not import the theme, an image or JSON.
import { UPGRADE_SHOTS, upgradeShort } from '../storyboard.ts';
import type { Language, UpgradeLineId, UpgradeShot, UpgradeTextName } from '../storyboard.ts';

// Every frame here counts from the start of the film, and `to` is always the first frame after.

export type UpgradeShotTiming = {
  readonly id: UpgradeShot;
  readonly from: number;
  readonly to: number;
  /** The clip's file name in public/upgrade-short/. */
  readonly clip: string;
};

const clips: Readonly<Record<UpgradeShot, string>> = {
  'wave': '01-wave.mp4',
  'napoleon': '02-napoleon.mp4',
  'scream': '03-scream.mp4',
  'gleaners': '04-gleaners.mp4',
  'marat': '05-marat.mp4',
  'adam': '06-adam.mp4',
  'supper': '07-supper.mp4',
  'dinner': '08-dinner.mp4',
  'starry-night': '09-starry-night.mp4',
  'mona-lisa': '10-mona-lisa.mp4',
};

const addUpFrames = (shots: readonly UpgradeShot[]): number =>
  shots.reduce((sum, id) => sum + upgradeShort.frames[id], 0);

/** Every shot in the order the film shows them, each starting where the one before it ends. Both languages share them. */
export const upgradeShotTimings: readonly UpgradeShotTiming[] = UPGRADE_SHOTS.map((id, index) => ({
  id,
  from: addUpFrames(UPGRADE_SHOTS.slice(0, index)),
  to: addUpFrames(UPGRADE_SHOTS.slice(0, index + 1)),
  clip: clips[id],
}));

/** The film's length in frames. */
export const UPGRADE_SHORT_FRAMES = addUpFrames(UPGRADE_SHOTS);

/** The shot that a frame of the film belongs to. */
export const getUpgradeShotAt = (frame: number): UpgradeShotTiming => {
  const shot = upgradeShotTimings.find(({ from, to }) => frame >= from && frame < to);
  if (!shot) {
    throw new Error(`The clay paintings Short has no frame ${frame}.`);
  }
  return shot;
};

/** The look of a text's plate, by name. */
export type UpgradeTextStyle = 'news' | 'alarm' | 'shout' | 'fish' | 'narration' | 'step' | 'address';

/** When and where a text is on the picture. */
export type UpgradeTextTiming = {
  readonly shot: UpgradeShot;
  readonly from: number;
  readonly to: number;
  readonly style: UpgradeTextStyle;
  /** The center of the text's plate in pixels, x and then y. */
  readonly center: readonly [x: number, y: number];
  /** The font size in pixels. */
  readonly size: Readonly<Record<Language, number>>;
  /** The rotation in degrees. */
  readonly rotate: number;
  /** Where the center of a moving text is at certain frames. It goes in a straight line from one to the next. */
  readonly path?: readonly (readonly [frame: number, x: number, y: number])[];
};

export const upgradeTextTimings: Readonly<Record<UpgradeTextName, UpgradeTextTiming>> = {
  'node': {
    shot: 'wave',
    from: 0,
    to: 120,
    style: 'news',
    center: [350, 585],
    size: { 'en': 118, 'zh-TW': 118 },
    rotate: -3,
  },
  'holes': {
    shot: 'wave',
    from: 21,
    to: 120,
    style: 'news',
    center: [350, 735],
    size: { 'en': 62, 'zh-TW': 78 },
    rotate: 2,
  },
  'severity': {
    shot: 'wave',
    from: 78,
    to: 120,
    style: 'alarm',
    center: [350, 870],
    size: { 'en': 70, 'zh-TW': 84 },
    rotate: -2,
  },
  'boss-upgrade': {
    shot: 'napoleon',
    from: 123,
    to: 163,
    style: 'shout',
    center: [507, 406],
    size: { 'en': 70, 'zh-TW': 118 },
    rotate: -4,
  },
  'boss-now': {
    shot: 'napoleon',
    from: 165,
    to: 208,
    style: 'shout',
    center: [507, 420],
    size: { 'en': 88, 'zh-TW': 90 },
    rotate: 3,
  },
  'boss-done': {
    shot: 'napoleon',
    from: 210,
    to: 252,
    style: 'shout',
    center: [507, 420],
    size: { 'en': 88, 'zh-TW': 110 },
    rotate: -3,
  },
  'burning': {
    shot: 'scream',
    from: 255,
    to: 315,
    style: 'alarm',
    center: [507, 385],
    size: { 'en': 102, 'zh-TW': 112 },
    rotate: -3,
  },
  'boss-ask': {
    shot: 'scream',
    from: 318,
    to: 360,
    style: 'shout',
    center: [507, 375],
    size: { 'en': 92, 'zh-TW': 92 },
    rotate: 2,
  },
  'fix-one': {
    shot: 'gleaners',
    from: 366,
    to: 465,
    style: 'news',
    center: [507, 380],
    size: { 'en': 86, 'zh-TW': 86 },
    rotate: 0,
  },
  'day-three': {
    shot: 'marat',
    from: 474,
    to: 555,
    style: 'news',
    center: [330, 385],
    size: { 'en': 84, 'zh-TW': 84 },
    rotate: 0,
  },
  'fish': {
    shot: 'adam',
    from: 588,
    to: 675,
    style: 'fish',
    center: [440, 420],
    size: { 'en': 72, 'zh-TW': 72 },
    rotate: -2,
  },
  'issue': {
    shot: 'supper',
    from: 690,
    to: 807,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 62, 'zh-TW': 62 },
    rotate: 0,
  },
  'step-issue': {
    shot: 'supper',
    from: 717,
    to: 747,
    style: 'step',
    center: [542, 635],
    size: { 'en': 66, 'zh-TW': 66 },
    rotate: 0,
    path: [
      [717, 542, 635],
      [720, 543, 617],
      [723, 544, 605],
      [726, 544, 600],
      [729, 543, 604],
      [732, 542, 615],
      [735, 518, 631],
      [738, 494, 647],
      [741, 470, 662],
      [744, 408, 655],
      [747, 289, 641],
    ],
  },
  'step-plan': {
    shot: 'supper',
    from: 756,
    to: 786,
    style: 'step',
    center: [635, 633],
    size: { 'en': 66, 'zh-TW': 66 },
    rotate: 0,
    path: [
      [756, 635, 633],
      [759, 613, 626],
      [762, 590, 623],
      [765, 567, 623],
      [768, 543, 627],
      [771, 519, 632],
      [774, 495, 638],
      [777, 472, 644],
      [780, 448, 649],
      [783, 386, 638],
      [786, 267, 626],
    ],
  },
  'step-code': {
    shot: 'supper',
    from: 795,
    to: 825,
    style: 'step',
    center: [618, 654],
    size: { 'en': 66, 'zh-TW': 66 },
    rotate: 0,
    path: [
      [795, 618, 654],
      [798, 596, 647],
      [801, 574, 638],
      [804, 552, 629],
      [807, 529, 620],
      [810, 506, 615],
      [813, 483, 615],
      [816, 461, 620],
      [819, 440, 631],
      [822, 379, 628],
      [825, 261, 624],
    ],
  },
  'tests': {
    shot: 'supper',
    from: 810,
    to: 930,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 62, 'zh-TW': 62 },
    rotate: 0,
  },
  'step-review': {
    shot: 'supper',
    from: 834,
    to: 864,
    style: 'step',
    center: [614, 661],
    size: { 'en': 66, 'zh-TW': 66 },
    rotate: 0,
    path: [
      [834, 614, 661],
      [837, 594, 642],
      [840, 573, 622],
      [843, 551, 606],
      [846, 529, 597],
      [849, 507, 596],
      [852, 484, 605],
      [855, 462, 621],
      [858, 439, 641],
      [861, 378, 643],
      [864, 259, 638],
    ],
  },
  'step-test': {
    shot: 'supper',
    from: 873,
    to: 897,
    style: 'step',
    center: [610, 640],
    size: { 'en': 66, 'zh-TW': 66 },
    rotate: 0,
    path: [
      [873, 610, 640],
      [876, 589, 620],
      [879, 567, 605],
      [882, 544, 598],
      [885, 544, 601],
      [888, 543, 612],
      [891, 541, 628],
      [894, 540, 646],
      [897, 538, 663],
    ],
  },
  'fix': {
    shot: 'dinner',
    from: 948,
    to: 1050,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 62, 'zh-TW': 62 },
    rotate: 0,
  },
  'ask': {
    shot: 'dinner',
    from: 1053,
    to: 1122,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 62, 'zh-TW': 62 },
    rotate: 0,
  },
  'boss-again': {
    shot: 'starry-night',
    from: 1137,
    to: 1174,
    style: 'shout',
    center: [560, 395],
    size: { 'en': 92, 'zh-TW': 92 },
    rotate: 3,
  },
  'engineer-done': {
    shot: 'starry-night',
    from: 1179,
    to: 1230,
    style: 'news',
    center: [507, 395],
    size: { 'en': 88, 'zh-TW': 88 },
    rotate: 0,
  },
  'coming': {
    shot: 'mona-lisa',
    from: 1254,
    to: 1317,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 61, 'zh-TW': 62 },
    rotate: 0,
  },
  'nibfin': {
    shot: 'mona-lisa',
    from: 1320,
    to: 1410,
    style: 'narration',
    center: [507, 390],
    size: { 'en': 74, 'zh-TW': 74 },
    rotate: 0,
  },
  'address': {
    shot: 'mona-lisa',
    from: 1320,
    to: 1410,
    style: 'address',
    center: [507, 1264],
    size: { 'en': 100, 'zh-TW': 100 },
    rotate: 0,
  },
};

export type UpgradeSpeaker = 'boss' | 'fish' | 'narrator' | 'engineer';

/** When a spoken line starts, who speaks it and how long it is in each language. */
export type UpgradeLineTiming = {
  readonly id: UpgradeLineId;
  readonly from: number;
  readonly speaker: UpgradeSpeaker;
  /** The text with the same words, which is on screen while the line is spoken. */
  readonly text: UpgradeTextName;
  readonly seconds: Readonly<Record<Language, number>>;
  /** The factor on the music's level while the line is spoken. */
  readonly music: number;
};

const lineTimes: Readonly<Record<UpgradeLineId, Omit<UpgradeLineTiming, 'id' | 'text'>>> = {
  'boss-upgrade': { from: 123, speaker: 'boss', seconds: { 'en': 1.29, 'zh-TW': 1.198 }, music: 0.55 },
  'boss-now': { from: 165, speaker: 'boss', seconds: { 'en': 1.307, 'zh-TW': 1.393 }, music: 0.55 },
  'boss-done': { from: 210, speaker: 'boss', seconds: { 'en': 1.184, 'zh-TW': 1.135 }, music: 0.55 },
  'boss-ask': { from: 318, speaker: 'boss', seconds: { 'en': 1.184, 'zh-TW': 0.783 }, music: 0.55 },
  'fix-one': { from: 366, speaker: 'engineer', seconds: { 'en': 1.335, 'zh-TW': 2.354 }, music: 0.3 },
  'fish': { from: 588, speaker: 'fish', seconds: { 'en': 1.66, 'zh-TW': 2.082 }, music: 0.3 },
  'issue': { from: 690, speaker: 'narrator', seconds: { 'en': 3.224, 'zh-TW': 2.516 }, music: 0.3 },
  'tests': { from: 810, speaker: 'narrator', seconds: { 'en': 2.264, 'zh-TW': 2.156 }, music: 0.3 },
  'fix': { from: 948, speaker: 'narrator', seconds: { 'en': 3.099, 'zh-TW': 2.798 }, music: 0.3 },
  'ask': { from: 1053, speaker: 'narrator', seconds: { 'en': 1.965, 'zh-TW': 2.022 }, music: 0.3 },
  'boss-again': { from: 1137, speaker: 'boss', seconds: { 'en': 1.184, 'zh-TW': 0.643 }, music: 0.3 },
  'engineer-done': { from: 1179, speaker: 'engineer', seconds: { 'en': 0.881, 'zh-TW': 0.953 }, music: 0.3 },
  'coming': { from: 1254, speaker: 'narrator', seconds: { 'en': 1.51, 'zh-TW': 1.761 }, music: 0.17 },
  'nibfin': { from: 1320, speaker: 'narrator', seconds: { 'en': 1.661, 'zh-TW': 1.522 }, music: 0.17 },
};

/** Every spoken line, in the order the film speaks them. */
export const upgradeLineTimings: readonly UpgradeLineTiming[] = upgradeShort.lines.map(({ id, text }) => ({
  id,
  text,
  ...lineTimes[id],
}));

/** The frames of the film that show its main moments. `npm run stills` renders them. */
export const upgradeKeyFrames: readonly number[] = [
  0,
  30,
  100,
  135,
  180,
  235,
  280,
  340,
  372,
  420,
  455,
  500,
  600,
  640,
  700,
  730,
  768,
  800,
  845,
  890,
  960,
  1010,
  1090,
  1140,
  1195,
  1270,
  1350,
  1409,
];
