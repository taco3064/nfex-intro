import type { FC } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import type { Language, UpgradeShot, UpgradeTextName } from '../storyboard';
import { getUpgradeTexts } from './copy';
import { Plate } from './Plate';
import { getTextMotion } from './text-motion';
import { upgradeTextTimings } from './timing';
import { usePlateFont } from './use-fonts';

/** The shots whose texts are drawn. The last four shots do not show theirs yet. */
const shotsWithTexts: readonly UpgradeShot[] = ['wave', 'napoleon', 'scream', 'gleaners', 'marat', 'adam'];

const names = (Object.keys(upgradeTextTimings) as UpgradeTextName[])
  .filter(name => shotsWithTexts.includes(upgradeTextTimings[name].shot));

/** The texts over the clay picture. They move on every frame, while the clay moves in steps of three. */
export const Texts: FC<{ readonly language: Language }> = ({ language }) => {
  usePlateFont(language);
  const frame = useCurrentFrame();
  const texts = getUpgradeTexts(language);

  return (
    <AbsoluteFill>
      {names.map((name) => {
        const timing = upgradeTextTimings[name];
        const motion = getTextMotion(frame, timing);
        return motion && (
          <Plate
            key={name}
            text={texts[name]}
            style={timing.style}
            center={timing.center}
            size={timing.size[language]}
            rotate={timing.rotate}
            motion={motion}
          />
        );
      })}
    </AbsoluteFill>
  );
};
