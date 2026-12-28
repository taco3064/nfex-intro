import { upgradeShort } from '../storyboard';
import { drawGlow, drawText, fillEllipse, fillPath, fillRoundRect, placeAt, withAlpha } from './draw';
import type { Context } from './draw';
import { io, out, pop, progress, rnd } from './motion';
import { drawNightEngineer, drawRoom, getTextWidth } from './night';
import { nightColors, sharedColors } from './palette';
import type { DrawPart } from './part';
import { upgradeTimes } from './timing';

const { firstError, doorOpens, repair, newErrors } = upgradeTimes['first-error'];

/** The eyes in the doorway are gone from here on. */
const EYES_GONE = 8.6;

/** The clock has left and the caption takes its place. */
const CAPTION_START = 8.45;

/** The engineer trembles while repairing. */
const REPAIR_STARTS = 7;

const ERROR_SIZE = 96;

/** Where each error after the repair appears, in the order of `newErrors`. The small ones have a dark plate. */
const newErrorPlaces = [
  { x: 560, y: 560, isSmall: false },
  { x: 540, y: 690, isSmall: false },
  { x: 205, y: 1010, isSmall: true },
  { x: 820, y: 1040, isSmall: true },
  { x: 205, y: 830, isSmall: true },
  { x: 820, y: 860, isSmall: true },
] as const;

const drawDoor = (context: Context, seconds: number): void => {
  const opening = io(progress(seconds, doorOpens, repair));
  fillPath(context, 'M640 700H820V1130H640Z', nightColors.doorway);
  drawGlow(context, 730, 930, 230, nightColors.doorwayGlow, opening * 0.75);
  if (opening > 0.5 && seconds < EYES_GONE) {
    const lid = Math.sin(seconds * 9) > 0.95 ? 0.1 : 1;
    for (const x of [713, 757]) {
      fillEllipse(context, x, 860, 9, 9 * lid, nightColors.doorwayEye);
    }
  }

  const leaf = new Path2D(`M640 700L${820 - opening * 120} ${700 - opening * 26}V${1130 + opening * 34}L640 1130Z`);
  fillPath(context, leaf, nightColors.door);
  // Once the door is open, an error appears over its top, which is too light for red text without this shade.
  const shade = context.createLinearGradient(0, 740, 0, 820);
  shade.addColorStop(0, nightColors.panel);
  shade.addColorStop(1, sharedColors.transparent);
  withAlpha(context, opening * 0.5, () => {
    context.fillStyle = shade;
    context.fill(leaf);
  });
  fillEllipse(context, 800 - opening * 118, 930, 9, 9, nightColors.doorKnob);
};

const drawNewErrors = (context: Context, seconds: number, text: string): void => {
  newErrorPlaces.forEach(({ x, y, isSmall }, index) => {
    const start = newErrors[index];
    const size = pop(progress(seconds, start, start + 0.2));
    if (size <= 0) {
      return;
    }
    placeAt(context, x, y, size * (isSmall ? 0.55 : 1), () => {
      if (isSmall) {
        const width = getTextWidth(context, text, ERROR_SIZE) + 44;
        withAlpha(context, 0.86, () => fillRoundRect(context, -width / 2, -66, width, 132, 36, nightColors.panel));
      }
      drawText(context, text, 0, 0, ERROR_SIZE, nightColors.error, { glow: 50 });
    }, isSmall ? (rnd(index) - 0.5) * 0.3 : 0);
  });
};

/** One error in the dark room and a door that opens behind the engineer, then a repair that brings two more, and four. */
export const drawFirstError: DrawPart = (context, { seconds, texts }) => {
  const errorText = `✕ ${texts.oneError}`;
  const errorIn = out(progress(seconds, firstError, firstError + 0.3));
  const isRepairing = seconds > REPAIR_STARTS && seconds < repair;
  const isScared = seconds > newErrors[0];

  drawRoom(context, 0);
  drawDoor(context, seconds);
  drawNightEngineer(context, isScared
    ? {
        brow: 1,
        mouth: seconds > newErrors[2] ? 'o' : 'wavy',
        wide: 1.12,
        look: Math.sin(seconds * 9),
        lookY: -0.6,
        redEyes: 0.5,
        hair: 0.25,
      }
    : {
        brow: 0.3,
        look: Math.sin(seconds * 3) * 0.3,
        lookY: 0.6,
        redEyes: errorIn * 0.3,
      }, 1120 + (isRepairing ? Math.sin(seconds * 50) * 3 : 0), 1);

  // The texts come last, so that neither the door nor the light of the screen lowers their contrast.
  withAlpha(context, errorIn * (1 - io(progress(seconds, repair, repair + 0.2))), () => {
    const color = seconds >= repair ? nightColors.repaired : nightColors.error;
    drawText(context, errorText, 540, 560, ERROR_SIZE, color, { glow: 60 });
  });
  drawNewErrors(context, seconds, errorText);
  withAlpha(context, 1 - io(progress(seconds, CAPTION_START - 0.15, CAPTION_START)), () => {
    drawText(context, upgradeShort.sharedTexts.clock, 507, 370, 120, nightColors.clock, { glow: 30, weight: 700 });
  });
  placeAt(context, 507, 370, pop(progress(seconds, CAPTION_START, CAPTION_START + 0.25)), () => {
    drawText(context, texts.fixOne, 0, 0, 100, nightColors.caption);
  });
};
