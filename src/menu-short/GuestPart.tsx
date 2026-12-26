import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { findTap, getGuestStart, getPhoneProgress, GUEST_SPEED } from './guest';
import { Heading } from './Heading';
import { rise } from './motion';
import { Order } from './Order';
import type { MenuPartProps } from './props';
import { Phone } from './Phone';

/**
 * Part 6. A guest opens the ordering page on a phone, picks dishes and sends the order. The heading
 * introduces the part; the phone comes in and its recording starts when the sentence does.
 */
export const GuestPart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  // The English heading takes two lines, so its phone stands lower and is a little smaller.
  const { top, width } = language === 'en' ? { top: 495, width: 590 } : { top: 430, width: 620 };
  return (
    <>
      <Heading language={language} text={texts.guest} />
      <Phone
        top={top}
        width={width}
        tap={findTap(language, frame)}
        style={rise(getPhoneProgress(language, frame), 200)}
      >
        <Order language={language} start={getGuestStart(language)} rate={GUEST_SPEED} />
      </Phone>
    </>
  );
};
