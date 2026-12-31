import type { FC } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import logo from '../../assets/logo.png';
import type { InstallTexts } from './copy';
import { installColors } from './palette';
import { getMotionStyle, getRiseMotion } from './text-motion';
import { installEnd, installTextSizes } from './timing';
import { Words } from './Words';

/** The logo, the name and the website address, up to the last frame of the film. */
export const EndCard: FC<{ readonly texts: InstallTexts }> = ({ texts }) => {
  const motion = getRiseMotion(useCurrentFrame(), installEnd);
  if (!motion) {
    return null;
  }
  const { plate, logo: { x, y, size }, name, address } = installEnd;

  return (
    <div style={{ position: 'absolute', inset: 0, ...getMotionStyle(motion) }}>
      <div
        style={{
          position: 'absolute',
          left: plate.x,
          top: plate.y,
          width: plate.width,
          height: plate.height,
          borderRadius: plate.radius,
          backgroundColor: installColors.end.plate,
        }}
      />
      <Img src={logo} style={{ position: 'absolute', left: x, top: y, width: size, height: size }} />
      <div style={{ position: 'absolute', left: name.x, top: name.y }}>
        <Words text={texts[name.text]} size={installTextSizes[name.style]} color={installColors.end.name} />
      </div>
      <div style={{ position: 'absolute', left: address.x, top: address.y }}>
        <Words text={texts[address.text]} size={installTextSizes[address.style]} color={installColors.end.address} />
      </div>
    </div>
  );
};
