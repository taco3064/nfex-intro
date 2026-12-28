import { fillEllipse, fillPath, placeAt, strokeLine, withAlpha } from './draw';
import type { Context, Point } from './draw';
import { fishColors } from './palette';

export type SwimFishOptions = {
  /** 1 faces right and -1 left. The values between are a turn, where the fish looks narrow. */
  readonly direction?: number;
  /** How far the nose points down, in radians. */
  readonly rotation?: number;
  /** Where the swimming wave is, in radians. The fish swims while it grows. */
  readonly phase?: number;
  /** How far the body bends: 0 is stiff, 1 is swimming fast. */
  readonly bend?: number;
  /** How far the mouth is open, from 0 to 1. */
  readonly mouthOpen?: number;
  /** How full the cheeks are, from 0 to 1. */
  readonly fullCheeks?: number;
  /** How far the eyelid is down, from 0 to 1. */
  readonly eyelid?: number;
  /** Closes the eye to a happy arc. */
  readonly isHappy?: boolean;
  /** Where the eye looks: 1 is ahead and down, -1 is back and up. */
  readonly lookX?: number;
  readonly lookY?: number;
  /** The size of the eye: 1 is normal. The pupil shrinks as the eye grows. */
  readonly eyeSize?: number;
  /** Makes the fish longer and flatter, or with a negative value shorter and taller. */
  readonly squash?: number;
  /** How far the side fin is lifted, in radians. */
  readonly finFlap?: number;
};

/**
 * The bent middle line of the fish. `along` is a place on it, from 0 at the nose to 1 at the tail.
 * `side` is a distance from it in half body heights: -1 is the back, 1 is the belly.
 */
type Spine = {
  readonly getPoint: (along: number) => Point;
  readonly getAngle: (along: number) => number;
  readonly getEdge: (along: number, side: number) => Point;
};

const createSpine = (phase: number, bend: number, fullCheeks: number): Spine => {
  // The wave runs towards the tail and grows on its way, while the head sways a little against it.
  const getPoint = (along: number): Point => [
    232 - along * 420,
    bend * (46 * along ** 1.5 * Math.sin(phase - along * 2.7) - 7 * Math.sin(phase)),
  ];
  const getAngle = (along: number): number => {
    const [x, y] = getPoint(along);
    const [nextX, nextY] = getPoint(along + 0.02);
    return Math.atan2(y - nextY, x - nextX);
  };
  const getHalfHeight = (along: number): number => {
    const cheeks = 1 + fullCheeks * 0.36 * Math.exp(-(((along - 0.2) / 0.13) ** 2));
    return 116 * Math.sin(Math.PI * (0.13 + 0.82 * along)) ** 0.8 * cheeks;
  };
  const getEdge = (along: number, side: number): Point => {
    const [x, y] = getPoint(along);
    const angle = getAngle(along);
    const distance = getHalfHeight(along) * side;
    return [x - Math.sin(angle) * distance, y + Math.cos(angle) * distance];
  };
  return { getPoint, getAngle, getEdge };
};

/** Points along the spine at a distance from it that may change on the way. */
const getEdgeLine = (spine: Spine, from: number, to: number, getSide: (along: number) => number): Point[] =>
  Array.from({ length: 13 }, (_, index) => {
    const along = from + (to - from) * index / 12;
    return spine.getEdge(along, getSide(along));
  });

/** Continues the path with a straight line to the first point and a smooth curve along the others. */
const addCurve = (path: Path2D, points: readonly Point[]): void => {
  path.lineTo(...points[0]);
  for (let index = 1; index < points.length - 1; index++) {
    const [x, y] = points[index];
    const [nextX, nextY] = points[index + 1];
    path.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
  }
  path.lineTo(...points[points.length - 1]);
};

const turnAround = ([x, y]: Point, [centerX, centerY]: Point, angle: number): Point => {
  const [dx, dy] = [x - centerX, y - centerY];
  return [
    centerX + dx * Math.cos(angle) - dy * Math.sin(angle),
    centerY + dx * Math.sin(angle) + dy * Math.cos(angle),
  ];
};

/** The points of both jaws. The jaws turn around the corner of the mouth. */
type Jaws = {
  readonly corner: Point;
  readonly upperLip: Point;
  readonly nose: Point;
  readonly lowerLip: Point;
  readonly chin: Point;
  readonly throat: Point;
  readonly upperAngle: number;
};

const createJaws = (spine: Spine, mouthOpen: number, fullCheeks: number): Jaws => {
  const [, headY] = spine.getPoint(0.05);
  const corner: Point = [142 - fullCheeks * 8, headY + 26];
  const upperAngle = -mouthOpen * 0.42;
  const lowerAngle = mouthOpen * 0.8;
  return {
    corner,
    upperLip: turnAround([246, headY + 8], corner, upperAngle),
    nose: turnAround([252, headY - 26], corner, upperAngle * 0.8),
    lowerLip: turnAround([232, headY + 20], corner, lowerAngle),
    chin: turnAround([226, headY + 58], corner, lowerAngle * 0.9),
    throat: turnAround([170, headY + 92 + fullCheeks * 26], corner, lowerAngle * 0.35),
    upperAngle,
  };
};

/** The outline: along the back to the nose, into the mouth and out again, and along the belly to the tail. */
const createBody = (spine: Spine, jaws: Jaws, mouthOpen: number): Path2D => {
  const { corner, upperLip, nose, lowerLip, chin, throat } = jaws;
  const lipCurve = 1 - mouthOpen;
  const body = new Path2D();
  addCurve(body, getEdgeLine(spine, 1, 0.12, () => -1));
  body.quadraticCurveTo(...nose, ...upperLip);
  body.quadraticCurveTo(
    (upperLip[0] + corner[0]) / 2,
    (upperLip[1] + corner[1]) / 2 + lipCurve * 7,
    ...corner,
  );
  body.quadraticCurveTo(
    (lowerLip[0] + corner[0]) / 2,
    (lowerLip[1] + corner[1]) / 2 + lipCurve * 9,
    ...lowerLip,
  );
  body.quadraticCurveTo(...chin, ...throat);
  addCurve(body, getEdgeLine(spine, 0.34, 1, () => 1));
  body.closePath();
  return body;
};

/** Everything below the line between back and belly. It is larger than the body and must be clipped to it. */
const createBelly = (spine: Spine, { corner, lowerLip }: Jaws): Path2D => {
  const belly = new Path2D();
  belly.moveTo(...corner);
  addCurve(belly, getEdgeLine(spine, 0.3, 1, along => 0.12 + 0.5 * along ** 2));
  belly.lineTo(-300, 300);
  belly.lineTo(300, 300);
  belly.lineTo(...lowerLip);
  belly.closePath();
  return belly;
};

/** The colored lower jaw. It is larger than the body and must be clipped to it. */
const createCheek = ({ corner, lowerLip, chin, throat }: Jaws): Path2D => {
  const cheek = new Path2D();
  cheek.moveTo(...corner);
  cheek.lineTo(...lowerLip);
  cheek.lineTo(chin[0] + 40, chin[1] + 10);
  cheek.lineTo(...throat);
  cheek.quadraticCurveTo(128, corner[1] + 52, ...corner);
  return cheek;
};

type Fins = { readonly tail: Path2D; readonly back: Path2D; readonly lower: Path2D; readonly side: Path2D };

/** The tail and the fins. Each hangs on the bent spine and swings with its own delay behind the wave. */
const createFins = (spine: Spine, phase: number, bend: number, finFlap: number): Fins => {
  const attach = (shape: string, along: number, side: number, swing: number): Path2D => {
    const degrees = (spine.getAngle(along) + swing) * 180 / Math.PI;
    const fin = new Path2D();
    fin.addPath(new Path2D(shape), new DOMMatrix().translate(...spine.getEdge(along, side)).rotate(degrees));
    return fin;
  };
  return {
    tail: attach(
      'M26 -20C-30 -34 -62 -76 -88 -122L-134 -88C-122 -50 -104 -24 -84 -2C-108 22 -122 46 -126 78L-88 106'
      + 'C-60 62 -28 30 26 20Z',
      1,
      0,
      0.55 * bend * Math.sin(phase - 3.5),
    ),
    back: attach(
      'M74 26C52 -40 14 -92 -30 -122L-86 -92C-62 -62 -62 -26 -92 34Z',
      0.46,
      -0.9,
      0.13 * bend * Math.sin(phase - 2.2) - 0.04,
    ),
    lower: attach(
      'M40 -16C14 30 -16 58 -58 74L-74 44C-52 24 -46 6 -44 -16Z',
      0.72,
      0.92,
      0.2 * bend * Math.sin(phase - 3),
    ),
    side: attach(
      'M22 -14C6 36 -34 74 -92 84C-102 60 -78 14 -40 -14Z',
      0.44,
      0.34,
      0.3 + 0.34 * Math.sin(phase + 0.8) * (0.4 + bend * 0.6) - finFlap,
    ),
  };
};

/** The inside of the open mouth with the tongue and its part of the white outline. The body is painted over its edge. */
const drawInsideOfMouth = (context: Context, { corner, upperLip, lowerLip }: Jaws, mouthOpen: number): void => {
  const mouth = new Path2D();
  mouth.moveTo(...corner);
  mouth.lineTo(...upperLip);
  mouth.quadraticCurveTo(corner[0] + 60, corner[1], ...lowerLip);
  mouth.closePath();
  context.stroke(mouth);
  fillPath(context, mouth, fishColors.mouth);
  context.save();
  context.clip(mouth);
  fillEllipse(context, corner[0] + 44, corner[1] + 26 + mouthOpen * 16, 40, 20, fishColors.tongue);
  context.restore();
};

const drawTeeth = (context: Context, { corner, upperLip, upperAngle }: Jaws): void => {
  for (const amount of [0.45, 0.72]) {
    const x = corner[0] + (upperLip[0] - corner[0]) * amount;
    const y = corner[1] + (upperLip[1] - corner[1]) * amount;
    placeAt(context, x, y, 1, () => fillPath(context, 'M-10 -3H12L2 19Z', fishColors.tooth), upperAngle);
  }
};

type EyeOptions = Required<Pick<SwimFishOptions, 'eyelid' | 'isHappy' | 'lookX' | 'lookY' | 'eyeSize'>>;

const drawEye = (context: Context, [x, y]: Point, { eyelid, isHappy, lookX, lookY, eyeSize }: EyeOptions): void => {
  if (isHappy) {
    strokeLine(
      context,
      [[x - 28, y + 10], [x - 15, y - 10], [x, y - 16], [x + 15, y - 10], [x + 28, y + 10]],
      fishColors.eye,
      11,
    );
    return;
  }
  const radius = 33 * eyeSize;
  const pupil = 17 / Math.sqrt(eyeSize);
  const [pupilX, pupilY] = [x + lookX * 13, y + lookY * 13];
  fillEllipse(context, x, y, radius, radius * (1 - 0.25 * eyelid), fishColors.eye);
  fillEllipse(context, pupilX, pupilY, pupil, pupil, fishColors.pupil);
  fillEllipse(context, pupilX + 6, pupilY - 7, 5, 5, fishColors.eye);
  if (eyelid > 0.02) {
    context.save();
    context.beginPath();
    context.arc(x, y, radius + 2, 0, Math.PI * 2);
    context.clip();
    context.translate(x, y);
    context.rotate(0.18);
    context.fillStyle = fishColors.back;
    context.fillRect(-radius - 6, -radius * 2.2, radius * 2 + 12, radius * 1.2 + radius * 2 * eyelid);
    context.restore();
  }
};

/**
 * The Nibfin fish as a character: a spine that bends in a wave, with a tail, fins, jaws, cheeks and an
 * eye that move on their own. At scale 1 it is about 560 px long. Facing right, its mouth is about
 * 235 px to the right of `x`.
 */
export const drawSwimFish = (context: Context, x: number, y: number, scale: number, {
  direction = 1,
  rotation = 0,
  phase = 0,
  bend = 1,
  mouthOpen = 0,
  fullCheeks = 0,
  eyelid = 0,
  isHappy = false,
  lookX = 0,
  lookY = 0,
  eyeSize = 1,
  squash = 0,
  finFlap = 0,
}: SwimFishOptions = {}): void => {
  const spine = createSpine(phase, bend, fullCheeks);
  const jaws = createJaws(spine, mouthOpen, fullCheeks);
  const body = createBody(spine, jaws, mouthOpen);
  const fins = createFins(spine, phase, bend, finFlap);

  placeAt(context, x, y, scale, () => {
    context.scale(direction * (1 + squash), 1 - squash);

    // The white outline lies behind all parts, so that it only shows around the whole fish.
    context.lineJoin = 'round';
    context.lineWidth = 18;
    context.strokeStyle = fishColors.outline;
    for (const part of [fins.tail, fins.back, fins.lower, body, fins.side]) {
      context.stroke(part);
    }
    if (mouthOpen > 0.03) {
      drawInsideOfMouth(context, jaws, mouthOpen);
    }

    fillPath(context, fins.tail, fishColors.back);
    fillPath(context, fins.back, fishColors.back);
    fillPath(context, fins.lower, fishColors.cheek);
    fillPath(context, body, fishColors.back);
    context.save();
    context.clip(body);
    fillPath(context, createBelly(spine, jaws), fishColors.belly);
    fillPath(context, createCheek(jaws), fishColors.cheek);
    if (fullCheeks > 0.05) {
      withAlpha(context, fullCheeks * 0.7, () => {
        fillEllipse(context, 128, jaws.corner[1] + 22, 30, 20, fishColors.blush);
      });
    }
    context.restore();

    if (mouthOpen > 0.12) {
      drawTeeth(context, jaws);
    }
    if (mouthOpen <= 0.03) {
      const [cornerX, cornerY] = jaws.corner;
      strokeLine(context, [[cornerX, cornerY], [cornerX - 9, cornerY - 10]], fishColors.back, 7);
    }

    fillPath(context, fins.side, fishColors.fin);
    context.lineJoin = 'round';
    context.lineWidth = 5;
    context.strokeStyle = fishColors.finEdge;
    context.stroke(fins.side);

    drawEye(context, spine.getEdge(0.21, -0.36), { eyelid, isHappy, lookX, lookY, eyeSize });
  }, rotation * direction);
};
