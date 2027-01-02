import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { TITLE_LINE_HEIGHT, Words } from '../install/Words';
import type { ApprenticeTexts } from './copy';
import { apprenticeColors, titleColors } from './palette';
import { titlePlate } from './text-layout';
import { getTitleScale, isShown } from './text-motion';
import { apprenticeTitleStyles, apprenticeTitleTimings } from './timing';

/** The title of the shot, at the top left, with its number in a badge if it has one. It grows from the middle of its left edge and then stands still. */
export const Titles: FC<{ readonly texts: ApprenticeTexts }> = ({ texts }) => {
  const frame = useCurrentFrame();
  const title = apprenticeTitleTimings.find(time => isShown(frame, time));
  if (!title) {
    return null;
  }
  const { size, x, y, height, radius, badge } = apprenticeTitleStyles[title.style];
  const { plate, text } = titleColors[title.style];

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        display: 'flex',
        alignItems: 'center',
        gap: titlePlate.gap,
        boxSizing: 'border-box',
        width: 'max-content',
        height,
        paddingLeft: title.mark ? titlePlate.badgeLeft : titlePlate.plainLeft,
        paddingRight: titlePlate.paddingRight,
        borderRadius: radius,
        backgroundColor: plate,
        transform: `scale(${getTitleScale(frame, title)})`,
        transformOrigin: '0 50%',
      }}
    >
      {title.mark && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: badge,
            height: badge,
            borderRadius: '50%',
            backgroundColor: apprenticeColors.badge,
          }}
        >
          <Words text={texts[title.mark]} size={size} color={plate} />
        </div>
      )}
      <Words text={texts[title.text]} size={size} color={text} lineHeight={TITLE_LINE_HEIGHT} />
    </div>
  );
};
