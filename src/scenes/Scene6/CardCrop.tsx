import type { CSSProperties, FC } from 'react';
import { Img } from 'remotion';

/** Both card screenshots are this wide. */
const CARD_WIDTH = 840;

/** Enlarges the cards so their body text reads at about 30 px. */
const CARD_SCALE = 1.1;

/** A region of a card screenshot, in the screenshot's own pixels. */
export type Crop = {
  readonly src: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
};

export const cropHeight = (crop: Crop): number => Math.round(crop.height * CARD_SCALE);
export const cropWidth = (crop: Crop): number => Math.round(crop.width * CARD_SCALE);

/** Shows one region of a card and hides the rest of the screenshot. */
export const CardCrop: FC<{
  readonly name: string;
  readonly crop: Crop;
  readonly style?: CSSProperties;
}> = ({ name, crop, style }) => (
  <div
    style={{
      position: 'absolute',
      width: cropWidth(crop),
      height: cropHeight(crop),
      overflow: 'hidden',
      ...style,
    }}
  >
    <Img
      name={name}
      src={crop.src}
      style={{
        position: 'absolute',
        left: -crop.x * CARD_SCALE,
        top: -crop.y * CARD_SCALE,
        width: CARD_WIDTH * CARD_SCALE,
        maxWidth: 'none',
      }}
    />
  </div>
);
