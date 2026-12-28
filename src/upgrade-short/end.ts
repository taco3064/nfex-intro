import { upgradeShort } from '../storyboard';
import { drawGlow, drawText, fillFrame, fillRoundRect, placeAt, withAlpha } from './draw';
import { drawEngineer } from './engineer';
import { mix, out, pop, progress, rnd } from './motion';
import { endColors, sharedColors } from './palette';
import type { DrawPart } from './part';
import { upgradeTimes } from './timing';

const { logo: logoStart, notification, lastScream } = upgradeTimes.end;

const PROOF_START = 27.2;

const FLASH = { from: 29.82, to: 29.88 } as const;

/** The logo, what happened and the website, then the next upgrade, a scream, a flash and the dark the film starts from. */
export const drawEnd: DrawPart = (context, { seconds, texts, logo }) => {
  fillFrame(context, endColors.background);
  drawGlow(context, 540, 620, 800, sharedColors.glow, 0.32);

  const logoIn = out(progress(seconds, logoStart, logoStart + 0.45));
  withAlpha(context, logoIn, () => placeAt(context, 507, 540, mix(0.72, 1, logoIn), () => {
    context.drawImage(logo, -215, -215, 430, 430);
  }));

  texts.end.split('\n').forEach((line, index) => {
    const start = logoStart + 0.35 * (index + 1);
    const lineIn = out(progress(seconds, start, start + 0.4));
    withAlpha(context, lineIn, () => {
      const color = index === 0 ? endColors.firstLine : endColors.secondLine;
      drawText(context, line, 507, 870 + index * 138 + (1 - lineIn) * 50, 116, color, { max: 880 });
    });
  });

  withAlpha(context, out(progress(seconds, PROOF_START, PROOF_START + 0.4)), () => {
    drawText(context, texts.proof, 507, 1150, 56, endColors.proof, { weight: 700 });
    drawText(context, upgradeShort.sharedTexts.address, 507, 1250, 56, endColors.address, { weight: 700 });
  });

  const noticeIn = out(progress(seconds, notification, notification + 0.25));
  if (noticeIn > 0) {
    const shake = seconds < 29 ? Math.sin(seconds * 95) * 9 : 0;
    placeAt(context, 507 + shake, mix(-160, 410, noticeIn), 1, () => {
      fillRoundRect(context, -430, -110, 860, 220, 56, endColors.notification);
      fillRoundRect(context, -395, -66, 132, 132, 32, sharedColors.alert);
      drawText(context, '!', -329, 0, 100, endColors.notificationSign);
      drawText(context, texts.again, -230, 0, 76, endColors.notificationText, { align: 'left', max: 620 });
    });
  }

  const screamIn = pop(progress(seconds, lastScream, lastScream + 0.2));
  if (screamIn > 0) {
    const shake = (rnd(Math.floor(seconds * 30)) - 0.5) * 24;
    placeAt(context, 540 + shake, mix(2300, 1420, screamIn), 1.55, () => {
      drawEngineer(context, { mouth: 'scream', wide: 1.35, brow: 1, hair: 1.2, print: 1 });
    });
  }

  if (seconds > FLASH.from) {
    fillFrame(context, seconds < FLASH.to ? endColors.flash : sharedColors.dark);
  }
};
