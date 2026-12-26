import { getDuckedVolume } from '../mix';
import type { FrameRange } from '../mix';
import type { Language } from '../storyboard';
import { getMenuPartTimings, getMenuSentenceTiming } from './timing';

/**
 * The frames of the film where the voice speaks, one range per part. The pauses between them are
 * long enough for the music to rise and fall once, so no ranges need to be joined.
 */
export const getMenuSpokenRanges = (language: Language): FrameRange[] =>
  getMenuPartTimings(language).map(({ id, from }) => {
    const { start, end } = getMenuSentenceTiming(id, language);
    return { start: from + start, end: from + end };
  });

/** Found once here, because the volume is needed on every frame. */
const spokenRanges: Readonly<Record<Language, FrameRange[]>> = {
  'en': getMenuSpokenRanges('en'),
  'zh-TW': getMenuSpokenRanges('zh-TW'),
};

/** The music's volume at a frame of one language's menu case Short. */
export const getMenuBedVolume = (frame: number, language: Language): number =>
  getDuckedVolume(frame, spokenRanges[language]);
