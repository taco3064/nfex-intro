import type { FC } from 'react';
import { SceneFrame } from '../components/SceneFrame';
import { Logo, TextBlock } from '../scenes/Scene7';
import type { Language } from '../storyboard';
import { colors, fonts, fontSizes, frames } from '../theme';
import { getShortLogoCueFrame, getShortParts } from './timing';

const { safeArea, height, captionBandHeight } = frames.vertical;

const LOGO_SIZE = 300;
const GAP = 48;
/** The address's line height in scene 7's texts. */
const ADDRESS_HEIGHT = 1.1 * fontSizes.title;

/** The logo with the address below it, on the safe area's left edge as in scene 7, centred in the height above the caption band. */
const logoTop = Math.round(
  safeArea.top + (height - safeArea.bottom - captionBandHeight - safeArea.top - LOGO_SIZE - GAP - ADDRESS_HEIGHT) / 2,
);

/** The short's last seconds: the Nibfin logo and the website address arrive together with the last sentence. */
export const EndCard: FC<{ readonly language: Language }> = ({ language }) => {
  const start = getShortLogoCueFrame(language) - getShortParts(language).end.from;
  return (
    <SceneFrame orientation="vertical">
      <Logo start={start} left={safeArea.left} top={logoTop} size={LOGO_SIZE} />
      <TextBlock
        name="Website"
        start={start}
        left={safeArea.left}
        top={logoTop + LOGO_SIZE + GAP}
        fontSize={fontSizes.title}
        color={colors.accent}
        fontFamily={fonts.body}
        text="nibfin.com"
      />
    </SceneFrame>
  );
};
