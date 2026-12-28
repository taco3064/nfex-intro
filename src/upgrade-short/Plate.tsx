import type { FC } from 'react';
import { plateColors } from './palette';
import type { TextMotion } from './text-motion';
import type { UpgradeTextStyle } from './timing';
import { plateFont } from './use-fonts';

type PlateProps = {
  /** The words. A line breaks only where they have a line break. */
  readonly text: string;
  readonly style: UpgradeTextStyle;
  /** The center of the plate in pixels, x and then y. */
  readonly center: readonly [x: number, y: number];
  /** The font size in pixels. */
  readonly size: number;
  /** The rotation in degrees. */
  readonly rotate: number;
  readonly motion: TextMotion;
};

/** One text of the film on its colored plate, as wide as its words. */
export const Plate: FC<PlateProps> = ({ text, style, center: [x, y], size, rotate, motion }) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: 'max-content',
      padding: '0.16em 0.42em 0.2em',
      borderRadius: '0.32em',
      backgroundColor: plateColors[style].plate,
      color: plateColors[style].text,
      fontFamily: plateFont.family,
      fontWeight: plateFont.weight,
      fontSize: size,
      lineHeight: 1.16,
      textAlign: 'center',
      whiteSpace: 'pre',
      opacity: motion.opacity,
      transform: `translate(-50%, -50%) translate(${motion.x}px, ${motion.y}px) rotate(${rotate}deg) scale(${motion.scale})`,
    }}
  >
    {text}
  </div>
);
