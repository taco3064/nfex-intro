import type { Language } from '../../storyboard';

/** A rectangle in frame coordinates (1920×1080). */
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
