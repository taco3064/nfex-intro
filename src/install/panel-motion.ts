import { go } from '../menu-short/motion';
import { easings } from '../theme';
import { installPanel, installShotTimings } from './timing';
import type { InstallPanelTiming } from './timing';

/** How far a panel is to the right of its place, and how visible it is. */
export type PanelMotion = {
  readonly x: number;
  readonly opacity: number;
};

/**
 * A panel's motion on a frame of the film, or null while it is not on screen. It comes in from the
 * right and fades in on the way. A panel that ends before its shot leaves the same way; the others
 * stay until the cut.
 */
export const getPanelMotion = (frame: number, { shot, from, to }: InstallPanelTiming): PanelMotion | null => {
  if (frame < from || frame >= to) {
    return null;
  }
  const { slide, slideFrames } = installPanel;
  const leaves = to < installShotTimings.find(({ id }) => id === shot)!.to;
  const shown = go(frame, from, slideFrames) - (leaves ? go(frame, to - slideFrames, slideFrames, easings.exit) : 0);
  return { x: (1 - shown) * slide, opacity: shown };
};
