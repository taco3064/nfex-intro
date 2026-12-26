import type { FC } from 'react';
import { Img, useCurrentFrame } from 'remotion';
import logo from '../../assets/logo.png';
import { colors, fonts } from '../theme';
import { getMenuEndTiming } from './endTiming';
import { column, COLUMN_CENTER } from './layout';
import { go, rise } from './motion';
import type { MenuPartProps } from './props';

const LOGO_SIZE = 300;

/**
 * Part 8. The Nibfin logo and the website address. The logo comes in with the part's sentence,
 * then the line, then the address, which stands complete for 2 seconds before the film ends.
 */
export const EndPart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const timing = getMenuEndTiming(language);
  const appearance = go(frame, timing.logo.start, timing.logo.duration);
  return (
    <>
      <Img
        src={logo}
        style={{
          position: 'absolute',
          left: COLUMN_CENTER - LOGO_SIZE / 2,
          top: 500,
          width: LOGO_SIZE,
          height: LOGO_SIZE,
          opacity: Math.min(1, appearance * 2),
          transform: `scale(${0.8 + 0.2 * appearance})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: column.left,
          width: column.width,
          top: 850,
          textAlign: 'center',
          fontFamily: fonts.heading,
          fontSize: 84,
          fontWeight: 700,
          color: colors.text,
          ...rise(go(frame, timing.built.start, timing.built.duration), 40),
        }}
      >
        {texts.built}
      </div>
      <div
        style={{
          position: 'absolute',
          left: column.left,
          width: column.width,
          top: 975,
          textAlign: 'center',
          fontSize: 72,
          fontWeight: 700,
          color: colors.accent,
          ...rise(go(frame, timing.address.start, timing.address.duration), 40),
        }}
      >
        nibfin.com
      </div>
    </>
  );
};
