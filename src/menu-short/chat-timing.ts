import type { Language } from '../storyboard';
import { getMenuSentenceTiming } from './timing';

/** The frames of part 2 where each step of the chat starts. */
export type ChatTiming = {
  /** The menu picture starts to drop into the chat, which is the part's main action. */
  readonly picture: number;
  /** The manager's request comes in. */
  readonly request: number;
  /** The line that says Claude is connected comes in. */
  readonly connected: number;
  /** The line that says Claude is reading the menu comes in. */
  readonly reading: number;
};

/**
 * Every step of part 2, counted from the first frame of its sentence. The picture drops with the
 * voice, and the request arrives as the picture settles.
 */
export const getChatTiming = (language: Language): ChatTiming => {
  const { start } = getMenuSentenceTiming('chat', language);
  return { picture: start, request: start + 18, connected: start + 31, reading: start + 49 };
};
