import { fillEllipse, fillPath, fillRoundRect, HEIGHT, strokeLine, WIDTH, withAlpha } from './draw';
import type { Context } from './draw';
import { engineerColors } from './palette';

export type EngineerOptions = {
  /** In the light of the screen instead of daylight. */
  readonly night?: boolean;
  /** Where the eyes look: -1 is left and up, 1 is right and down. */
  readonly look?: number;
  readonly lookY?: number;
  /** How worried the eyebrows are: 0 is level, 1 is raised in the middle. */
  readonly brow?: number;
  readonly mouth?: 'flat' | 'wavy' | 'o' | 'scream';
  /** How clearly the face shows the marks of the keyboard, from 0 to 1. */
  readonly print?: number;
  /** How far the hair stands up: 0 is flat, 1 is a fright. */
  readonly hair?: number;
  /** How far the drop of sweat has run down, from 0 to 1. Without it, or at 0, there is no drop. */
  readonly sweat?: number;
  /** How red the eyes are, from 0 to 1. */
  readonly redEyes?: number;
  /** How far the eyes are open, from 0 to 1. */
  readonly open?: number;
  /** The size of the eyes: 1 is normal, and above 1.15 the pupils shrink. */
  readonly wide?: number;
};

/** The engineer from the chest up, with the middle of the face at the origin. The head is about 300 px wide. */
export const drawEngineer = (context: Context, {
  night = false,
  look = 0,
  lookY = 0,
  brow = 0,
  mouth = 'flat',
  print = 0,
  hair = 0,
  sweat = 0,
  redEyes = 0,
  open = 1,
  wide = 1,
}: EngineerOptions = {}): void => {
  const { skin, neck, dark, hood, hoodShade, eye } = night ? engineerColors.night : engineerColors.day;

  fillPath(context, 'M-250 420C-250 250-150 190 0 190S250 250 250 420Z', hood);
  fillPath(context, 'M-110 205C-60 270 60 270 110 205L90 170H-90Z', hoodShade);
  fillRoundRect(context, -48, 110, 96, 100, 40, neck);
  fillEllipse(context, -150, 10, 28, 38, skin);
  fillEllipse(context, 150, 10, 28, 38, skin);
  fillRoundRect(context, -150, -160, 300, 310, 140, skin);

  const lift = hair * 70;
  fillPath(
    context,
    `M-165 -20C-190 -150-130 -210-60 -205L-80 ${-255 - lift}L-10 -215L20 ${-275 - lift}L55 -212L120 ${-245 - lift}`
    + 'L115 -190C170 -160 180 -90 163 -20C150 -80 120 -105 70 -110C20 -85-70 -85-110 -112C-140 -95-155 -60-165 -20Z',
    dark,
  );

  if (print > 0) {
    withAlpha(context, print, () => {
      for (let row = 0; row < 3; row++) {
        for (let column = 0; column < 3; column++) {
          fillRoundRect(context, 52 + column * 30 - row * 4, 44 + row * 27, 24, 21, 5, engineerColors.print);
        }
      }
    });
  }

  for (const x of [-66, 66]) {
    if (open < 0.1) {
      strokeLine(context, [[x - 28, 6], [x, 16], [x + 28, 6]], dark, 9);
    }
    else {
      const radius = 46 * wide;
      fillEllipse(context, x, 0, radius, radius * open, eye);
      if (redEyes > 0) {
        withAlpha(context, 0.55 * redEyes, () => {
          fillEllipse(context, x, 0, radius, radius * open, engineerColors.redEye);
        });
      }
      const pupil = wide > 1.15 ? 11 : 18;
      fillEllipse(context, x + look * 16, lookY * 14, pupil, pupil * Math.min(1, open * 1.4), engineerColors.pupil);
    }
    context.beginPath();
    context.arc(x, 0, 58, 0, Math.PI * 2);
    context.strokeStyle = dark;
    context.lineWidth = 11;
    context.stroke();
  }
  strokeLine(context, [[-10, -6], [10, -6]], dark, 11);

  for (const side of [-1, 1]) {
    strokeLine(context, [[side * 106, -74 + brow * 14], [side * 34, -74 - brow * 20]], dark, 13);
  }

  switch (mouth) {
    case 'flat':
      strokeLine(context, [[-30, 96], [30, 96]], dark, 10);
      break;
    case 'wavy':
      strokeLine(context, [[-42, 98], [-20, 86], [0, 100], [20, 86], [42, 98]], dark, 10);
      break;
    case 'o':
      fillEllipse(context, 0, 100, 18, 22, dark);
      break;
    case 'scream':
      fillEllipse(context, 0, 112, 56, 66, engineerColors.screamMouth);
      fillEllipse(context, 0, 148, 32, 22, engineerColors.tongue);
      break;
  }

  if (sweat > 0) {
    fillPath(context, `M128 ${-60 + sweat * 50}c22 34 22 54 0 54s-22-20 0-54`, engineerColors.sweat);
  }
};

/** The back of the laptop in front of the engineer, with `y` at its upper edge. */
export const drawLaptop = (context: Context, y: number, color: string, logoColor: string): void => {
  fillPath(context, `M250 ${y}H830L866 ${y + 300}H214Z`, color);
  fillEllipse(context, 540, y + 150, 30, 30, logoColor);
};

/** The desk, from `y` down to the bottom of the frame. */
export const drawDesk = (context: Context, y: number, color: string, edgeColor: string): void => {
  context.fillStyle = color;
  context.fillRect(0, y, WIDTH, HEIGHT - y);
  context.fillStyle = edgeColor;
  context.fillRect(0, y, WIDTH, 22);
};
