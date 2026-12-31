import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { WIDTH } from '../storyboard';
import type { InstallTexts } from './copy';
import { installColors } from './palette';
import { getMotionStyle, getRiseMotion } from './text-motion';
import { INSTALL_HAND_DISTANCE, installHandTimings, installTextSizes } from './timing';
import { TITLE_LINE_HEIGHT, Words } from './Words';

/** The six labels beside the clay badges of the vitruvian shot, one after the other. */
export const HandLabels: FC<{ readonly texts: InstallTexts }> = ({ texts }) => {
  const frame = useCurrentFrame();

  return (
    <>
      {installHandTimings.map((hand) => {
        const motion = getRiseMotion(frame, hand);
        const size = installTextSizes[hand.style];
        return motion && (
          <div
            key={hand.text}
            style={{
              position: 'absolute',
              ...(hand.side === 'left'
                ? { right: WIDTH - hand.x + INSTALL_HAND_DISTANCE }
                : { left: hand.x + INSTALL_HAND_DISTANCE }),
              // The words are one line, centered on the badge's height.
              top: hand.y - size * TITLE_LINE_HEIGHT / 2,
              ...getMotionStyle(motion),
            }}
          >
            <Words text={texts[hand.text]} size={size} color={installColors.hand} lineHeight={TITLE_LINE_HEIGHT} />
          </div>
        );
      })}
    </>
  );
};
