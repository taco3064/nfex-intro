import type { FrameRange } from '../mix';
import { FPS } from '../storyboard';
import type { Language } from '../storyboard';
import { upgradeLineTimings } from './timing';
import type { UpgradeLineTiming } from './timing';

export const UPGRADE_VOICE_VOLUME = 0.9;

/** The music between the lines. Each line's `music` factor in the timing file sets how far it steps back. */
export const UPGRADE_MUSIC_VOLUME = 0.42;

/** The effects between the narrator's lines and under the characters. */
export const UPGRADE_EFFECTS_VOLUME = 0.5;

/** The factor on the effects' level while the narrator speaks. */
export const UPGRADE_EFFECTS_NARRATION_FACTOR = 0.6;

/** How long the music and the effects take to step back before a line and to come up again after it. */
export const UPGRADE_RAMP_FRAMES = 8;

/** The frames of the film in which a line is spoken. The last one may be only partly filled. */
export const getUpgradeLineRange = ({ from, seconds }: UpgradeLineTiming, language: Language): FrameRange => ({
  start: from,
  end: from + Math.ceil(seconds[language] * FPS),
});

/** Frames in which a sound plays at its open level times the factor. */
type SteppedBackRange = FrameRange & { readonly factor: number };

type SteppedBackRanges = Readonly<Record<'music' | 'effects', readonly SteppedBackRange[]>>;

const findSteppedBackRanges = (language: Language): SteppedBackRanges => ({
  music: upgradeLineTimings.map(line => ({ ...getUpgradeLineRange(line, language), factor: line.music })),
  effects: upgradeLineTimings
    .filter(({ speaker }) => speaker === 'narrator')
    .map(line => ({ ...getUpgradeLineRange(line, language), factor: UPGRADE_EFFECTS_NARRATION_FACTOR })),
});

/** Found once here, because the volumes are needed on every frame. */
const steppedBackRanges: Readonly<Record<Language, SteppedBackRanges>> = {
  'en': findSteppedBackRanges('en'),
  'zh-TW': findSteppedBackRanges('zh-TW'),
};

/**
 * The factor on a sound's open level at a frame: a range's own factor on all of its frames, and 1
 * from UPGRADE_RAMP_FRAMES away from it. Near two ranges, the lower value wins.
 */
const getFactor = (frame: number, ranges: readonly SteppedBackRange[]): number =>
  Math.min(...ranges.map(({ start, end, factor }) => {
    const distance = Math.max(start - frame, frame - (end - 1), 0);
    // Equal steps in decibels sound even; equal steps in volume would not.
    return factor ** (1 - Math.min(1, distance / UPGRADE_RAMP_FRAMES));
  }));

/** The music's volume at a frame of one language's film. */
export const getUpgradeMusicVolume = (frame: number, language: Language): number =>
  UPGRADE_MUSIC_VOLUME * getFactor(frame, steppedBackRanges[language].music);

/** The effects' volume at a frame of one language's film. */
export const getUpgradeEffectsVolume = (frame: number, language: Language): number =>
  UPGRADE_EFFECTS_VOLUME * getFactor(frame, steppedBackRanges[language].effects);
