import { describe, expect, it } from 'vitest';
import { FPS, LANGUAGES, menuShort } from '../storyboard';
import { getChatTiming } from './chat-timing';
import { getMenuSentenceTiming } from './timing';

/** How long a line of the chat takes to come in: the default duration of `go` in motion.ts. */
const LINE_FRAMES = 14;

describe.each(LANGUAGES)('part 2 (chat) of the %s menu case Short', (language) => {
  const { picture, request, connected, reading } = getChatTiming(language);
  const steps = [picture, request, connected, reading];
  const length = menuShort.frames[language].chat;

  it('starts to drop the menu picture within 0.5 seconds after its sentence starts, not before it', () => {
    const { start } = getMenuSentenceTiming('chat', language);
    const message = `In part 2 (chat) of the ${language} film the menu picture drops at frame ${picture}. It must `
      + `start between frame ${start}, where the sentence starts, and frame ${start + FPS / 2}.`;
    expect(picture, message).toBeGreaterThanOrEqual(start);
    expect(picture, message).toBeLessThanOrEqual(start + FPS / 2);
  });

  it('shows the picture, the request, "connected" and "reading" in this order', () => {
    steps.slice(1).forEach((step, index) => {
      expect(step).toBeGreaterThan(steps[index]);
    });
  });

  it('never goes more than 3 seconds without a visible change', () => {
    const changes = [0, ...steps, length];
    changes.slice(1).forEach((change, index) => {
      expect(change - changes[index]).toBeLessThanOrEqual(3 * FPS);
    });
  });

  it('finishes its last step before the part ends', () => {
    expect(reading + LINE_FRAMES).toBeLessThan(length);
  });
});
