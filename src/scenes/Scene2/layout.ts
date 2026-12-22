import { fontSizes, frames } from '../../theme';

const vertical = frames.vertical;

/**
 * The part of the vertical frame the scene may use: inside the vertical safe area and above the
 * caption band, in frame coordinates (1080×1920).
 */
export const VERTICAL_AREA = {
  x: vertical.safeArea.left,
  y: vertical.safeArea.top,
  width: vertical.width - vertical.safeArea.left - vertical.safeArea.right,
  height: vertical.height - vertical.safeArea.top - vertical.safeArea.bottom - vertical.captionBandHeight,
} as const;

const LABEL_HEIGHT = 2 * fontSizes.title;
const GAP = 64;

/**
 * The vertical layout, in px relative to the top left of VERTICAL_AREA: the label on top,
 * centred across, and the document below it, filling the rest of the area.
 */
export const VERTICAL = {
  /** Two lines at the title size, with a line height of 1. */
  label: { y: 0, height: LABEL_HEIGHT, fontSize: fontSizes.title },
  /** How far below its place the label starts, before it rises into place. */
  enterOffset: 48,
  gap: GAP,
  /** The connecting line keeps this far from the label's bottom edge. */
  lineMargin: 16,
  sheet: {
    x: 0,
    y: LABEL_HEIGHT + GAP,
    width: VERTICAL_AREA.width,
    height: VERTICAL_AREA.height - LABEL_HEIGHT - GAP,
    paddingX: 48,
    paddingY: 40,
  },
  lineWidth: 8,
} as const;
