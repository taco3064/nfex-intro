// The imports name the .ts extension because Node loads this file directly for scripts/music.mjs
// and scripts/stills.mjs. For the same reason it must not import the theme, an image or JSON.
import { MENU_PARTS, menuShort } from '../storyboard.ts';
import type { MenuPart } from '../storyboard.ts';

/** One part's place in the film, in frames. `to` is the first frame after the part. */
export type MenuPartTiming = { readonly id: MenuPart; readonly from: number; readonly to: number };

const getPartStart = (index: number): number =>
  MENU_PARTS.slice(0, index).reduce((sum, id) => sum + menuShort.frames[id], 0);

/** Every part in the order the film shows them, each starting where the one before it ends. */
export const menuPartTimings: readonly MenuPartTiming[] = MENU_PARTS.map((id, index) => ({
  id,
  from: getPartStart(index),
  to: getPartStart(index + 1),
}));

/** The film's length, the same in both languages. */
export const MENU_SHORT_FRAMES = getPartStart(MENU_PARTS.length);

/** The frame of the last part where the logo comes in. */
export const LOGO_START_FRAME = 2;

/** The frame of the film where the logo comes in and its sound plays. */
export const MENU_LOGO_CUE_FRAME = getPartStart(MENU_PARTS.indexOf('end')) + LOGO_START_FRAME;
