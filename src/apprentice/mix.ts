import type { FrameRange } from '../mix';
import { getStepBackFactor } from '../step-back';
import type { SteppedBackRange } from '../step-back';
import { FPS } from '../storyboard';
import type { Language } from '../storyboard';
import { apprenticeLineTimings } from './timing';
import type { ApprenticeLineTiming } from './timing';

export const APPRENTICE_VOICE_VOLUME = 0.9;

/** The music between the lines. Each line's `music` factor in the timing file sets how far it steps back. */
export const APPRENTICE_MUSIC_VOLUME = 0.42;

/** The effects between the lines. Each line's `effects` factor in the timing file sets how far they step back. */
export const APPRENTICE_EFFECTS_VOLUME = 0.5;

/** How long the music and the effects take to step back before a line and to come up again after it: 0.25 seconds, which is not a whole number of frames. */
export const APPRENTICE_RAMP_FRAMES = 0.25 * FPS;

/**
 * The frames of the film in which a line is spoken. Its start, the same in both languages, is
 * rounded to the nearest frame, so the line is at most half a frame off its time. The last frame
 * may be only partly filled.
 */
export const getApprenticeLineRange = ({ start, seconds }: ApprenticeLineTiming, language: Language): FrameRange => {
  const from = Math.round(start * FPS);
  return { start: from, end: from + Math.ceil(seconds[language] * FPS) };
};

const findSteppedBackRanges = (sound: 'music' | 'effects', language: Language): readonly SteppedBackRange[] =>
  apprenticeLineTimings.map(line => ({ ...getApprenticeLineRange(line, language), factor: line[sound] }));

/** Found once here, because the volumes are needed on every frame. */
const steppedBackRanges = {
  music: { 'en': findSteppedBackRanges('music', 'en'), 'zh-TW': findSteppedBackRanges('music', 'zh-TW') },
  effects: { 'en': findSteppedBackRanges('effects', 'en'), 'zh-TW': findSteppedBackRanges('effects', 'zh-TW') },
} as const;

/** The music's volume at a frame of one language's film. */
export const getApprenticeMusicVolume = (frame: number, language: Language): number =>
  APPRENTICE_MUSIC_VOLUME * getStepBackFactor(frame, steppedBackRanges.music[language], APPRENTICE_RAMP_FRAMES);

/** The effects' volume at a frame of one language's film. */
export const getApprenticeEffectsVolume = (frame: number, language: Language): number =>
  APPRENTICE_EFFECTS_VOLUME * getStepBackFactor(frame, steppedBackRanges.effects[language], APPRENTICE_RAMP_FRAMES);
