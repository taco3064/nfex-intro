import { FPS } from '../storyboard';
import type { Language } from '../storyboard';
import { APPRENTICE_CAPTION_TAIL_SECONDS, apprenticeLineTimings } from './timing';
import type { ApprenticeCaptionStyle, ApprenticeLineTiming } from './timing';

/** A spoken line with a caption. */
type CaptionLine = ApprenticeLineTiming & { readonly style: ApprenticeCaptionStyle };

export type CaptionTime = {
  readonly line: CaptionLine;
  /** The caption's first frame. */
  readonly from: number;
  /** The first frame after the caption. */
  readonly to: number;
};

/** Taken off before rounding up, so that the error of adding decimals cannot add a frame. It is smaller than any time the timing file can tell apart. */
const ROUNDING_ERROR = 1e-6;

const hasCaption = (line: ApprenticeLineTiming): line is CaptionLine => line.style !== null;

const getFrom = ({ start }: ApprenticeLineTiming): number => Math.round(start * FPS);

/** When every caption is on screen: on every frame before its end, which is shortly after its line, or until the next line starts if that is sooner. The last line has none, because the end card shows its words. */
export const getCaptionTimes = (language: Language): readonly CaptionTime[] =>
  apprenticeLineTimings.flatMap((line, index) => {
    if (!hasCaption(line)) {
      return [];
    }
    const next = apprenticeLineTimings[index + 1];
    const end = Math.ceil((line.start + line.seconds[language] + APPRENTICE_CAPTION_TAIL_SECONDS) * FPS - ROUNDING_ERROR);
    return [{ line, from: getFrom(line), to: next ? Math.min(end, getFrom(next)) : end }];
  });

/** The line whose caption is on screen on a frame of the film, or null. */
export const getCaptionAt = (frame: number, language: Language): CaptionLine | null =>
  getCaptionTimes(language).find(({ from, to }) => frame >= from && frame < to)?.line ?? null;
