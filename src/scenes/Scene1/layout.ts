/**
 * The scene's drawing, in frame pixels. The token's place in the chat is also
 * where it sets off on the track, so it stays put while the chat closes around it.
 */
export const track = {
  y: 690,
  startX: 196,
  /** Where the logo takes over from the token. */
  handoverX: 680,
  middleX: 1165,
  /** The centre of the final stop. */
  endX: 1650,
} as const;

export const TOKEN_SIZE = 48;
export const LOGO_SIZE = 300;
/** Wider than the logo, so the completed stop shows as a ring around it. */
export const FINAL_STOP_SIZE = 348;

/** Absolute placement of a box by its centre. */
export const centredAt = (x: number, y: number, size: number) => ({
  position: 'absolute',
  left: x - size / 2,
  top: y - size / 2,
  width: size,
  height: size,
} as const);
