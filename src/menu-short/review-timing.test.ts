import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { getReviewStarts } from './review-timing';
import { getMenuSentenceTiming } from './timing';

/** How long the draft, the approval and the published line with its check mark each take to come in. */
const ENTRANCE_FRAMES = 14;

/** How long the complete published line stays before the next part starts to cover it. */
const PUBLISHED_REST_FRAMES = 20;

describe.each(LANGUAGES)('%s review part of the menu case Short', (language) => {
  const { draft, approval, published } = getReviewStarts(language);
  const partFrames = menuShort.frames[language].review;

  it('brings the draft in within 0.5 seconds after its sentence starts, not before it', () => {
    const { start } = getMenuSentenceTiming('review', language);
    const message = `The draft of the part "review" starts at frame ${draft} in ${language}, but must start from `
      + `frame ${start} to ${start + FPS / 2}, within 0.5 seconds after its sentence starts.`;
    expect(draft, message).toBeGreaterThanOrEqual(start);
    expect(draft, message).toBeLessThanOrEqual(start + FPS / 2);
  });

  it('shows the approval after the draft, and the published line after the approval', () => {
    expect(approval).toBeGreaterThanOrEqual(draft + ENTRANCE_FRAMES);
    expect(published).toBeGreaterThanOrEqual(approval + ENTRANCE_FRAMES);
  });

  it('leaves the complete published line time to be read', () => {
    expect(partFrames - (published + ENTRANCE_FRAMES)).toBeGreaterThanOrEqual(PUBLISHED_REST_FRAMES);
  });

  it('changes the picture at least every 3 seconds', () => {
    const changes = [0, draft, approval, published, partFrames];
    changes.slice(1).forEach((frame, index) => {
      expect(frame - changes[index], `from frame ${changes[index]}`).toBeLessThanOrEqual(3 * FPS);
    });
  });
});
