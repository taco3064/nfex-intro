import { safeArea } from '../../theme';

/** Shared options: every movement holds its first value before it and its last value after it. */
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Every x and y in this scene is a canvas position in px. Text must stay above the caption band at 890. */
export const bubble = { left: safeArea.horizontal, top: safeArea.vertical } as const;

export const statement = { left: safeArea.horizontal, top: 210 } as const;

/** The laptop's screen; its deck runs the full width of the safe area below it. */
export const screen = { left: 156, top: 470, width: 1608, height: 384 } as const;

export const rail = { startX: 400, stopXs: [680, 960, 1240, 1520], y: 746 } as const;

export const card = {
  width: 440,
  height: 188,
  /** Centre of the card while it waits beside the bubble. */
  waiting: { x: 1520, y: 246 },
  /** Vertical centre of the card while it travels above the rail. */
  railY: 598,
} as const;
