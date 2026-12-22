import { fontSizes, frames, safeArea } from '../../theme';
import type { Orientation } from '../../theme';

/**
 * Where everything in the scene sits and how big it is, in frame pixels. The token's place in
 * the chat is also where it sets off on the track, so it stays put while the chat closes around it.
 */
export type Scene1Layout = {
  readonly track: {
    readonly y: number;
    readonly startX: number;
    /** Where the logo takes over from the token. */
    readonly handoverX: number;
    readonly middleX: number;
    /** The centre of the final stop. */
    readonly endX: number;
  };
  readonly tokenSize: number;
  readonly logoSize: number;
  /** Wider than the logo, so the completed stop shows as a ring around it. */
  readonly finalStopSize: number;
  readonly chatBox: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  /** The left end of the track's line. */
  readonly lineStartX: number;
  readonly headline: {
    readonly left: number;
    /** The tops of the first and the second headline line. */
    readonly tops: readonly [number, number];
    readonly fontSize: number;
    /** Undefined keeps each line on one line; a width lets a long line wrap within it. */
    readonly maxWidth?: number;
    readonly whiteSpace: 'nowrap' | 'normal';
    readonly lineHeight: number;
  };
};

const vertical = frames.vertical.safeArea;
const verticalLeft = vertical.left;
const verticalRight = frames.vertical.width - vertical.right;
const VERTICAL_FINAL_STOP_SIZE = 300;
const VERTICAL_CHAT_TOP = 660;

export const layouts: Readonly<Record<Orientation, Scene1Layout>> = {
  landscape: {
    track: { y: 690, startX: 196, handoverX: 680, middleX: 1165, endX: 1650 },
    tokenSize: 48,
    logoSize: 300,
    finalStopSize: 348,
    chatBox: { left: safeArea.horizontal, top: 420, width: 1040, height: 380 },
    lineStartX: safeArea.horizontal,
    headline: {
      left: safeArea.horizontal,
      tops: [112, 240],
      fontSize: fontSizes.headline,
      whiteSpace: 'nowrap',
      lineHeight: 1,
    },
  },
  // The same drawing stacked for the tall frame: headlines on top, the chat and then the track
  // below them, all across the safe width. The token and the track keep the landscape offsets
  // inside the chat window, so the token still sits in the new message.
  vertical: {
    track: {
      y: VERTICAL_CHAT_TOP + 270,
      startX: verticalLeft + 100,
      handoverX: 360,
      middleX: 530,
      endX: verticalRight - VERTICAL_FINAL_STOP_SIZE / 2,
    },
    tokenSize: 48,
    logoSize: 260,
    finalStopSize: VERTICAL_FINAL_STOP_SIZE,
    chatBox: { left: verticalLeft, top: VERTICAL_CHAT_TOP, width: verticalRight - verticalLeft, height: 380 },
    lineStartX: verticalLeft,
    headline: {
      left: verticalLeft,
      tops: [310, 410],
      fontSize: fontSizes.title,
      maxWidth: verticalRight - verticalLeft,
      whiteSpace: 'normal',
      lineHeight: 1.1,
    },
  },
};

/** Absolute placement of a box by its centre. */
export const centredAt = (x: number, y: number, size: number) => ({
  position: 'absolute',
  left: x - size / 2,
  top: y - size / 2,
  width: size,
  height: size,
} as const);
