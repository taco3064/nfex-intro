import type { Language } from '../../storyboard';
import { safeArea } from '../../theme';
import type { Orientation } from '../../theme';

/** A rectangle in frame pixels of either orientation (1920×1080 or 1080×1920). */
export type Box = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

/** The request bubble fits each language's longer line with the same margin on both sides. */
export const REQUEST = {
  width: { 'en': 774, 'zh-TW': 576 } satisfies Record<Language, number>,
  height: 144,
} as const;

/** Every Issue card has the same size, so a card can hide exactly behind the one it splits from. */
export const CARD = { width: 824, height: 170 } as const;

/** From one step of the staircase to the next. */
export const STEP = { x: 368, y: 230 } as const;

/** Where card #41 waits after it has slid out of the screenshot, and where it finally sits. */
export const FIRST_CARD = {
  hidden: { x: 116, y: 394 },
  beside: { x: 1000, y: 394 },
  top: { x: 180, y: 130 },
} as const;

/** The visible part of the screenshot: header, Issue title and repository, nothing about its jobs. */
export const SCREENSHOT = { width: 840, height: 375 } as const;

export const BUBBLE_PADDING = 12;

/** The one reply bubble, which grows from typing dots to the screenshot to the whole plan. */
export const REPLY = {
  typing: { x: 96, y: 280, width: 190, height: 110 },
  screenshot: {
    x: 96,
    y: 280,
    width: SCREENSHOT.width + 2 * BUBBLE_PADDING,
    height: SCREENSHOT.height + 2 * BUBBLE_PADDING,
  },
  plan: { x: 96, y: 80, width: 1728, height: 730 },
} as const satisfies Record<string, Box>;

type Point = { readonly x: number; readonly y: number };

/** Where every part of the scene sits in one orientation; the beats and their timing are shared. */
export type Scene3Layout = {
  /** The request bubble's distance from the frame's right edge and top; its tail sticks out to the right. */
  readonly request: { readonly right: number; readonly top: number };
  /** The size the screenshot is drawn at; the crop keeps the same share of the picture. */
  readonly screenshot: { readonly width: number; readonly height: number };
  readonly reply: { readonly typing: Box; readonly screenshot: Box; readonly plan: Box };
  readonly firstCard: { readonly hidden: Point; readonly beside: Point; readonly top: Point };
  /** From one card of the plan to the next. */
  readonly step: Point;
  /** A corner arrow turns into the side of the next card on the staircase; a straight one runs down to its top. */
  readonly arrow: 'corner' | 'straight';
};

/** The screenshot as the vertical film shows it: narrower, so its bubble fits the tall frame. */
const VERTICAL_SCREENSHOT = { width: 816, height: 364 } as const;

export const layouts: Readonly<Record<Orientation, Scene3Layout>> = {
  landscape: {
    request: { right: safeArea.horizontal, top: 90 },
    screenshot: SCREENSHOT,
    reply: REPLY,
    firstCard: FIRST_CARD,
    step: STEP,
    arrow: 'corner',
  },
  // One column: the request at the top right, the reply below it on the left, and the cards
  // stacked straight down, all inside the vertical safe area and above the caption band.
  vertical: {
    request: { right: 156, top: 288 },
    screenshot: VERTICAL_SCREENSHOT,
    reply: {
      typing: { x: 92, y: 480, width: 190, height: 110 },
      screenshot: {
        x: 92,
        y: 480,
        width: VERTICAL_SCREENSHOT.width + 2 * BUBBLE_PADDING,
        height: VERTICAL_SCREENSHOT.height + 2 * BUBBLE_PADDING,
      },
      plan: { x: 92, y: 288, width: 858, height: 790 },
    },
    firstCard: {
      hidden: { x: 108, y: 589 },
      beside: { x: 108, y: 908 },
      top: { x: 108, y: 328 },
    },
    step: { x: 0, y: 270 },
    arrow: 'straight',
  },
};
