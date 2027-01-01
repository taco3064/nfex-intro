import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Language } from '../storyboard';
import { BroomCounter } from './BroomCounter';
import { Captions } from './Captions';
import { getApprenticeTexts } from './copy';
import { EndCard } from './EndCard';
import { Picture } from './Picture';
import { ScrollWords } from './ScrollWords';
import { Soundtrack } from './Soundtrack';
import { Titles } from './Titles';
import { useApprenticeFonts } from './use-fonts';

/** The sorcerer's apprentice film in one language: the clay picture, which both languages share, with that language's words on top and its voices over the shared music and effects. */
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
      <Soundtrack language={language} />
    </AbsoluteFill>
  );
};
