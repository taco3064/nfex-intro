import { inLanguage, storyboard } from './storyboard';
import { getSceneStartFrame, getSentenceTimings } from './timing';

/** Below full volume, so the narration, the music and a logo sound never add up to clipping. */
export const NARRATION_VOLUME = 0.8;

/** Quiet, because a narration sentence starts on the same frame as each logo sound. */
export const LOGO_SOUND_VOLUME = 0.25;

/** The music between scenes and after the last sentence. */
export const BED_OPEN_VOLUME = 0.16;

/** The music under the voice: about 15 dB below the narration, given how loud bed.wav and the clips are. */
export const BED_DUCKED_VOLUME = 0.06;

/** How long the music takes to rise or fall. The film's first sentence starts after exactly this long. */
const RAMP_FRAMES = 15;

/**
 * The frames of each scene's narration in the English film, the only one with music, from its
 * first sentence to its last. The short pauses between a scene's sentences are included, so
 * the music does not pump there.
 */
const spokenRanges = storyboard.map((scene) => {
  const sceneStart = getSceneStartFrame(scene.id, 'en');
  const timings = getSentenceTimings(inLanguage(scene, 'en'));
  return { start: sceneStart + timings[0].start, end: sceneStart + timings[timings.length - 1].end };
});

/** The music's volume at a frame of the English film. It is fully ducked from each range's first frame to its last. */
export const getBedVolume = (filmFrame: number): number => {
  const framesFromSpeech = Math.min(...spokenRanges.map(({ start, end }) =>
    Math.max(start - filmFrame, filmFrame - (end - 1), 0)));
  const openness = Math.min(1, framesFromSpeech / RAMP_FRAMES);
  // Equal steps in decibels sound even; equal steps in volume would not.
  return BED_DUCKED_VOLUME * (BED_OPEN_VOLUME / BED_DUCKED_VOLUME) ** openness;
};
