import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import { easings } from '../theme';
import { Heading } from './Heading';
import { go } from './motion';
import { Order, recordings } from './Order';
import type { MenuPartProps } from './props';
import { Phone } from './Phone';
import type { Tap } from './Phone';

/** The recorded order plays a little faster than it was filmed. */
const GUEST_SPEED = 1.15;

/**
 * The tap on screen at a frame of the part. Its marker comes down from 7 to 1 recorded frames
 * before the tap, and lifts off from 1 to 5 frames after it.
 */
const findTap = (language: Language, frame: number): Tap | undefined => recordings[language].taps
  .map(({ frame: tapFrame, x, y }) => {
    const down = go(frame, (tapFrame - 7) / GUEST_SPEED, 6 / GUEST_SPEED, easings.enter);
    const up = go(frame, (tapFrame + 1) / GUEST_SPEED, 4 / GUEST_SPEED, easings.exit);
    return { x, y, progress: down * (1 - up) };
  })
  .find(({ progress }) => progress > 0);

/** Part 6. A guest opens the ordering page on a phone, picks dishes and sends the order. */
export const GuestPart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  // The English heading takes two lines, so its phone stands lower and is a little smaller.
  const { top, width } = language === 'en' ? { top: 495, width: 590 } : { top: 430, width: 620 };
  return (
    <>
      <Heading language={language} text={texts.guest} />
      <Phone top={top + (1 - go(frame, 0, 16)) * 200} width={width} tap={findTap(language, frame)}>
        <Order language={language} rate={GUEST_SPEED} />
      </Phone>
    </>
  );
};
