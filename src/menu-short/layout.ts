import { frames } from '../theme';

const { width, safeArea } = frames.vertical;

/** The column that holds the film's text and cards: the full width of the vertical safe area. */
export const column = {
  left: safeArea.left,
  top: safeArea.top,
  width: width - safeArea.left - safeArea.right,
} as const;

/** The middle of that column, rounded down to a whole pixel, where the phone and the logo stand. */
export const COLUMN_CENTER = 507;
