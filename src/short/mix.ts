import { getDuckedVolume, RAMP_FRAMES } from '../mix';
import type { FrameRange } from '../mix';
import type { Language } from '../storyboard';
import { getShortSentenceTimings } from './timing';

/**
 * The frames where the short's voice speaks. Sentences closer together than the music needs to
 * rise and fall again share one range, so the music does not pump in the short pauses.
 */
export const getShortSpokenRanges = (language: Language): FrameRange[] =>
  getShortSentenceTimings(language).reduce<FrameRange[]>((ranges, { start, end }) => {
    const last = ranges[ranges.length - 1];
    if (last && start - last.end < 2 * RAMP_FRAMES) {
      return [...ranges.slice(0, -1), { start: last.start, end }];
    }
    return [...ranges, { start, end }];
  }, []);

/** Found once here, because the volume is needed on every frame. */
const spokenRanges: Readonly<Record<Language, FrameRange[]>> = {
  'en': getShortSpokenRanges('en'),
  'zh-TW': getShortSpokenRanges('zh-TW'),
};

/** The music's volume at a frame of one language's short. */
export const getShortBedVolume = (frame: number, language: Language): number =>
  getDuckedVolume(frame, spokenRanges[language]);
