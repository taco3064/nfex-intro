import { safeArea } from '../../theme';

/** Where the scene's parts sit on the 1920×1080 canvas, in px. Below y 820 is left to the captions. */
export const layout = {
  statementTop: 80,
  bubble: { x: safeArea.horizontal, y: 222, width: 928 },
  /** The line between the question and the person: level with the middle of the question. */
  connector: { from: 1024, to: 1340, y: 538 },
  person: { x: 1424, y: 538 },
  workLine: { from: safeArea.horizontal, stop: 960, to: 1824, y: 800 },
} as const;
