import { FPS } from '../storyboard';
import type { Language } from '../storyboard';
import { INSTALL_CAPTION_TAIL_SECONDS, installLineTimings } from './timing';
import type { InstallLineTiming } from './timing';

export type CaptionTime = {
  readonly line: InstallLineTiming;
  /** The caption's first frame. */
  readonly from: number;
  /** The first frame after the caption. */
  readonly to: number;
};

/** When every spoken line's caption is on screen: until shortly after the line, or until the next line starts if that is sooner. */
export const getCaptionTimes = (language: Language): readonly CaptionTime[] => {
  const getFrom = (line: InstallLineTiming): number => Math.round(line.start[language] * FPS);
  return installLineTimings.map((line, index) => {
    const next = installLineTimings[index + 1];
    const end = Math.floor((line.start[language] + line.seconds[language] + INSTALL_CAPTION_TAIL_SECONDS) * FPS);
    return { line, from: getFrom(line), to: next ? Math.min(end, getFrom(next)) : end };
  });
};

/** The line whose caption is on screen on a frame of the film, or null. */
export const getCaptionAt = (frame: number, language: Language): InstallLineTiming | null =>
  getCaptionTimes(language).find(({ from, to }) => frame >= from && frame < to)?.line ?? null;
