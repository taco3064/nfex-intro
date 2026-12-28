import { BITE_COUNT, countBites, getBiteProgress, getBiteX } from './bites';
import { drawBubble, fillEllipse, fillRoundRect, placeAt, strokeLine, withAlpha } from './draw';
import type { Context } from './draw';
import { drawLastError, drawMorningEngineer, drawRoom } from './morning';
import { io, mix, out, pop, progress, rnd } from './motion';
import { dawnColors, fishColors } from './palette';
import type { DrawPart } from './part';
import { drawSwimFish } from './swim-fish';
import type { SwimFishOptions } from './swim-fish';
import { upgradeTimes } from './timing';

const { fishComesIn, bites, spit, fishSpeaks, engineerAsks } = upgradeTimes.fish;
const firstBite = bites[0];
const lastBite = bites[BITE_COUNT - 1];

/** The fish has swum in and draws back for the first bite. */
const ARRIVED = 22.1;

const FISH_SCALE = 0.98;
/** How far the mouth is from the middle of the fish. */
const MOUTH_DISTANCE = 236 * FISH_SCALE;
/** How far the mouth reaches past the edge that a bite leaves. */
const MOUTH_REACH = 14;

/** How far below its path the fish is at each bite, from none taken to the last. */
const biteHeights = [0, -14, 20, -18, 16, -6, 0];

/** Where the fish is and how it holds itself. */
type FishPose = { readonly x: number; readonly y: number; readonly options: SwimFishOptions };

/** One half wave: 0 at the start, 1 in the middle and 0 again at the end. */
const swell = (seconds: number, start: number, end: number): number =>
  Math.sin(Math.PI * progress(seconds, start, end));

/** The swimming wave. It runs faster on the way in and while biting, and goes on from where the speed changes. */
const getPhase = (seconds: number): number =>
  Math.min(seconds - fishComesIn, ARRIVED - fishComesIn) * 11
  + Math.max(0, Math.min(seconds, lastBite) - ARRIVED) * 17
  + Math.max(0, seconds - lastBite) * 5.2;

/** Swims in from the left in a curve, sleepy until it sees the error. */
const getArrivalPose = (seconds: number): FishPose => {
  const arrival = progress(seconds, fishComesIn, ARRIVED);
  const wave = arrival * 5.2;
  return {
    x: mix(-120, 206, 1 - (1 - arrival) ** 2.4) - MOUTH_DISTANCE,
    y: Math.sin(wave) * -46 * (1 - arrival),
    options: {
      bend: 1,
      rotation: Math.cos(wave) * -0.2 * (1 - arrival),
      eyeSize: 1 + 0.28 * progress(seconds, 21.75, 21.95),
      eyelid: 0.3 * (1 - progress(seconds, 21.7, 21.85)),
    },
  };
};

/** Draws back with an open mouth, lunges, and closes the mouth on the first bite. */
const getLungePose = (seconds: number): FishPose => {
  const back = io(progress(seconds, ARRIVED, 22.32));
  const lunge = out(progress(seconds, 22.34, firstBite));
  return {
    x: mix(mix(206, 150, back), getBiteX(1) + MOUTH_REACH, lunge) - MOUTH_DISTANCE,
    y: 0,
    options: {
      bend: 0.75,
      mouthOpen: back * (lunge > 0.75 ? 1 - (lunge - 0.75) * 4 : 1),
      squash: -0.1 * back + 0.2 * lunge,
      rotation: -0.12 * back * (1 - lunge),
      eyeSize: 1.28,
    },
  };
};

/** From one bite to the next: recoils a little, opens the mouth once and moves on to the next piece. */
const getBitingPose = (seconds: number): FishPose => {
  const count = countBites(seconds);
  const amount = getBiteProgress(seconds);
  const advance = io(progress(amount, 0.55, 1));
  const mouthX = getBiteX(count) + MOUTH_REACH;
  return {
    x: mix(mouthX - 34 * swell(amount, 0, 0.75), getBiteX(count + 1) + MOUTH_REACH, advance) - MOUTH_DISTANCE,
    y: mix(biteHeights[count], biteHeights[count + 1], advance),
    options: {
      bend: 0.75,
      mouthOpen: swell(amount, 0.12, 0.98),
      squash: 0.1 * (1 - progress(amount, 0, 0.35)),
      eyelid: 0.62 * (1 - progress(amount, 0.1, 0.4)),
      rotation: 0.09 * Math.sin(count * 2.4) * (1 - advance),
    },
  };
};

/** The turn to the left as a width from 1 to -1. It skips the middle, where the fish would vanish. */
const getTurn = (seconds: number): number => {
  const turn = Math.cos(Math.PI * io(progress(seconds, 23.76, spit)));
  return Math.abs(turn) < 0.12 ? 0.12 * (Math.sign(turn) || 1) : turn;
};

/** Chews, turns, spits out the check mark, speaks, and then looks down at the engineer and smiles. */
const getFinishedPose = (seconds: number): FishPose => {
  const isChewing = seconds < spit - 0.04;
  const chew = Math.sin((seconds - lastBite) * 52);
  const recoil = swell(seconds, spit - 0.01, fishSpeaks);

  const isSpeaking = seconds > fishSpeaks + 0.05 && seconds < fishSpeaks + 0.5;
  const speech = isSpeaking ? 0.42 * Math.abs(Math.sin((seconds - fishSpeaks - 0.05) * 13)) : 0;

  const looksDownFrom = engineerAsks + 0.05;
  const looksDown = seconds > looksDownFrom;
  const [smileStart, smileEnd] = [engineerAsks + 0.42, engineerAsks + 0.72];
  const isSmiling = seconds > smileStart && seconds < smileEnd;
  const flap = Math.sin(progress(seconds, engineerAsks + 0.2, engineerAsks + 0.85) * Math.PI * 2);

  return {
    x: mix(getBiteX(BITE_COUNT) + MOUTH_REACH - MOUTH_DISTANCE, 700, io(progress(seconds, 23.7, 24.2))) + recoil * 34,
    y: -10 * swell(seconds, smileStart, smileEnd),
    options: {
      bend: 0.62,
      direction: getTurn(seconds),
      fullCheeks: isChewing ? progress(seconds, lastBite, lastBite + 0.05) * (0.75 + 0.25 * chew) : 0,
      squash: isChewing ? 0.05 * chew : 0,
      isHappy: isChewing || isSmiling,
      mouthOpen: swell(seconds, spit - 0.03, spit + 0.26) + speech + (isSmiling ? 0.24 : 0),
      eyeSize: 1 + 0.25 * swell(seconds, spit - 0.03, fishSpeaks),
      lookX: looksDown ? 0.25 : 0.7,
      lookY: 0.8 * progress(seconds, looksDownFrom, engineerAsks + 0.2),
      rotation: looksDown ? 0.13 * io(progress(seconds, looksDownFrom, engineerAsks + 0.3)) : -0.1 * recoil,
      finFlap: 0.75 * Math.abs(flap),
    },
  };
};

const getMovement = (seconds: number): FishPose => {
  if (seconds < ARRIVED) {
    return getArrivalPose(seconds);
  }
  if (seconds < firstBite) {
    return getLungePose(seconds);
  }
  return seconds < lastBite ? getBitingPose(seconds) : getFinishedPose(seconds);
};

/** The pose at a time: the movement of the moment, on a path that rocks slowly with the swimming wave. */
const getFishPose = (seconds: number): FishPose => {
  const phase = getPhase(seconds);
  const { x, y, options } = getMovement(seconds);
  return { x, y: 606 + Math.sin(phase * 0.5) * 12 + y, options: { lookX: 0.6, ...options, phase } };
};

/** The pieces that fly from every bite, fall and fade. */
const drawCrumbs = (context: Context, seconds: number): void => {
  bites.forEach((time, index) => {
    const age = (seconds - time) / 0.45;
    if (age <= 0 || age >= 1) {
      return;
    }
    const bite = index + 1;
    for (let crumb = 0; crumb < 7; crumb++) {
      const sideways = rnd(bite * 9 + crumb);
      const upwards = rnd(bite * 5 + crumb * 3);
      const x = getBiteX(bite) + (sideways - 0.25) * 190 * age;
      const y = 600 + (upwards - 0.62) * 250 * age + 230 * age ** 2;
      withAlpha(context, 1 - age, () => placeAt(context, x, y, 1, () => {
        fillRoundRect(context, -9, -9, 18, 18, 4, dawnColors.error);
      }, sideways * 9 * age));
    }
  });
};

/** The trail of water bubbles that rises behind the fish on its way in. */
const drawWaterBubbles = (context: Context, seconds: number, { x, y }: FishPose): void => {
  if (seconds >= 22.6) {
    return;
  }
  for (let index = 0; index < 6; index++) {
    const rise = ((seconds - fishComesIn) * 1.3 + index * 0.17) % 1;
    withAlpha(context, (1 - rise) * 0.9, () => {
      context.beginPath();
      context.arc(
        x - 230 - rnd(index) * 120 - rise * 40,
        y + 30 - rnd(index + 4) * 60 - rise * 110,
        8 + rnd(index + 2) * 14,
        0,
        Math.PI * 2,
      );
      context.strokeStyle = fishColors.waterBubble;
      context.lineWidth = 6;
      context.stroke();
    });
  }
};

/** The green check mark that flies out of the mouth of the fish and stays in the air. */
const drawCheckMark = (context: Context, seconds: number, fishX: number): void => {
  const amount = progress(seconds, spit, fishSpeaks);
  if (amount <= 0) {
    return;
  }
  const flight = out(amount);
  const x = mix(fishX - 240, 196, flight);
  const y = mix(620, 600, flight) - Math.sin(Math.PI * amount) * 70 + Math.sin(seconds * 3) * 6 * amount;
  placeAt(context, x, y, mix(0.25, 1, pop(amount)), () => {
    fillEllipse(context, 0, 0, 104, 104, fishColors.checkDisc);
    strokeLine(context, [[-48, 4], [-14, 40], [50, -34]], fishColors.checkMark, 26);
  }, (1 - flight) * -2.4);
};

/** The fish that swims in, eats the last error bite by bite, and turns it into a check mark. */
export const drawFish: DrawPart = (context, { seconds, language, texts }) => {
  const pose = getFishPose(seconds);
  drawRoom(context, seconds);
  drawMorningEngineer(context, seconds);
  drawLastError(context, texts.oneError, countBites(seconds));
  drawCrumbs(context, seconds);
  drawWaterBubbles(context, seconds, pose);
  drawSwimFish(context, pose.x, pose.y, FISH_SCALE, pose.options);
  drawCheckMark(context, seconds, pose.x);
  drawBubble(context, {
    text: texts.fishFixed,
    x: 560,
    y: 440,
    size: 88,
    background: fishColors.bubble,
    color: fishColors.bubbleText,
    amount: progress(seconds, fishSpeaks, fishSpeaks + 0.25),
    side: 'right',
  });
  drawBubble(context, {
    text: texts.who,
    ...(language === 'en' ? { x: 400, y: 960, size: 68 } : { x: 470, y: 930, size: 72 }),
    background: fishColors.engineerBubble,
    color: fishColors.engineerBubbleText,
    amount: progress(seconds, engineerAsks, engineerAsks + 0.25),
    side: 'right',
  });
};
