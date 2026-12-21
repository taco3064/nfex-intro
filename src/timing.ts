// The imports name the .ts extension because Node loads this file directly for scripts/voice.mjs.
import { FPS, TRANSITION_FRAMES, storyboard } from './storyboard.ts';
import type { Language, LocalizedScene, SceneId, SpokenSentence } from './storyboard.ts';

/** One language's measured clip lengths in seconds, by sentence id, from its public/voice/<language>/manifest.json. */
export type VoiceManifest = Readonly<Record<string, number>>;

/** A sentence's place in its scene. `end` is the first frame after the sentence. */
export type SentenceTiming = {
  readonly id: string;
  readonly text: string;
  readonly start: number;
  readonly end: number;
};

/** Speaking rate assumed for an English sentence that has no measured clip. */
export const ESTIMATED_WORDS_PER_MINUTE = 155;

/** The same for Chinese, in the units of countChineseWords. */
export const ESTIMATED_CHINESE_WORDS_PER_MINUTE = 230;

/** The first sentence starts here, after the incoming transition has finished. */
const LEAD_IN_SECONDS = 0.5;

const SENTENCE_GAP_SECONDS = 0.3;

/** Rounds up so clips and gaps never get shorter; the epsilon absorbs floating-point noise. */
const toFrames = (seconds: number): number => Math.ceil(seconds * FPS - 1e-6);

export const countWords = (text: string): number => text.split(/\s+/).length;

/** Every Chinese character and every English word or number counts as one, punctuation as nothing. */
export const countChineseWords = (text: string): number =>
  text.match(/\p{Script=Han}|[\p{Script=Latin}\p{N}]+(?:['’-][\p{Script=Latin}\p{N}]+)*/gu)?.length ?? 0;

const estimates: Readonly<Record<Language, { count: (text: string) => number; perMinute: number }>> = {
  'en': { count: countWords, perMinute: ESTIMATED_WORDS_PER_MINUTE },
  'zh-TW': { count: countChineseWords, perMinute: ESTIMATED_CHINESE_WORDS_PER_MINUTE },
};

const sentenceSeconds = (
  { id, text }: SpokenSentence,
  language: Language,
  manifest: VoiceManifest | null,
): number => {
  const { count, perMinute } = estimates[language];
  return manifest?.[id] ?? (count(text) / perMinute) * 60;
};

/**
 * Start and end of each sentence in frames, relative to the start of its scene. Unless a
 * manifest is given, the clip lengths are those of the scene's own language.
 */
export const getSentenceTimings = (
  scene: LocalizedScene,
  manifest: VoiceManifest | null = __VOICE_MANIFEST__[scene.language],
): SentenceTiming[] => {
  let nextStart = toFrames(LEAD_IN_SECONDS);
  return scene.narration.map((sentence) => {
    const start = nextStart;
    const end = start + toFrames(sentenceSeconds(sentence, scene.language, manifest));
    nextStart = end + toFrames(SENTENCE_GAP_SECONDS);
    return { id: sentence.id, text: sentence.text, start, end };
  });
};

/** Frames from the start of the scene's first sentence to the end of its last, gaps included. */
export const getNarrationFrames = (
  scene: LocalizedScene,
  manifest: VoiceManifest | null = __VOICE_MANIFEST__[scene.language],
): number => {
  const timings = getSentenceTimings(scene, manifest);
  return timings[timings.length - 1].end - timings[0].start;
};

/** The frame, relative to the scene, where the logo appears. Only scenes with a logo have one. */
export const getLogoCueFrame = (
  scene: LocalizedScene,
  manifest: VoiceManifest | null = __VOICE_MANIFEST__[scene.language],
): number => {
  const sentence = getSentenceTimings(scene, manifest).find(({ id }) => id === scene.logoSentenceId);
  if (!sentence) {
    throw new Error(`${scene.id} has no logo cue.`);
  }
  return sentence.start;
};

const secondsToSceneFrames = (seconds: number): number => Math.round(seconds * FPS);

/**
 * The scene's own length. Scenes must use this instead of
 * useVideoConfig().durationInFrames, which inside the film also counts the
 * outgoing transition. During that transition a scene holds its last frame.
 */
export const getSceneFrames = (scene: LocalizedScene): number => secondsToSceneFrames(scene.seconds);

/**
 * How long the film keeps a scene mounted. Every scene but the last runs on
 * for the length of the transition that covers it, so the overlaps cancel out
 * and the film stays as long as its scenes added up.
 */
export const getMountedFrames = (scene: LocalizedScene): number =>
  getSceneFrames(scene) + (scene.id === storyboard[storyboard.length - 1].id ? 0 : TRANSITION_FRAMES);

const addUpFrames = (scenes: typeof storyboard, language: Language): number =>
  scenes.reduce((sum, { seconds }) => sum + secondsToSceneFrames(seconds[language]), 0);

/** The frame of one language's film where the scene starts. */
export const getSceneStartFrame = (id: SceneId, language: Language): number =>
  addUpFrames(storyboard.slice(0, storyboard.findIndex(scene => scene.id === id)), language);

/** The length of one language's film. */
export const getTotalFrames = (language: Language): number => addUpFrames(storyboard, language);

/** The length of the English film, which the music bed is made for. */
export const TOTAL_FRAMES = getTotalFrames('en');
