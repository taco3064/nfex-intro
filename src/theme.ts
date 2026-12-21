import { Easing } from 'remotion';

/** The Nibfin website's dark tokens (taco3064/gh-nibfin, dashboard/src/styles/tokens.css), by role. */
export const colors = {
  background: '#090b18',
  surface: '#14182d',
  raised: '#242a43',
  text: '#eeeefa',
  secondary: '#c0c4dc',
  border: '#7d849f',
  borderSubtle: '#343950',
  accent: '#b49aff',
  onAccent: '#17102c',
  info: '#c4caff',
  infoBackground: '#202744',
  success: '#b9e2dd',
  successBackground: '#153332',
  warning: '#f3d5a0',
  warningBackground: '#392c1a',
  danger: '#ffc0ce',
  dangerBackground: '#3d2030',
} as const;

/**
 * The font files are npm packages, loaded by the CSS imports in Root.tsx. Noto Sans TC draws
 * the Chinese characters, which the first font of each stack does not have.
 */
export const fonts = {
  heading: '\'Space Grotesk Variable\', \'Noto Sans TC Variable\', sans-serif',
  body: '\'DM Sans Variable\', \'Noto Sans TC Variable\', sans-serif',
} as const;

/** The only text sizes in the film, in px at 1080p. */
export const fontSizes = {
  display: 200,
  headline: 120,
  title: 72,
  label: 36,
  note: 28,
} as const;

/** Every movement uses one of these curves; none is linear. */
export const easings = {
  /** Arrives fast and settles: elements coming on screen. */
  enter: Easing.bezier(0.16, 1, 0.3, 1),
  /** Starts gently and accelerates away: elements leaving. */
  exit: Easing.bezier(0.7, 0, 0.84, 0),
  /** Eases at both ends: elements and transitions moving across the screen. */
  move: Easing.bezier(0.65, 0, 0.35, 1),
} as const;

/** All text stays inside these insets: 5% of 1920 and of 1080 px. */
export const safeArea = {
  horizontal: 96,
  vertical: 54,
} as const;

/** Height in px, up from the bottom of the safe area, that belongs to the film's captions. */
export const captionBandHeight = 80;
