/**
 * Every color of the film's first six parts, which use the light colors of the demo menu. The last
 * two parts use src/theme.ts.
 */

/** The demo menu's own colors, as its ordering page uses them. The film also shows the first four as swatches. */
export const menuColors = {
  main: '#AC4428',
  text: '#37281E',
  page: '#FFF7EA',
  accent: '#F6E1C8',
  line: '#DCCDB4',
  soft: '#7A6758',
} as const;

/** The colors around the menu and the ordering page. All text colors have a contrast of at least 4.5:1. */
export const stageColors = {
  background: '#F3D9BB',
  note: '#5E4A3C',
  /** The menu's main color, darkened because that one is too light for text on the background. */
  counter: '#9E3D23',
  card: '#FFFDF9',
  bubble: '#EFE6DB',
  success: '#216B3A',
  onStrong: '#FFFFFF',
  phone: '#2A1D16',
  tapFill: 'rgba(55, 40, 30, 0.32)',
  tapBorder: 'rgba(255, 255, 255, 0.9)',
} as const;

export const shadows = {
  large: '0 30px 70px rgba(90, 45, 20, 0.28)',
  swatch: '0 12px 30px rgba(90, 45, 20, 0.3)',
} as const;

/**
 * One color per dish category, in the menu's order: the frames on the menu, and the badge that
 * counts them in white with a contrast of at least 4.5:1.
 */
export const categoryColors = ['#C2502F', '#9A6418', '#4F7A3A', '#2F7F86', '#4B62B0', '#8A4FA3', '#B23F6B'] as const;

/** A category's color, thin enough to read the dish through it. */
export const getCategoryTint = (color: typeof categoryColors[number]): string => `${color}26`;
