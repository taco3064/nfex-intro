import { fillFrame } from './draw';
import { nightColors } from './palette';
import type { DrawPart } from './part';

/** The conversation with the AI while the errors grow. So far it shows only the plain color of the dark room. */
export const drawChat: DrawPart = (context) => {
  fillFrame(context, nightColors.background);
};
