import { FPS } from '../storyboard';
import { getBiteX, isEaten } from './bites';
import { drawText, fillEllipse, fillPath, fillRoundRect, HEIGHT, placeAt, strokeLine, WIDTH } from './draw';
import type { Context } from './draw';
import { drawDesk, drawEngineer, drawLaptop } from './engineer';
import type { EngineerOptions } from './engineer';
import { io, mix, progress } from './motion';
import { dawnColors } from './palette';
import { drawSwimFish } from './swim-fish';
import { upgradePartTimings, upgradeTimes } from './timing';

/** What both morning parts show: the room, the engineer and the last error. */

/** When the morning begins, in seconds of the film. */
export const MORNING_START = upgradePartTimings.find(({ id }) => id === 'dawn')!.from / FPS;

/** The engineer lifts the head from the desk. */
export const WAKE_UP = 19.5;
const AWAKE = 20;
const EYES_OPEN = 19.8;

const { fishPassesWindow } = upgradeTimes.dawn;
const { fishLeavesWindow, bites, spit, engineerAsks } = upgradeTimes.fish;

/** The part of the window that the sky fills. */
const opening = { x: 614, y: 724, width: 372, height: 472 } as const;

const drawBirds = (context: Context, seconds: number): void => {
  for (let index = 0; index < 3; index++) {
    const x = 650 + index * 90 + (seconds - MORNING_START) * 22;
    const y = 820 + index * 36 + Math.sin(seconds * 4 + index) * 8;
    const wing = Math.sin(seconds * 12 + index) * 9;
    strokeLine(context, [[x - 22, y - wing], [x, y], [x + 22, y - wing]], dawnColors.bird, 6);
  }
};

/** The bright room with its window, where the sun rises and the fish passes behind the glass. */
export const drawRoom = (context: Context, seconds: number): void => {
  const gradient = context.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, dawnColors.backgroundTop);
  gradient.addColorStop(1, dawnColors.backgroundBottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, WIDTH, HEIGHT);

  const { x, y, width, height } = opening;
  fillRoundRect(context, x - 24, y - 24, width + 48, height + 48, 22, dawnColors.windowFrame);
  fillRoundRect(context, x, y, width, height, 10, dawnColors.sky);
  context.save();
  context.beginPath();
  context.rect(x, y, width, height);
  context.clip();
  const sunrise = progress(seconds, MORNING_START, MORNING_START + 6);
  fillEllipse(context, 800, mix(1200, 1040, sunrise), 92, 92, dawnColors.sun);
  fillPath(context, 'M614 1196V1120Q710 1060 800 1120T986 1100V1196Z', dawnColors.hill);
  drawBirds(context, seconds);
  if (seconds > fishPassesWindow && seconds < fishLeavesWindow) {
    const passage = progress(seconds, fishPassesWindow, fishLeavesWindow);
    drawSwimFish(context, mix(1120, 470, passage), 870 + Math.sin(seconds * 7) * 10, 0.42, {
      direction: -1,
      phase: seconds * 13,
      lookX: 0.3,
      lookY: 0.3,
    });
  }
  context.restore();

  // The bar in the middle of the window, in front of all that is outside.
  context.fillStyle = dawnColors.windowFrame;
  context.fillRect(792, y, 16, height);
};

/** How far the eyes are open: they open slowly and blink twice on the way. */
const getEyeOpening = (seconds: number): number => {
  const isBlinking = (seconds > 20.35 && seconds < 20.45) || (seconds > 20.7 && seconds < 20.8);
  return seconds < EYES_OPEN || isBlinking ? 0 : mix(0.35, 1, progress(seconds, AWAKE, 20.9));
};

/** Where the eyes look: at the fish in the window first, then at the fish in the room. */
const getLook = (seconds: number): Pick<EngineerOptions, 'look' | 'lookY'> => {
  if (seconds > fishLeavesWindow) {
    return { look: mix(-1, 0.5, progress(seconds, 22, 23.6)), lookY: -0.7 };
  }
  const noticing = progress(seconds, 20.2, 20.4);
  return { look: noticing - progress(seconds, 20.6, fishLeavesWindow) * 1.9, lookY: -0.35 * noticing };
};

const getMouth = (seconds: number, isWorried: boolean): EngineerOptions['mouth'] => {
  if (isWorried) {
    return 'wavy';
  }
  const isAmazed = seconds > bites[0] && seconds < spit;
  return seconds < EYES_OPEN || isAmazed ? 'o' : 'flat';
};

/** The engineer, who sleeps behind the laptop, wakes up and watches the fish. */
export const drawMorningEngineer = (context: Context, seconds: number): void => {
  const rise = io(progress(seconds, WAKE_UP, AWAKE));
  const isWorried = seconds > engineerAsks - 0.2;
  // While he lies on the desk his body reaches below its edge. The desk is painted over that.
  placeAt(context, mix(620, 540, rise), mix(1375, 1120, rise), 1, () => drawEngineer(context, {
    ...getLook(seconds),
    open: getEyeOpening(seconds),
    print: 1,
    hair: 0.6,
    brow: isWorried ? 1 : 0,
    mouth: getMouth(seconds, isWorried),
  }), mix(1.35, 0, rise));
  drawDesk(context, 1450, dawnColors.desk, dawnColors.deskEdge);
  drawLaptop(context, 1290, dawnColors.laptop, dawnColors.laptopLogo);
};

/** The last error, or what a number of bites has left of it. */
export const drawLastError = (context: Context, text: string, biteCount = 0): void => {
  if (isEaten(biteCount)) {
    return;
  }
  context.save();
  if (biteCount > 0) {
    // The left edge of what remains: five half circles below each other, like the marks of a mouth.
    const x = getBiteX(biteCount);
    context.beginPath();
    context.moveTo(WIDTH, 440);
    for (let index = 0; index < 5; index++) {
      context.arc(x, 472 + index * 64, 32, -Math.PI / 2, Math.PI / 2);
    }
    context.lineTo(WIDTH, 760);
    context.closePath();
    context.clip();
  }
  drawText(context, `✕ ${text}`, 540, 600, 110, dawnColors.error, { max: 760 });
  context.restore();
};
