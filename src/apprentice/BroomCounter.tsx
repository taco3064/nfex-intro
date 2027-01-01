import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { Words } from '../install/Words';
import type { ApprenticeTexts } from './copy';
import { getBroomCount } from './counter';
import { apprenticeColors } from './palette';
import { counterPlate } from './text-layout';
import { isShown } from './text-motion';
import { apprenticeCounter } from './timing';

/** How many brooms there are, at the top right. Each number comes one frame before its pose of the clay picture, and the plate grows to the left. */
export const BroomCounter: FC<{ readonly texts: ApprenticeTexts }> = ({ texts }) => {
  const frame = useCurrentFrame();
  if (!isShown(frame, apprenticeCounter)) {
    return null;
  }
  const { right, y, size, unitSize } = apprenticeCounter;
  const { height, radius, paddingX, gap, baseline } = counterPlate;
  const { plate, text } = apprenticeColors.counter;
  const { count, unit } = getBroomCount(frame);

  return (
    <div
      style={{
        position: 'absolute',
        right,
        top: y,
        display: 'flex',
        alignItems: 'baseline',
        height,
        padding: `0 ${paddingX}px`,
        borderRadius: radius,
        backgroundColor: plate,
      }}
    >
      {/* An empty box has its baseline at its bottom edge, so this one holds that of the words at its height. */}
      <div style={{ height: baseline }} />
      <Words text={String(count)} size={size} color={text} />
      <div style={{ marginLeft: gap }}>
        <Words text={texts[unit]} size={unitSize} color={text} />
      </div>
    </div>
  );
};
