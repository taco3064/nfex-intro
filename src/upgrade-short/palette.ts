import { colors } from '../theme';

/**
 * Every color of the upgrade horror Short, by where it is used. Where a drawing varies only how
 * transparent a color is, the color is here once and the drawing applies the alpha.
 */

const white = '#ffffff';
const ink = colors.onAccent;
const violet = colors.accent;
const red = '#ff3b52';
const lilac = '#a48cff';
const fishBack = '#141026';

export const sharedColors = {
  white,
  /** Dark text on a light surface, and the dark cards. */
  ink,
  violet,
  black: '#000000',
  /** The dark that the film starts from and ends on, so that it can loop. */
  dark: '#05040d',
  /** Behind the button and the logo. */
  glow: '#7b5cff',
  /** The tile with the exclamation mark on both notifications. */
  alert: '#d3223c',
  /** Where a glow ends. */
  transparent: 'transparent',
} as const;

export const pressColors = {
  button: violet,
  buttonSide: '#5b3fd0',
  buttonText: ink,
  warning: white,
  cursor: white,
  cursorOutline: '#0b0918',
  flash: white,
  eye: white,
  pupil: sharedColors.dark,
} as const;

/** The rewind and the office by day. */
export const dayColors = {
  rewindBackground: '#cfc4ff',
  rewindDarkStripe: '#140e32',
  rewindLightStripe: white,
  rewindArrow: ink,
  rewindLabel: '#efeaff',
  rewindText: ink,
  wall: '#d9d0ff',
  windowFrame: white,
  sky: '#9fdcff',
  sun: '#ffd766',
  hill: '#7ccf9f',
  shelf: lilac,
  books: ['#7c63d9', '#ff8fa3', '#ffd766', '#6cc5b3', white],
  desk: '#8d6bd8',
  deskEdge: '#a98bee',
  laptop: '#4a3f7d',
  laptopLogo: '#cbbcff',
  news: ink,
  newsSign: white,
  newsHeading: colors.secondary,
  newsTime: '#8a8fae',
  newsHoles: white,
  newsSeverity: '#ff6b7e',
  bubble: white,
  bubbleText: ink,
} as const;

export const bossColors = {
  suit: '#27324f',
  shirt: white,
  tie: red,
  skin: '#f3bd98',
  /** Hair, eyebrows and mustache. */
  hair: '#5a5f75',
  eye: '#1c1830',
  mouth: '#5a1c30',
  teeth: white,
} as const;

/** The dark room of the first error and the conversation. */
export const nightColors = {
  /** What fills the frame of both night parts. */
  background: '#080614',
  ceiling: '#0c0a1c',
  leftWall: '#100d24',
  rightWall: '#0d0b1f',
  backWall: '#171332',
  floor: '#080614',
  /** The red light that fills the room as the errors grow. */
  alarm: '#ff1e3c',
  /** The light of the laptop on the engineer. */
  screenGlow: '#6d5bff',
  desk: '#140f2b',
  deskEdge: '#2b2352',
  laptop: '#2a2350',
  laptopLogo: '#8d78ff',
  doorway: '#05030c',
  doorwayGlow: red,
  doorwayEye: white,
  door: '#2c2550',
  doorKnob: violet,
  clock: '#8d78ff',
  /** The errors in the air and on the walls, and their count. */
  error: red,
  repaired: '#35d6a4',
  /** The dark panel behind the small errors and the count. */
  panel: '#05030e',
  caption: white,
  aiBubble: violet,
  aiBubbleText: ink,
  engineerBubble: white,
  engineerBubbleText: ink,
  scream: white,
  blackout: sharedColors.black,
} as const;

/** The bright room of the morning, where the fish comes in. */
export const dawnColors = {
  /** What fills the frame of both morning parts, from the top to the bottom. */
  backgroundTop: '#ffe3c9',
  backgroundBottom: '#e9ddff',
  windowFrame: white,
  sky: '#ffc9a8',
  sun: '#ff8b5e',
  hill: violet,
  bird: '#6a4a78',
  desk: '#a98bee',
  deskEdge: '#c3abfa',
  laptop: '#5b4f94',
  laptopLogo: '#cbbcff',
  /** The last error, and the crumbs the fish leaves of it. */
  error: '#c4122e',
  snore: '#6a51c4',
  /** The black that the night ends on, fading away. */
  fade: sharedColors.black,
} as const;

/** The engineer's colors. The night ones are the same person in the light of the screen. */
export const engineerColors = {
  day: {
    skin: '#ffd2ae',
    neck: '#eeb891',
    /** Hair, glasses, eyebrows and mouth. */
    dark: '#3a2a3c',
    hood: '#7c63d9',
    hoodShade: '#6a51c4',
    eye: white,
  },
  night: {
    skin: '#a58a9c',
    neck: '#8a7084',
    dark: '#1b1730',
    hood: '#3a2f68',
    hoodShade: '#2c2452',
    eye: '#e9e2ff',
  },
  pupil: '#120e1e',
  redEye: red,
  /** The marks the keyboard leaves on the face. */
  print: '#e58f86',
  screamMouth: '#2a0d1c',
  tongue: red,
  sweat: '#7cc8ff',
} as const;

export const fishColors = {
  outline: white,
  /** The black back, with the tail and the dorsal fin. */
  back: fishBack,
  belly: '#dccfff',
  /** The cheek and the lower fin. */
  cheek: lilac,
  blush: '#ff9db8',
  fin: '#2b2350',
  finEdge: '#4a3f86',
  mouth: '#3a1a5e',
  tongue: '#ff7f9c',
  tooth: white,
  eye: white,
  pupil: fishBack,
  waterBubble: white,
  checkMark: white,
  checkDisc: '#12a97c',
  bubble: white,
  bubbleText: ink,
  engineerBubble: ink,
  engineerBubbleText: white,
} as const;

export const endColors = {
  background: colors.background,
  firstLine: white,
  secondLine: violet,
  proof: colors.text,
  address: colors.secondary,
  notification: white,
  notificationSign: white,
  notificationText: ink,
  flash: white,
} as const;
