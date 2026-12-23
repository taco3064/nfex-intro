import { inLanguage, storyboard } from './storyboard';
import type { Language } from './storyboard';
import { getSceneStartFrame, getSentenceTimings } from './timing';

/** Below full volume, so the narration, the music and a logo sound never add up to clipping. */
export const NARRATION_VOLUME = 0.8;

/** Quiet, because a narration sentence starts on the same frame as each logo sound. */
export const LOGO_SOUND_VOLUME = 0.25;

/** The music between scenes and after the last sentence. */
export const BED_OPEN_VOLUME = 0.16;

/** The music under the voice: about 15 dB below the narration, given how loud the beds and the clips are. */
export const BED_DUCKED_VOLUME = 0.06;

/** How long the music takes to rise or fall. Each film's first sentence starts after exactly this long. */
export const RAMP_FRAMES = 15;

/** Frames from `start` up to, not including, `end`. */
export type FrameRange = { readonly start: number; readonly end: number };

/**
 * The frames of each scene's narration in one language's film, from its first sentence to its
 * last. The short pauses between a scene's sentences are included, so the music does not pump
 * there.
 */
const findSpokenRanges = (language: Language): FrameRange[] => storyboard.map((scene) => {
  const sceneStart = getSceneStartFrame(scene.id, language);
  const timings = getSentenceTimings(inLanguage(scene, language));
  return { start: sceneStart + timings[0].start, end: sceneStart + timings[timings.length - 1].end };
});

/** Found once here, because the volume is needed on every frame. */
const spokenRanges: Readonly<Record<Language, FrameRange[]>> = {
  'en': findSpokenRanges('en'),
  'zh-TW': findSpokenRanges('zh-TW'),
};

/**
 * The music's volume at a frame, given the frames where a voice speaks. It is fully ducked from each
 * range's first frame to its last and takes RAMP_FRAMES to open fully away from them.
 */
export const getDuckedVolume = (frame: number, ranges: readonly FrameRange[]): number => {
  const framesFromSpeech = Math.min(...ranges.map(({ start, end }) =>
    Math.max(start - frame, frame - (end - 1), 0)));
  const openness = Math.min(1, framesFromSpeech / RAMP_FRAMES);
  // Equal steps in decibels sound even; equal steps in volume would not.
  return BED_DUCKED_VOLUME * (BED_OPEN_VOLUME / BED_DUCKED_VOLUME) ** openness;
};

/** The music's volume at a frame of one language's film. It is fully ducked from each range's first frame to its last. */
export const getBedVolume = (filmFrame: number, language: Language): number =>
  getDuckedVolume(filmFrame, spokenRanges[language]);
