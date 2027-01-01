import type { FC } from 'react';
import { useCurrentFrame } from 'remotion';
import { Words } from '../install/Words';
import type { Language } from '../storyboard';
import { getCaptionAt } from './caption-time';
import type { ApprenticeTexts } from './copy';
import { captionColors } from './palette';
import { captionPlate } from './text-layout';
import { apprenticeCaptionStyles } from './timing';

type CaptionsProps = {
  readonly language: Language;
  readonly texts: ApprenticeTexts;
};

/** The words of the line that is being spoken, at the bottom of the picture. They appear and disappear at their place, without a movement. */
export const Captions: FC<CaptionsProps> = ({ language, texts }) => {
  const line = getCaptionAt(useCurrentFrame(), language);
  if (!line) {
    return null;
  }
  const { size, bottom } = apprenticeCaptionStyles[line.style];
  const { paddingTop, paddingBottom, paddingX, radius, lineHeight } = captionPlate;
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
