// The imports name the .ts extension because Node loads this file directly for scripts/music.mjs
// and scripts/stills.mjs. For the same reason it must not import the theme, an image or JSON, and
// nothing here reads __VOICE_MANIFEST__ when the file loads, only when a function needs clip lengths.
import { getMenuNarration, MENU_PARTS, menuShort } from '../storyboard.ts';
import type { Language, MenuPart } from '../storyboard.ts';
import { LEAD_IN_SECONDS, toFrames } from '../timing.ts';
import type { SentenceTiming, VoiceManifest } from '../timing.ts';

/** One part's place in the film, in frames. `to` is the first frame after the part. */
export type MenuPartTiming = { readonly id: MenuPart; readonly from: number; readonly to: number };

const addUpFrames = (parts: readonly MenuPart[], language: Language): number =>
  parts.reduce((sum, id) => sum + menuShort.frames[language][id], 0);

/** Every part in the order one language's film shows them, each starting where the one before it ends. */
export const getMenuPartTimings = (language: Language): readonly MenuPartTiming[] =>
  MENU_PARTS.map((id, index) => ({
    id,
    from: addUpFrames(MENU_PARTS.slice(0, index), language),
    to: addUpFrames(MENU_PARTS.slice(0, index + 1), language),
  }));

/** The length of one language's film in frames. */
export const getMenuShortFrames = (language: Language): number => addUpFrames(MENU_PARTS, language);

/**
 * Start and end of a part's sentence, in frames of that part. The sentence starts when the slide
 * that brings the part in has finished. It must have its committed clip.
 */
export const getMenuSentenceTiming = (
  part: MenuPart,
  language: Language,
  manifest: VoiceManifest = __VOICE_MANIFEST__[language],
): SentenceTiming => {
  const { id, text } = getMenuNarration(language)[MENU_PARTS.indexOf(part)];
  const seconds = manifest[id];
  if (seconds === undefined) {
    throw new Error(`The menu case Short speaks "${id}", which has no ${language} voice clip.`);
  }
  const start = toFrames(LEAD_IN_SECONDS);
  return { id, text, start, end: start + toFrames(seconds) };
};

/** The frame of the last part where the logo comes in: the first one of that part's sentence. */
export const getMenuLogoStartFrame = (language: Language): number => getMenuSentenceTiming('end', language).start;

/** The frame of the film where the logo comes in and its sound plays. */
export const getMenuLogoCueFrame = (language: Language): number =>
  addUpFrames(MENU_PARTS.slice(0, MENU_PARTS.indexOf('end')), language) + getMenuLogoStartFrame(language);
