import { drawGlow, fillFrame, fillPath, getFont, HEIGHT, placeAt, WIDTH } from './draw';
import type { Context } from './draw';
import { drawDesk, drawEngineer, drawLaptop } from './engineer';
import type { EngineerOptions } from './engineer';
import { nightColors } from './palette';

/** The back wall of the dark room. The ceiling, the side walls and the floor run from its corners to the viewer. */
export const BACK_WALL = { left: 230, top: 470, right: 850, bottom: 1130 } as const;

/** Where the side walls meet the floor at the left and right edges of the frame. */
export const FLOOR_EDGE = 1560;

/** The dark room, with a red light in it that is `alarm` opaque. */
export const drawRoom = (context: Context, alarm: number): void => {
  const { left, top, right, bottom } = BACK_WALL;
  // The walls only touch each other, so without this the frame would be see-through along their edges.
  fillFrame(context, nightColors.background);
  fillPath(context, `M0 0H${WIDTH}L${right} ${top}H${left}Z`, nightColors.ceiling);
  fillPath(context, `M0 0L${left} ${top}V${bottom}L0 ${FLOOR_EDGE}Z`, nightColors.leftWall);
  fillPath(context, `M${WIDTH} 0L${right} ${top}V${bottom}L${WIDTH} ${FLOOR_EDGE}Z`, nightColors.rightWall);
  fillPath(context, `M${left} ${top}H${right}V${bottom}H${left}Z`, nightColors.backWall);
  fillPath(context, `M0 ${FLOOR_EDGE}L${left} ${bottom}H${right}L${WIDTH} ${FLOOR_EDGE}V${HEIGHT}H0Z`, nightColors.floor);
  if (alarm > 0) {
    drawGlow(context, 540, 780, 1100, nightColors.alarm, alarm);
  }
};

/** The engineer at the desk in the light of the laptop, with the middle of the face at `y`. */
export const drawNightEngineer = (
  context: Context,
  options: Omit<EngineerOptions, 'night'>,
  y: number,
  scale: number,
): void => {
  drawGlow(context, 540, y + 60, 560, nightColors.screenGlow, 0.34);
  placeAt(context, 540, y, scale, () => drawEngineer(context, { ...options, night: true }));
  drawDesk(context, y + 330, nightColors.desk, nightColors.deskEdge);
  drawLaptop(context, y + 150, nightColors.laptop, nightColors.laptopLogo);
};

/** How wide a text is in the film's heaviest weight, to size the dark area behind it. */
export const getTextWidth = (context: Context, text: string, size: number): number => {
  context.save();
  context.font = getFont(size);
  const { width } = context.measureText(text);
  context.restore();
  return width;
};
