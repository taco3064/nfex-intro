import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Language } from '../storyboard';
import { BroomCounter } from './BroomCounter';
import { Captions } from './Captions';
import { getApprenticeTexts } from './copy';
import { EndCard } from './EndCard';
import { Picture } from './Picture';
import { ScrollWords } from './ScrollWords';
import { Titles } from './Titles';
import { useApprenticeFonts } from './use-fonts';

/** The sorcerer's apprentice film in one language: the clay picture, which both languages share, and that language's words on top. Its sound is not played yet. */
export const ApprenticeFilm: FC<{ readonly language: Language }> = ({ language }) => {
  useApprenticeFonts(language);
  const texts = getApprenticeTexts(language);

  return (
    <AbsoluteFill>
      <Picture />
      <ScrollWords language={language} texts={texts} />
      <Titles texts={texts} />
      <BroomCounter texts={texts} />
      <EndCard texts={texts} />
      <Captions language={language} texts={texts} />
    </AbsoluteFill>
  );
};
