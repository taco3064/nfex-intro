import { fillFrame } from './draw';
import { dawnColors } from './palette';
import type { DrawPart } from './part';

/** The fish that eats the last error. So far it shows only the plain light color of the morning. */
export const drawFish: DrawPart = (context) => {
  fillFrame(context, dawnColors.backgroundBottom);
};
