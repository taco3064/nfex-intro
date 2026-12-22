import { safeArea } from '../../theme';

/** Shared options: every movement holds its first value before it and its last value after it. */
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** Width of the chat bubble's border, which sits outside the screenshot. */
export const BUBBLE_BORDER = 3;

/** The tail's height below the bubble's bottom edge, which it overlaps by the border. */
export const BUBBLE_TAIL = 30 - BUBBLE_BORDER;

/** The bubble's vertical padding around the screenshot. */
const BUBBLE_PADDING = 12;

/**
 * Sizes of the chat bubble for an enlargement of the status card screenshot. It shows the part of
 * the image from "Your Issues" to the bar's legend; what follows belongs to a later scene.
 */
export const getBubbleSize = (scale: number) => {
  const imageWidth = 840 * scale;
  const cropHeight = 290 * scale;
  return {
    imageWidth,
    cropTop: 195 * scale,
    cropHeight,
    padding: BUBBLE_PADDING,
    /** Outer size, border included and tail excluded. */
    width: imageWidth + 2 * BUBBLE_BORDER,
    height: cropHeight + 2 * BUBBLE_PADDING + 2 * BUBBLE_BORDER,
  };
};

/** Radius of each stop on the rail. */
export const STOP_RADIUS = 20;

type Box = { readonly left: number; readonly top: number; readonly width: number; readonly height: number };

/**
 * Where everything in the scene sits for one frame shape. Every x and y is a canvas position in px.
 * Only positions, sizes and arrangement live here; the beats are the same in every frame shape.
 */
export type Scene4Layout = {
  readonly bubble: {
    readonly left: number;
    readonly top: number;
    /** How much the status card screenshot is enlarged from its 840 px width. */
    readonly scale: number;
  };
  readonly statement: {
    readonly left: number;
    readonly top: number;
    /** When set, the statement wraps inside this width instead of keeping each part on one line. */
    readonly width?: number;
  };
  /** The laptop's screen. */
  readonly screen: Box;
  /** The laptop's deck, below the screen. */
  readonly deck: { readonly left: number; readonly width: number };
  readonly rail: {
    /** The direction the rail runs and the card travels along it. */
    readonly axis: 'x' | 'y';
    /** Where the rail begins, along its axis. */
    readonly start: number;
    /** The stops for Shape, Deliver, Review and Merge, along the axis. */
    readonly stops: readonly [number, number, number, number];
    /** The rail's position across its axis. */
    readonly cross: number;
  };
  /** Whether the stage names sit below a horizontal rail's stops or left of a vertical rail's. */
  readonly labels: 'below' | 'left';
  readonly card: {
    readonly width: number;
    readonly height: number;
    /** Centre of the card before it moves to the rail. */
    readonly waiting: { readonly x: number; readonly y: number };
    /** The card's centre across the rail's axis while it travels beside the rail. */
    readonly track: number;
  };
  /** Whether the card starts hidden behind the chat bubble, so the bubble is drawn over it. */
  readonly cardUnderBubble: boolean;
};

const screen = { left: 156, top: 470, width: 1608, height: 384 };

/** The wide frame. Text must stay above the caption band at 890. */
export const landscapeLayout: Scene4Layout = {
  bubble: { left: safeArea.horizontal, top: safeArea.vertical, scale: 1.2 },
  statement: { left: safeArea.horizontal, top: 210 },
  screen,
  // The deck runs the full width of the safe area.
  deck: { left: safeArea.horizontal, width: 1920 - 2 * safeArea.horizontal },
  rail: { axis: 'x', start: 400, stops: [680, 960, 1240, 1520], cross: 746 },
  labels: 'below',
  card: {
    width: 440,
    height: 188,
    // Beside the bubble.
    waiting: { x: 1520, y: 246 },
    // Above the rail.
    track: 598,
  },
  cardUnderBubble: false,
};
