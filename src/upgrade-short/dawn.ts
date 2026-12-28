import { drawText, fillFrame, withAlpha } from './draw';
import type { Context } from './draw';
import { drawLastError, drawMorningEngineer, drawRoom, MORNING_START, WAKE_UP } from './morning';
import { mix, progress } from './motion';
import { dawnColors } from './palette';
import type { DrawPart } from './part';

/** Three signs of sleep that rise from the engineer, grow and fade, one after the other. */
const drawSnore = (context: Context, seconds: number): void => {
  for (let index = 0; index < 3; index++) {
    const rise = ((seconds - MORNING_START) * 0.8 + index / 3) % 1;
    withAlpha(context, 1 - rise, () => {
      drawText(context, 'Z', 800 + rise * 90 + index * 10, 1240 - rise * 230, mix(60, 120, rise), dawnColors.snore);
    });
  }
};

/** The quiet morning: it comes up from black, the engineer wakes up, and one error is left. */
export const drawDawn: DrawPart = (context, { seconds, texts }) => {
  drawRoom(context, seconds);
  drawMorningEngineer(context, seconds);
  drawLastError(context, texts.oneError);
  if (seconds < WAKE_UP) {
    drawSnore(context, seconds);
  }
  withAlpha(context, 1 - progress(seconds, MORNING_START, MORNING_START + 0.35), () => {
    fillFrame(context, dawnColors.fade);
  });
};
