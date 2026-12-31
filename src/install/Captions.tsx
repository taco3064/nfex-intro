import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import type { Language } from '../storyboard';
import { getCaptionAt } from './caption-time';
import type { InstallTexts } from './copy';
import { captionColors } from './palette';
import { installCaptionPlate, installCaptionStyles } from './timing';
import { Words } from './Words';

type CaptionsProps = {
  readonly language: Language;
  readonly texts: InstallTexts;
};

/** The words of the line that is being spoken, at the bottom of the picture. They appear and disappear at their place, without a movement. */
export const Captions: FC<CaptionsProps> = ({ language, texts }) => {
  const line = getCaptionAt(useCurrentFrame(), language);
  if (!line) {
    return null;
  }
  const { size, bottom } = installCaptionStyles[line.style];
  const { paddingTop, paddingBottom, paddingX, radius, lineHeight } = installCaptionPlate;
  const { plate, text } = captionColors[line.style];

  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, display: 'flex', justifyContent: 'center' }}>
      <div
        style={{
          padding: `${paddingTop}px ${paddingX}px ${paddingBottom}px`,
          borderRadius: radius,
          backgroundColor: plate,
        }}
      >
        <Words text={texts[line.text]} size={size} color={text} lineHeight={lineHeight} />
      </div>
    </div>
  );
};
