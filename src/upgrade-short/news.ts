import {
  drawBubble,
  drawText,
  fillEllipse,
  fillFrame,
  fillPath,
  fillRoundRect,
  HEIGHT,
  placeAt,
  strokeLine,
  WIDTH,
  withAlpha,
} from './draw';
import type { Context } from './draw';
import { drawDesk, drawEngineer, drawLaptop } from './engineer';
import { io, mix, out, progress, rnd } from './motion';
import { bossColors, dayColors, sharedColors } from './palette';
import type { DrawPart } from './part';
import { upgradeTimes } from './timing';

const { newsArrives, bossLeansIn, bossSpeaks } = upgradeTimes.news;

const REWIND_END = 2.55;

const drawRewind = (context: Context, seconds: number, label: string): void => {
  fillFrame(context, dayColors.rewindBackground);
  for (let index = 0; index < 46; index++) {
    withAlpha(context, 0.1 + rnd(index) * 0.5, () => {
      context.fillStyle = index % 3 ? dayColors.rewindDarkStripe : dayColors.rewindLightStripe;
      const y = (rnd(index) * HEIGHT + seconds * 5200) % HEIGHT;
      context.fillRect(0, y, WIDTH, 8 + rnd(index + 9) * 46);
    });
  }
  placeAt(context, 540, 900, 1, () => {
    fillPath(context, 'M-60 -110V110L-230 0Z', dayColors.rewindArrow);
    fillPath(context, 'M130 -110V110L-40 0Z', dayColors.rewindArrow);
  });
  fillRoundRect(context, 270, 1040, 540, 160, 40, dayColors.rewindLabel);
  drawText(context, label, 540, 1122, 120, dayColors.rewindText);
};

const drawOffice = (context: Context): void => {
  fillFrame(context, dayColors.wall);
  fillRoundRect(context, 90, 330, 420, 470, 20, dayColors.windowFrame);
  fillRoundRect(context, 112, 352, 376, 426, 10, dayColors.sky);
  fillEllipse(context, 390, 460, 60, 60, dayColors.sun);
  fillPath(context, 'M112 778V640Q200 560 300 640T488 620V778Z', dayColors.hill);
  fillRoundRect(context, 640, 360, 350, 26, 8, dayColors.shelf);
  dayColors.books.forEach((color, index) => {
    const gap = index % 2 * 24;
    fillRoundRect(context, 660 + index * 58, 230 + gap, 44, 130 - gap, 6, color);
  });
};

/** The boss, with the middle of the face at the origin. */
const drawBoss = (context: Context): void => {
  fillPath(context, 'M-190 640C-200 270-120 200 10 200S260 280 260 640Z', bossColors.suit);
  fillPath(context, 'M-36 204H56L10 300Z', bossColors.shirt);
  fillPath(context, 'M-8 236H28L46 420L10 470L-26 420Z', bossColors.tie);
  fillRoundRect(context, -150, -170, 320, 350, 150, bossColors.skin);
  fillPath(
    context,
    'M-156 -40C-170 -190-60 -220 20 -214S190 -160 176 -40C150 -120 90 -140 10 -140S-130 -120-156 -40Z',
    bossColors.hair,
  );
  fillEllipse(context, -50, -10, 16, 20, bossColors.eye);
  fillEllipse(context, 60, -10, 16, 20, bossColors.eye);
  strokeLine(context, [[-86, -60], [-26, -66]], bossColors.hair, 14);
  strokeLine(context, [[36, -66], [98, -60]], bossColors.hair, 14);
  fillPath(context, 'M-80 66H100C96 140-76 140-80 66Z', bossColors.mouth);
  fillPath(context, 'M-70 66H90V88H-70Z', bossColors.teeth);
  fillPath(context, 'M-90 52Q10 8 110 52Q60 66 10 54Q-40 66-90 52Z', bossColors.hair);
};

/** The rewind to the day before: the security news on the phone, then the boss who wants a quick upgrade. */
export const drawNews: DrawPart = (context, { seconds, language, texts }) => {
  if (seconds < REWIND_END) {
    drawRewind(context, seconds, texts.rewind);
    return;
  }

  drawOffice(context);
  const lean = out(progress(seconds, bossLeansIn, bossLeansIn + 0.4));
  const hasNoticed = lean > 0.5;
  placeAt(context, 500, 1130, 1, () => drawEngineer(context, hasNoticed
    ? { look: 1, lookY: -0.2, brow: 1, mouth: 'wavy', sweat: progress(seconds, 4.6, 5.8) + 0.01 }
    : { lookY: 0.9, brow: 0.2 }));
  drawDesk(context, 1460, dayColors.desk, dayColors.deskEdge);
  drawLaptop(context, 1280, dayColors.laptop, dayColors.laptopLogo);

  placeAt(context, mix(1500, 930, lean) + Math.sin(seconds * 5) * 5, 1000, 1.18, () => drawBoss(context), -0.13);
  drawBubble(context, {
    text: texts.boss,
    x: 905,
    y: 720,
    size: language === 'en' ? 80 : 92,
    background: dayColors.bubble,
    color: dayColors.bubbleText,
    amount: progress(seconds, bossSpeaks, bossSpeaks + 0.3),
    side: 'right',
  });

  // The news comes up from below, shakes like a phone, and leaves at the top as the boss leans in.
  const arrival = out(progress(seconds, newsArrives, newsArrives + 0.35));
  const exit = io(progress(seconds, 3.95, 4.25));
  const shake = Math.sin(seconds * 46) * 0.012 * (1 - progress(seconds, 3, 3.4));
  placeAt(context, 540, mix(2300, mix(860, -500, exit), arrival), 1, () => {
    fillRoundRect(context, -440, -300, 880, 600, 64, dayColors.news);
    fillRoundRect(context, -380, -240, 120, 120, 30, sharedColors.alert);
    drawText(context, '!', -320, -178, 96, dayColors.newsSign);
    drawText(context, texts.news, -230, -180, 56, dayColors.newsHeading, { align: 'left', weight: 700, max: 420 });
    drawText(context, texts.now, 380, -180, 42, dayColors.newsTime, { align: 'right', weight: 500 });
    drawText(context, texts.holes, 0, 10, 104, dayColors.newsHoles, { max: 780 });
    drawText(context, texts.severity, 0, 160, 112, dayColors.newsSeverity, { max: 780 });
  }, shake);
};
