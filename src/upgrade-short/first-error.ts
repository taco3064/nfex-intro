import { fillFrame } from './draw';
import { nightColors } from './palette';
import type { DrawPart } from './part';

/** The first error at night. So far it shows only the plain color of the dark room. */
export const drawFirstError: DrawPart = (context) => {
  fillFrame(context, nightColors.background);
};
