import { fillFrame } from './draw';
import { dawnColors } from './palette';
import type { DrawPart } from './part';

/** The quiet morning with one error left. So far it shows only the plain light color of the morning. */
export const drawDawn: DrawPart = (context) => {
  fillFrame(context, dawnColors.backgroundBottom);
};
