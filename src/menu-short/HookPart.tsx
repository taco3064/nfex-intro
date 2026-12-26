import type { FC } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { easings } from '../theme';
import { Heading, Note } from './Heading';
import { HOOK_PHONE } from './hook-timing';
import { MenuPicture } from './MenuPicture';
import { go } from './motion';
import { Order } from './Order';
import { shadows } from './palette';
import type { MenuPartProps } from './props';
import { Phone } from './Phone';

/** How far the menu picture drifts up. */
const DRIFT = 58;

/** How long the drift takes. Then the picture stands still until the part ends. */
const DRIFT_FRAMES = 97;

/** The recording stops here, before its first dish is selected: this part only shows the finished page. */
const LAST_RECORDED_FRAME = 32;

/**
 * Part 1. The menu picture starts big enough to read at first sight, then steps back behind the
 * ordering page it becomes. The heading is complete on the first frame, because it came in before it.
 */
export const HookPart: FC<MenuPartProps> = ({ language, texts }) => {
  const frame = useCurrentFrame();
  const away = go(frame, 12, 20, easings.move);
  const drift = go(frame, 0, DRIFT_FRAMES, easings.move);
  const phone = go(frame, HOOK_PHONE.start, HOOK_PHONE.duration);
  return (
    <>
      <MenuPicture
        language={language}
        style={{
          position: 'absolute',
          width: 1500,
          left: interpolate(away, [0, 1], [-40, -250]),
          top: interpolate(away, [0, 1], [560, 640]) - DRIFT * drift,
          borderRadius: 24,
          boxShadow: shadows.large,
          transform: `rotate(${-4 - away * 3}deg) scale(${1 - away * 0.1})`,
          filter: `brightness(${1 - away * 0.12})`,
        }}
      />
      <Heading language={language} text={texts.hook} start={-20} />
      <Phone top={560 + (1 - phone) * 1400} style={{ transform: `rotate(${(1 - phone) * 8}deg)` }}>
        <Order language={language} start={44} rate={28 / 46} end={LAST_RECORDED_FRAME} />
      </Phone>
      <Note fontSize={28} fontWeight={600}>{texts.demo}</Note>
    </>
  );
};
