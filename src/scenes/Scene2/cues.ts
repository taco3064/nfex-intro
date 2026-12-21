import type { LocalizedScene } from '../../storyboard';
import { FPS } from '../../storyboard';
import { getSceneFrames, getSentenceTimings } from '../../timing';
import type { VoiceManifest } from '../../timing';

/** When one text of the scene is on screen, in frames relative to the scene. */
export type TextSpan = {
  /** First frame of its entrance. */
  readonly enter: number;
  /** First frame where all of it can be read. */
  readonly readable: number;
  /** First frame of its exit, or null when it stays to the end. */
  readonly leave: number | null;
};

export type Scene2Cues = {
  readonly title: TextSpan;
  readonly rule1: TextSpan;
  readonly rule2: TextSpan;
  readonly rule3: TextSpan;
  readonly label: TextSpan;
  /** The accent line between the label and the document. */
  readonly line: { readonly start: number; readonly end: number };
};

export const EXIT_FRAMES = 8;
const ENTER_FRAMES = 12;
const LINE_FRAMES = 18;

/** The picture must not stand still for longer than 3 seconds. */
const MAX_STILL_FRAMES = 3 * FPS;

/** Every text except captions has to stay readable for 2 seconds. */
export const MIN_READABLE_FRAMES = 2 * FPS;

const midpoint = ({ start, end }: { start: number; end: number }): number =>
  Math.round((start + end) / 2);

/** A text that starts at a cue, after the text it replaces has left. */
const replaceAt = (cue: number, leave: number | null): TextSpan => {
  const enter = cue + EXIT_FRAMES;
  return { enter, readable: enter + ENTER_FRAMES, leave };
};

/**
 * Ties every change in the scene to its narration. The first rule comes with
 * the first sentence, the second and third share the second sentence, and the
 * label comes with the third. Each cue after the first removes one text before
 * it adds one, so the scene never shows more than two texts and leaves room
 * for a caption. The title makes room with the second sentence, or earlier when a
 * long first sentence would leave the picture still for too long.
 */
export const getScene2Cues = (
  scene: LocalizedScene,
  manifest?: VoiceManifest | null,
): Scene2Cues => {
  const [first, second, third] = getSentenceTimings(scene, manifest);
  const thirdRule = midpoint(second);
  // A slow reading can leave too little of the scene to read the label, which
  // then comes slightly before its sentence.
  const label = Math.min(
    third.start,
    getSceneFrames(scene) - MIN_READABLE_FRAMES - ENTER_FRAMES - EXIT_FRAMES,
  );
  const line = midpoint(third);

  return {
    title: { enter: 0, readable: 0, leave: Math.min(second.start, first.start + MAX_STILL_FRAMES) },
    rule1: { enter: first.start, readable: first.start + ENTER_FRAMES, leave: thirdRule },
    rule2: replaceAt(second.start, label),
    rule3: replaceAt(thirdRule, null),
    label: replaceAt(label, null),
    line: { start: line, end: line + LINE_FRAMES },
  };
};
