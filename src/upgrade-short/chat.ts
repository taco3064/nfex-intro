import { FPS } from '../storyboard';
import { getErrorCount } from './copy';
import type { UpgradeTexts } from './copy';
import { drawBubble, drawText, fillFrame, fillRoundRect, HEIGHT, WIDTH, withAlpha } from './draw';
import type { Context } from './draw';
import { clamp, mix, out, progress, rnd } from './motion';
import { drawNightEngineer, drawRoom, getTextWidth } from './night';
import { nightColors } from './palette';
import type { DrawPart } from './part';
import { upgradeTimes } from './timing';
import type { ChatLine } from './timing';
import { CHAT_START, drawWallErrors } from './wall-errors';

const { lines, scream, black } = upgradeTimes.chat;

const FIRST_TOTAL = 2;
const LAST_TOTAL = 284;

const SCREAM_MAX_WIDTH = 860;

/** How far the conversation has got on its way to the scream, from 0 to 1. */
const getTension = (seconds: number): number => progress(seconds, CHAT_START, scream);

/** The number of errors the counter shows. It climbs faster and faster. */
export const getErrorTotal = (seconds: number): number =>
  clamp(Math.floor(FIRST_TOTAL + getTension(seconds) ** 2.4 * (LAST_TOTAL - FIRST_TOTAL)), FIRST_TOTAL, LAST_TOTAL);

/** The latest line of a speaker that has begun, or undefined before the first one. */
export const getLastLine = (seconds: number, speaker: ChatLine['speaker']): ChatLine | undefined =>
  lines.filter(line => line.speaker === speaker && line.at <= seconds).at(-1);

/** The room with the engineer and the errors on its walls, which shakes and comes closer as `shake` goes from 0 to 1. */
const drawShakingRoom = (context: Context, seconds: number, shake: number): void => {
  const tension = getTension(seconds);
  const isScreaming = seconds >= scream;
  // Rounded, because the seconds times the frame rate can lie just below the number of the frame.
  const frame = Math.round(seconds * FPS);
  const zoom = 1 + shake * 0.09;

  context.save();
  context.translate(
    WIDTH / 2 + (rnd(frame) - 0.5) * 34 * shake,
    HEIGHT / 2 + (rnd(frame + 5) - 0.5) * 34 * shake,
  );
  context.scale(zoom, zoom);
  context.translate(-WIDTH / 2, -HEIGHT / 2);
  drawRoom(context, 0.15 + tension * 0.5);
  drawWallErrors(context, seconds, shake);
  const calmMouth = tension > 0.6 ? 'wavy' : 'o';
  drawNightEngineer(context, {
    brow: 1,
    mouth: isScreaming ? 'scream' : calmMouth,
    wide: 1.1 + tension * 0.22,
    look: isScreaming ? 0 : Math.sin(seconds * (6 + tension * 16)),
    lookY: -0.3,
    redEyes: 0.4 + tension * 0.6,
    hair: 0.25 + tension * 0.9,
  }, 1150, mix(1, 1.28, out(progress(seconds, scream, scream + 0.4))));
  context.restore();
};

const drawConversation = (context: Context, seconds: number, texts: UpgradeTexts, shake: number): void => {
  withAlpha(context, 0.86, () => fillRoundRect(context, 157, 270, 700, 170, 40, nightColors.panel));
  drawText(context, getErrorCount(texts, getErrorTotal(seconds)), 507, 358, 108, nightColors.error, { glow: 50 });

  const growth = 1 + shake * 0.12;
  const aiLine = getLastLine(seconds, 'ai');
  if (aiLine) {
    drawBubble(context, {
      text: texts[aiLine.text],
      x: 80,
      y: 672,
      size: 104 * growth,
      background: nightColors.aiBubble,
      color: nightColors.aiBubbleText,
      amount: progress(seconds, aiLine.at, aiLine.at + 0.16),
      side: 'left',
    });
  }
  const engineerLine = getLastLine(seconds, 'engineer');
  if (engineerLine) {
    drawBubble(context, {
      text: texts[engineerLine.text],
      x: 940,
      y: 910,
      size: 92 * growth,
      background: nightColors.engineerBubble,
      color: nightColors.engineerBubbleText,
      amount: progress(seconds, engineerLine.at, engineerLine.at + 0.16),
      side: 'right',
    });
  }
};

const drawScream = (context: Context, seconds: number, text: string): void => {
  const size = mix(120, 230, out(progress(seconds, scream, scream + 0.3)));
  // The bright errors on the ceiling run behind the scream, so a dark area keeps it readable.
  const width = Math.min(SCREAM_MAX_WIDTH, getTextWidth(context, text, size)) + 60;
  const height = size + 30;
  withAlpha(context, 0.25, () => {
    fillRoundRect(context, 507 - width / 2, 440 - height / 2, width, height, 40, nightColors.panel);
  });
  drawText(context, text, 507, 440, size, nightColors.scream, { max: SCREAM_MAX_WIDTH, glow: 40 });
};

/** The AI and the engineer talk faster and faster while the errors fill the room, until the engineer screams and all goes black. */
export const drawChat: DrawPart = (context, { seconds, texts }) => {
  if (seconds >= black) {
    fillFrame(context, nightColors.blackout);
    return;
  }

  const shake = getTension(seconds) ** 3;
  drawShakingRoom(context, seconds, shake);

  // Painted after the room, outside its shaking, so that they can be read.
  if (seconds >= scream) {
    drawScream(context, seconds, texts.scream);
  }
  else {
    drawConversation(context, seconds, texts, shake);
  }
};
