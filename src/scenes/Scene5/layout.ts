import type { Orientation } from '../../theme';

/** Where the scene's parts sit, in px on the orientation's frame. */
export type Layout = {
  readonly frame: { readonly width: number; readonly height: number };
  /** The height of the track and its stops. */
  readonly lineY: number;
  readonly stopRadius: number;
  /** The top of the labels above the stops. */
  readonly labelTop: number;
  /** Each label's box, centred on its stop. */
  readonly labelWidth: number;
  /** The line's start point and its three stops, evenly spaced. */
  readonly startX: number;
  readonly testX: number;
  readonly deployX: number;
  readonly e2eX: number;
  /** The owner sits under the start point, so the fix goes straight up to it. */
  readonly owner: { readonly x: number; readonly y: number; readonly radius: number };
  readonly card: { readonly left: number; readonly top: number; readonly width: number; readonly height: number };
  /** Which way the return arrow travels into the owner: leftward from a card beside it, or up from a card below it. */
  readonly arrow: 'left' | 'up';
};

export const layouts: Readonly<Record<Orientation, Layout>> = {
  // Everything ends above y = 820, which stays free for captions. The owner and the card share
  // the owner's height, so the arrow between them runs level.
  landscape: {
    frame: { width: 1920, height: 1080 },
    lineY: 350,
    stopRadius: 60,
    labelTop: 206,
    labelWidth: 268,
    startX: 230,
    testX: 690,
    deployX: 1150,
    e2eX: 1610,
    owner: { x: 230, y: 640, radius: 60 },
    card: { left: 990, top: 530, width: 780, height: 220 },
    arrow: 'left',
  },
  // A tall loop inside the vertical safe area (x 65 to 950, y 288 to 1184 above the caption band):
  // the line across the top, the owner under the start, and the card on its own full-width row at
  // the bottom, where the drop from e2e and the arrow up to the owner both meet it. The label boxes
  // fill the width between the safe edges. "#41 octo-dev" renders about 236 px wide, so it runs
  // about 16 px past its box to the right, which stays well clear of the short "test" label.
  vertical: {
    frame: { width: 1080, height: 1920 },
    lineY: 440,
    stopRadius: 60,
    labelTop: 296,
    labelWidth: 220,
    startX: 175,
    testX: 395,
    deployX: 615,
    e2eX: 835,
    owner: { x: 175, y: 700, radius: 60 },
    card: { left: 85, top: 920, width: 845, height: 220 },
    arrow: 'up',
  },
};
