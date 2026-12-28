import { FPS, upgradeShort } from '../storyboard';
import { drawText, WIDTH } from './draw';
import type { Context, Point } from './draw';
import { clamp, mix, pop, progress, rnd } from './motion';
import { BACK_WALL, FLOOR_EDGE } from './night';
import { nightColors } from './palette';
import { upgradePartTimings } from './timing';

const { wallErrors } = upgradeShort.sharedTexts;

/** The second at which the conversation starts, and with it the growth of the errors. */
export const CHAT_START = upgradePartTimings.filter(({ id }) => id === 'chat')[0].from / FPS;

/** The second at which the last line has its place. */
const WALLS_FULL = 16.6;

/** How many lines there are from the start. */
const FIRST_LINES = 3;

/** Above 1, the lines come slowly at first and then faster and faster. */
const GROWTH = 1.5;

/** Every surface with its number of rows. The seed keeps the random order of the lines the same. */
const surfaces = [
  { surface: 'back', seed: 0, rows: 12 },
  { surface: 'ceiling', seed: 3, rows: 7 },
  { surface: 'left', seed: 1, rows: 13 },
  { surface: 'right', seed: 2, rows: 13 },
] as const;

/** The place of every line, in the order they appear: mixed over all surfaces, and roughly from the top down. */
const slots = surfaces
  .flatMap(({ surface, seed, rows }) => Array.from({ length: rows }, (_, row) => ({
    surface,
    row,
    order: rnd(seed * 31 + row * 7) + row * 0.09,
  })))
  .sort((a, b) => a.order - b.order);

/** How many lines there are when the walls are full. */
export const WALL_ERROR_SLOTS = slots.length;

/** How many lines the walls and the ceiling have at a moment of the conversation. */
export const getWallErrorCount = (seconds: number): number =>
  Math.min(slots.length, Math.floor(FIRST_LINES + progress(seconds, CHAT_START, WALLS_FULL) ** GROWTH * slots.length));

/** The second at which `getWallErrorCount` reaches the line. */
const getLineStart = (index: number): number =>
  mix(CHAT_START, WALLS_FULL, clamp((index + 1 - FIRST_LINES) / slots.length) ** (1 / GROWTH));

const clipTo = (context: Context, corners: readonly Point[]): void => {
  context.beginPath();
  for (const [x, y] of corners) {
    context.lineTo(x, y);
  }
  context.closePath();
  context.clip();
};

const getMessage = (index: number): string => `✕ ${wallErrors[index % wallErrors.length]}`;

/** Draws one line on its surface, `amount` of the way in. `shake` makes it tremble and flicker. */
const drawWallError = (context: Context, index: number, amount: number, shake: number): void => {
  if (amount <= 0) {
    return;
  }
  const { left, top, right, bottom } = BACK_WALL;
  const { surface, row } = slots[index];
  const color = nightColors.error;
  const message = getMessage(index);
  const offset = (rnd(index + shake) - 0.5) * 8 * shake;

  context.save();
  context.globalAlpha *= clamp(pop(amount)) * (0.65 + 0.35 * rnd(index + Math.floor(shake * 50)));
  switch (surface) {
    case 'back':
      clipTo(context, [[left, top], [right, top], [right, bottom], [left, bottom]]);
      drawText(context, message, left + 18 + offset, top + 34 + row * 56, 34, color, { align: 'left', weight: 700, max: 590 });
      break;
    case 'ceiling': {
      const depth = (row + 0.6) / 7;
      clipTo(context, [[0, 0], [WIDTH, 0], [right, top], [left, top]]);
      drawText(context, `${message}  ${getMessage(index * 5 + 2)}`, 540 + offset, top * depth, mix(62, 30, depth), color, {
        weight: 700,
        max: WIDTH - 2 * left * depth,
      });
      break;
    }
    case 'left':
    case 'right': {
      // The line runs from the edge of the frame to the back wall, which it meets at the same share of the height.
      const height = (row + 0.5) / 13;
      const outerY = FLOOR_EDGE * height;
      const rise = mix(top, bottom, height) - outerY;
      const isLeft = surface === 'left';
      const edge = isLeft ? 0 : WIDTH;
      const inner = isLeft ? left : right;
      const angle = Math.atan2(rise, left);
      clipTo(context, [[edge, 0], [inner, top], [inner, bottom], [edge, FLOOR_EDGE]]);
      context.translate(isLeft ? 6 : WIDTH - 6, outerY + offset);
      context.rotate(isLeft ? angle : -angle);
      drawText(context, message, 0, 0, 44, color, {
        align: isLeft ? 'left' : 'right',
        weight: 700,
        max: Math.hypot(left, rise) - 14,
      });
      break;
    }
  }
  context.restore();
};

/** The error lines that fill the walls and the ceiling during the conversation. */
export const drawWallErrors = (context: Context, seconds: number, shake: number): void => {
  for (let index = 0; index < getWallErrorCount(seconds); index++) {
    const start = getLineStart(index);
    drawWallError(context, index, index < FIRST_LINES ? 1 : progress(seconds, start, start + 0.18), shake);
  }
};
