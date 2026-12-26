import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { findTap, getGuestStart, getPhoneProgress, GUEST_SPEED } from './guest';
import { recordings } from './Order';
import { getMenuSentenceTiming } from './timing';

describe.each(LANGUAGES)('part 6 of the %s menu case Short', (language) => {
  const { frames: recordedFrames, taps } = recordings[language];
  const partFrames = Array.from({ length: menuShort.frames[language].guest }, (_, frame) => frame);
  const lastFrame = partFrames.length - 1;

  /** The recorded frame on screen at a frame of the part, by the same rule as in Order. */
  const getRecordedFrame = (frame: number): number =>
    Math.max(0, Math.min(recordedFrames - 1, Math.round((frame - getGuestStart(language)) * GUEST_SPEED)));

  /** The first frame of the part that shows a recorded frame or, when the speed skips that one, a later one. */
  const findFrameShowing = (recorded: number): number =>
    partFrames.findIndex(frame => getRecordedFrame(frame) >= recorded);

  it('brings the phone in within 0.5 seconds after its sentence starts, not before', () => {
    const { start } = getMenuSentenceTiming('guest', language);
    const latest = start + FPS / 2;
    const firstVisible = partFrames.findIndex(frame => getPhoneProgress(language, frame) > 0);
    const message = `The phone of the ${language} part "guest" must appear from frame ${start} to ${latest} of the part.`;
    expect(firstVisible, message).toBeGreaterThanOrEqual(start);
    expect(firstVisible, message).toBeLessThanOrEqual(latest);
    for (const frame of partFrames.slice(0, start)) {
      expect(getPhoneProgress(language, frame), `frame ${frame}`).toBe(0);
    }
  });

  it('has every tap marker down on its tap when the page reacts', () => {
    for (const { frame, x, y } of taps) {
      expect(findTap(language, findFrameShowing(frame)), `recorded frame ${frame}`).toEqual({ x, y, progress: 1 });
    }
  });

  it('shows the sent order before the part ends', () => {
    expect(getRecordedFrame(lastFrame)).toBeGreaterThan(taps[taps.length - 1].frame);
  });

  it('never goes more than 3 seconds without a visible change', () => {
    const changes = [0, getGuestStart(language), ...taps.map(({ frame }) => findFrameShowing(frame)), partFrames.length];
    changes.slice(1).forEach((change, index) => {
      expect(change - changes[index], `after frame ${changes[index]}`).toBeLessThanOrEqual(3 * FPS);
    });
  });
});
