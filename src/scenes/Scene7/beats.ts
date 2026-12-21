import { FPS } from '../../storyboard';
import type { LocalizedScene } from '../../storyboard';
import { getLogoCueFrame, getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';

/** How long the logo and each text take to come on screen, in frames. */
export const ENTER_FRAMES = Math.round(0.6 * FPS);

/** The Issue cards of the project, which complete one after another. */
const CARD_COUNT = 5;

/** When one Issue card starts to complete, and how long that takes, in frames. */
export type Completion = {
  readonly start: number;
  readonly duration: number;
};

/** Ties every change in the scene to its three sentences, in frames relative to the scene. */
export const getBeats = (scene: LocalizedScene, manifest?: VoiceManifest | null) => {
  const [, statement, invitation] = getSentenceTimings(scene, manifest);
  const outlineEnd = statement.start + 0.6 * (statement.end - statement.start);
  const step = (getSceneFrames(scene) - invitation.start) / CARD_COUNT;
  return {
    logo: getLogoCueFrame(scene, manifest),
    statement: statement.start,
    /**
     * The outline draws around a single card and rests there for a moment, so that "a task" is
     * seen before "the whole project". Then it grows, and from its end on it holds every card.
     */
    outline: {
      start: statement.start,
      grow: statement.start + 0.3 * (outlineEnd - statement.start),
      end: outlineEnd,
    },
    website: invitation.start,
    completions: Array.from({ length: CARD_COUNT }, (_, index): Completion => ({
      start: invitation.start + index * step,
      // Shorter than a step, so the last card has settled before the scene ends.
      duration: Math.min(0.6 * step, 0.6 * FPS),
    })),
  } as const;
};

export type Beats = ReturnType<typeof getBeats>;
