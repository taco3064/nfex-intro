import { frames } from '../../theme';
import { BUBBLE_BORDER } from './layout';
import type { Scene4Layout } from './layout';

const { safeArea, width } = frames.vertical;

/** The widest the content may be: the vertical safe area's width. */
const contentWidth = width - safeArea.left - safeArea.right;

/**
 * The tall frame. The bubble fills the safe area's width at the top; the laptop sits below it,
 * above the caption band, with a rail running down its screen. The stage names stand left of
 * the rail, and the card travels down beside it. There is no room beside the bubble, so the
 * card waits hidden behind it and comes down out of it into the screen.
 */
export const verticalLayout: Scene4Layout = {
  bubble: { left: safeArea.left, top: safeArea.top, scale: (contentWidth - 2 * BUBBLE_BORDER) / 840 },
  statement: { left: safeArea.left, top: safeArea.top, width: contentWidth },
  screen: { left: 125, top: 690, width: 765, height: 460 },
  deck: { left: safeArea.left, width: contentWidth },
  rail: { axis: 'y', start: 800, stops: [860, 920, 980, 1040], cross: 350 },
  labels: 'left',
  card: {
    width: 440,
    height: 188,
    waiting: { x: 507, y: 454 },
    track: 614,
  },
  cardUnderBubble: true,
};
