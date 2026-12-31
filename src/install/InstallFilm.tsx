import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Language } from '../storyboard';
import { Captions } from './Captions';
import { getInstallTexts } from './copy';
import { EndCard } from './EndCard';
import { HandLabels } from './HandLabels';
import { Panels } from './Panel';
import { Picture } from './Picture';
import { Road } from './Road';
import { Soundtrack } from './Soundtrack';
import { StepTitles } from './StepTitles';
import { useInstallFonts } from './use-fonts';

/** The installation film in one language: the clay picture, that language's screens over it, its words on top, and its voices over the shared music and effects. */
export const InstallFilm: FC<{ readonly language: Language }> = ({ language }) => {
  useInstallFonts(language);
  const texts = getInstallTexts(language);

  return (
    <AbsoluteFill>
      <Picture />
      <Panels language={language} />
      <StepTitles texts={texts} />
      <HandLabels texts={texts} />
      <Road language={language} texts={texts} />
      <EndCard texts={texts} />
      <Captions language={language} texts={texts} />
      <Soundtrack language={language} />
    </AbsoluteFill>
  );
};
