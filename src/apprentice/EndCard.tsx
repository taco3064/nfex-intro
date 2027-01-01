import type { FC } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import logo from '../../assets/logo.png';
import { Words } from '../install/Words';
import type { ApprenticeTexts } from './copy';
import { apprenticeColors } from './palette';
import { endNamePlate, endTitlePlate } from './text-layout';
import { getEndOpacity, isShown } from './text-motion';
import { apprenticeEnd } from './timing';

/** The last spoken line in writing, and below it the logo, the name and the website address, up to the last frame of the film. */
export const EndCard: FC<{ readonly texts: ApprenticeTexts }> = ({ texts }) => {
  const frame = useCurrentFrame();
  if (!isShown(frame, apprenticeEnd)) {
    return null;
  }
  const { top, title, name, address, logoSize } = apprenticeEnd;
  const { endTitle, endName } = apprenticeColors;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: endNamePlate.distance,
        opacity: getEndOpacity(frame),
      }}
    >
      <div
        style={{
          padding: `${endTitlePlate.paddingY}px ${endTitlePlate.paddingX}px`,
          borderRadius: endTitlePlate.radius,
          backgroundColor: endTitle.plate,
        }}
      >
        <Words text={texts[title.text]} size={title.size} color={endTitle.text} lineHeight={endTitlePlate.lineHeight} />
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: endNamePlate.gap,
          padding: `${endNamePlate.paddingY}px ${endNamePlate.paddingRight}px ${endNamePlate.paddingY}px ${endNamePlate.paddingLeft}px`,
          borderRadius: endNamePlate.radius,
          backgroundColor: endName.plate,
        }}
      >
        <Img src={logo} style={{ width: logoSize, height: logoSize }} />
        <Words text={texts[name.text]} size={name.size} color={endName.name} />
        <Words text={texts[address.text]} size={address.size} color={endName.address} />
      </div>
    </div>
  );
};
