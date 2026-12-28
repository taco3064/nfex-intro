import { fonts, frames } from '../theme';
import { pop } from './motion';
import { sharedColors } from './palette';

/** The size of the canvas. All coordinates of the film are pixels of this frame. */
export const { width: WIDTH, height: HEIGHT } = frames.vertical;

export type Context = CanvasRenderingContext2D;

export type Point = readonly [x: number, y: number];

/** The weights the film draws text in. The font of each must be loaded before the first frame is painted. */
export const FONT_WEIGHTS = [900, 700, 500] as const;

type FontWeight = typeof FONT_WEIGHTS[number];

export const getFont = (size: number, weight: FontWeight = 900): string => `${weight} ${size}px ${fonts.heading}`;

export const fillFrame = (context: Context, color: string): void => {
  context.fillStyle = color;
  context.fillRect(0, 0, WIDTH, HEIGHT);
};

export const fillRoundRect = (
  context: Context,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  color: string,
): void => {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fillStyle = color;
  context.fill();
};

/** Fills a shape given as SVG path data or as a finished path. */
export const fillPath = (context: Context, path: string | Path2D, color: string): void => {
  context.fillStyle = color;
  context.fill(typeof path === 'string' ? new Path2D(path) : path);
};

export const fillEllipse = (
  context: Context,
  x: number,
  y: number,
  radiusX: number,
  radiusY: number,
  color: string,
): void => {
  context.beginPath();
  context.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  context.fillStyle = color;
  context.fill();
};

/** Draws a line with round ends and corners through all points. */
export const strokeLine = (context: Context, points: readonly Point[], color: string, width: number): void => {
  context.beginPath();
  for (const [x, y] of points) {
    context.lineTo(x, y);
  }
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke();
};

/** Paints with everything `alpha` times as opaque as it would be. */
export const withAlpha = (context: Context, alpha: number, paint: () => void): void => {
  context.save();
  context.globalAlpha *= alpha;
  paint();
  context.restore();
};

/** Paints with the origin at a point, scaled and turned around it. */
export const placeAt = (context: Context, x: number, y: number, scale: number, paint: () => void, rotation = 0): void => {
  context.save();
  context.translate(x, y);
  context.rotate(rotation);
  context.scale(scale, scale);
  paint();
  context.restore();
};

/** A round light that fades from its middle to nothing at its radius. */
export const drawGlow = (context: Context, x: number, y: number, radius: number, color: string, alpha = 1): void => {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, sharedColors.transparent);
  withAlpha(context, alpha, () => {
    context.fillStyle = gradient;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  });
};

type TextOptions = {
  readonly align?: 'left' | 'center' | 'right';
  readonly weight?: FontWeight;
  /** The widest the text may be, in px. A wider text gets a smaller size. */
  readonly max?: number;
  /** How far the text shines in its own color, in px. */
  readonly glow?: number;
};

/** Draws one line of text, centered on `y`. */
export const drawText = (
  context: Context,
  text: string,
  x: number,
  y: number,
  size: number,
  color: string,
  { align = 'center', weight = 900, max = 860, glow = 0 }: TextOptions = {},
): void => {
  context.save();
  context.font = getFont(size, weight);
  const { width } = context.measureText(text);
  if (width > max) {
    context.font = getFont(size * max / width, weight);
  }
  context.textAlign = align;
  context.textBaseline = 'middle';
  if (glow > 0) {
    context.shadowColor = color;
    context.shadowBlur = glow;
  }
  context.fillStyle = color;
  context.fillText(text, x, y);
  context.restore();
};

type BubbleOptions = {
  /** The text, with a line break between its lines. */
  readonly text: string;
  /** The bottom corner on the speaker's side. The bubble grows out of it. */
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly background: string;
  readonly color: string;
  /** How far the bubble has come in, from 0 to 1. */
  readonly amount: number;
  /** The side the speaker is on, where the tail points. */
  readonly side: 'left' | 'right';
};

/** A speech bubble that pops up and fits its text. */
export const drawBubble = (
  context: Context,
  { text, x, y, size, background, color, amount, side }: BubbleOptions,
): void => {
  if (amount <= 0) {
    return;
  }
  const lines = text.split('\n');
  context.save();
  context.font = getFont(size);
  const width = Math.max(...lines.map(line => context.measureText(line).width)) + size * 1.3;
  context.restore();
  const height = lines.length * size * 1.25 + size * 0.75;
  const isLeft = side === 'left';
  placeAt(context, x, y, pop(amount), () => {
    const left = isLeft ? 0 : -width;
    fillRoundRect(context, left, -height, width, height, size * 0.55, background);
    const tail = isLeft ? size * 0.9 : -size * 0.9;
    context.beginPath();
    context.moveTo(tail - 22, -4);
    context.lineTo(tail + 22, -4);
    context.lineTo(tail + (isLeft ? -34 : 34), 44);
    context.fill();
    lines.forEach((line, index) => {
      drawText(context, line, left + width / 2, -height + size * 0.375 + size * 1.25 * (index + 0.5) + 2, size, color);
    });
  });
};
