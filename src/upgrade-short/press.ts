import { drawGlow, drawText, fillEllipse, fillFrame, fillPath, fillRoundRect, placeAt } from './draw';
import type { Context } from './draw';
import { io, mix, progress } from './motion';
import { pressColors, sharedColors } from './palette';
import type { DrawPart } from './part';
import { upgradeTimes } from './timing';

const { click } = upgradeTimes.press;

/** After the click the button stays down this long, then the white flash comes and goes. */
const FLASH = { from: click + 0.12, to: click + 0.2 } as const;

const BLINK = { from: 1.62, to: 1.7 } as const;

const drawCursor = (context: Context, seconds: number, isDown: boolean): void => {
  const arrival = io(progress(seconds, 0, 1));
  const tremble = seconds < 1 ? 1 : 0;
  const x = mix(900, 660, arrival) + Math.sin(seconds * 40) * 7 * tremble;
  const y = mix(1560, 1030, arrival) + Math.cos(seconds * 37) * 6 * tremble;
  placeAt(context, x, y, 4.4 * (isDown ? 0.93 : 1), () => {
    const arrow = new Path2D('M0 0V46L11 36L19 55L28 51L20 33H35Z');
    context.lineWidth = 5;
    context.lineJoin = 'round';
    context.strokeStyle = pressColors.cursorOutline;
    context.stroke(arrow);
    fillPath(context, arrow, pressColors.cursor);
  });
};

/** The glowing button and the warning not to press it, then a click, a flash, and two eyes in the dark. */
export const drawPress: DrawPart = (context, { seconds, texts }) => {
  fillFrame(context, sharedColors.dark);

  if (seconds < FLASH.from) {
    const isDown = seconds > click;
    drawGlow(context, 540, 980, 760, sharedColors.glow, 0.55 * (1 + 0.03 * Math.sin(seconds * 14)));
    placeAt(context, 540, 980, (1 + seconds * 0.05) * (isDown ? 0.93 : 1), () => {
      const drop = isDown ? 20 : 0;
      fillRoundRect(context, -330, -118, 660, 250, 64, pressColors.buttonSide);
      fillRoundRect(context, -330, -140 + drop, 660, 240, 64, pressColors.button);
      drawText(context, texts.upgrade, 0, -18 + drop, 128, pressColors.buttonText, { max: 560 });
    });
    drawText(context, texts.warning, 507, 480, 150, pressColors.warning, { glow: 26 });
    drawCursor(context, seconds, isDown);
    return;
  }

  if (seconds < FLASH.to) {
    fillFrame(context, pressColors.flash);
    return;
  }

  if (seconds <= BLINK.from || seconds >= BLINK.to) {
    for (const x of [448, 632]) {
      fillEllipse(context, x, 900, 62, 62, pressColors.eye);
      fillEllipse(context, x + Math.sin(seconds * 30) * 4, 900, 13, 13, pressColors.pupil);
    }
  }
};
