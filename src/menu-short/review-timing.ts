import type { Language } from '../storyboard';
import { getMenuSentenceTiming } from './timing';

/** When each step of the review part starts to come in, in frames of that part. */
export type ReviewStarts = { readonly draft: number; readonly approval: number; readonly published: number };

/**
 * The draft comes in with the first frame of the sentence, and the approval and the published line
 * follow it. Both languages use the same distances, which leave the published line time to be read
 * in the shorter part too.
 */
export const getReviewStarts = (language: Language): ReviewStarts => {
  const { start } = getMenuSentenceTiming('review', language);
  return { draft: start, approval: start + 33, published: start + 55 };
};
