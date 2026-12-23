// The imports name the .ts extension because Node loads this file directly for scripts/music.mjs.
// Nothing here reads __VOICE_MANIFEST__ when the file loads, only when a function needs clip lengths.
import { FPS, getNarration, short, storyboard } from '../storyboard.ts';
import type { Language, SpokenSentence } from '../storyboard.ts';
import { LEAD_IN_SECONDS, SENTENCE_GAP_SECONDS, toFrames } from '../timing.ts';
import type { SentenceTiming, VoiceManifest } from '../timing.ts';

/** The result frame stands this long before the story wipes over it: 2.5 s of the full tagline. */
export const RESULT_FRAMES = 75;

/** The end card with the logo and the website address, which stands until the short ends. */
export const END_CARD_FRAMES = 90;

/** One part of the short, in frames of the whole short. */
export type ShortPart = { readonly from: number; readonly frames: number };

export type ShortParts = {
  /** The merged PR and the tagline. */
  readonly result: ShortPart;
  /** An Issue goes through Shape, Deliver, Review and Merge. */
  readonly body: ShortPart;
  /** The logo and the website address. */
  readonly end: ShortPart;
};

/** The short's length in frames, from the storyboard. */
export const getShortFrames = (language: Language): number => Math.round(short.seconds[language] * FPS);

/** The short's sentences in one language, in the order it speaks them. */
export const getShortNarration = (language: Language): SpokenSentence[] => short.narration.map((id) => {
  const scene = storyboard.find(candidate => candidate.narration.some(sentence => sentence.id === id));
  if (!scene) {
    throw new Error(`The short speaks "${id}", which no scene of the storyboard has.`);
  }
  return getNarration(scene, language).find(sentence => sentence.id === id) as SpokenSentence;
});

/** Where each part starts and how long it is. The parts add up to the short's length. */
export const getShortParts = (language: Language): ShortParts => {
  const total = getShortFrames(language);
  const endFrom = total - END_CARD_FRAMES;
  return {
    result: { from: 0, frames: RESULT_FRAMES },
    body: { from: RESULT_FRAMES, frames: endFrom - RESULT_FRAMES },
    end: { from: endFrom, frames: END_CARD_FRAMES },
  };
};

/** The frame of the short where the logo arrives: after the wipe to the end card has finished. */
export const getShortLogoCueFrame = (language: Language): number =>
  getShortParts(language).end.from + toFrames(LEAD_IN_SECONDS);

/**
 * Start and end of each sentence in frames of the whole short. All but the last run one after
 * another from the start of the story, with the film's pause between them; the last one starts
 * with the logo. Every sentence must have its committed clip.
 */
export const getShortSentenceTimings = (
  language: Language,
  manifest: VoiceManifest = __VOICE_MANIFEST__[language],
): SentenceTiming[] => {
  const sentences = getShortNarration(language);
  const clipFrames = ({ id }: SpokenSentence): number => {
    const seconds = manifest[id];
    if (seconds === undefined) {
      throw new Error(`The short speaks "${id}", which has no ${language} voice clip.`);
    }
    return toFrames(seconds);
  };
  let nextStart = RESULT_FRAMES + toFrames(LEAD_IN_SECONDS);
  return sentences.map((sentence, index) => {
    const start = index === sentences.length - 1 ? getShortLogoCueFrame(language) : nextStart;
    const end = start + clipFrames(sentence);
    nextStart = end + toFrames(SENTENCE_GAP_SECONDS);
    return { id: sentence.id, text: sentence.text, start, end };
  });
};
