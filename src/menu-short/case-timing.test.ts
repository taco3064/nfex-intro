import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES } from '../storyboard';
import { CASE_ENTRANCE_FRAMES, getCaseStarts } from './case-timing';
import { getMenuPartTimings, getMenuSentenceTiming } from './timing';

/**
 * The frame of the part by which the "25 hours" card must be complete, because the voice says the
 * number from about there on. Estimated from the loudness of the committed clips and the word order:
 * English says it just before the pause inside the sentence, Chinese after that pause.
 */
const NUMBER_SPOKEN_FRAME = { 'en': 75, 'zh-TW': 107 };

describe.each(LANGUAGES)('%s case part of the menu case Short', (language) => {
  const starts = getCaseStarts(language);
  const { from, to } = getMenuPartTimings(language).find(({ id }) => id === 'case')!;
  const length = to - from;

  it('brings the heading in within 0.5 seconds after the sentence starts, never before it', () => {
    const { start } = getMenuSentenceTiming('case', language);
    expect(starts.heading).toBeGreaterThanOrEqual(start);
    expect(starts.heading).toBeLessThanOrEqual(start + FPS / 2);
  });

  it('completes the "25 hours" card before the voice says the number', () => {
    expect(starts.timeCard + CASE_ENTRANCE_FRAMES).toBeLessThanOrEqual(NUMBER_SPOKEN_FRAME[language]);
  });

  it.each(['timeCard', 'issuesCard', 'people'] as const)('leaves the complete %s for at least 2 seconds', (name) => {
    expect(length - (starts[name] + CASE_ENTRANCE_FRAMES)).toBeGreaterThanOrEqual(2 * FPS);
  });

  it('never goes more than 3 seconds without something new coming in', () => {
    const changes = [0, ...Object.values(starts), length].sort((a, b) => a - b);
    changes.slice(1).forEach((frame, index) => {
      expect(frame - changes[index], `from frame ${changes[index]}`).toBeLessThanOrEqual(3 * FPS);
    });
  });
});
