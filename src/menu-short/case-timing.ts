import type { Language } from '../storyboard';
import { getMenuSentenceTiming } from './timing';

/** How many frames each entrance of the case part takes. */
export const CASE_ENTRANCE_FRAMES = 14;

/** The frame of the case part where each of its elements starts to come in, from top to bottom. */
export type CaseStarts = {
  readonly heading: number;
  readonly client: number;
  readonly timeCard: number;
  readonly issuesCard: number;
  readonly people: number;
};

/**
 * When the case part's elements come in, following its sentence. The heading comes with the first
 * word, and the "25 hours" card is complete before the voice says the number. The people line counts
 * from the sentence's end: the languages' sentences differ in length, and this leaves the line on
 * screen long enough in the shorter one without a long still picture in the longer one.
 */
export const getCaseStarts = (language: Language): CaseStarts => {
  const { start, end } = getMenuSentenceTiming('case', language);
  return {
    heading: start,
    client: start + 12,
    timeCard: start + 32,
    issuesCard: start + 70,
    people: end - 64,
  };
};
