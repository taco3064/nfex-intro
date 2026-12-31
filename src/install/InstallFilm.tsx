import type { FC } from 'react';
import { AbsoluteFill } from 'remotion';
import type { Language } from '../storyboard';
import { Panels } from './Panel';
import { Picture } from './Picture';

/** The installation film in one language: the clay picture, and that language's screens over it. It has no words and no sound yet. */
export const InstallFilm: FC<{ readonly language: Language }> = ({ language }) => (
  <AbsoluteFill>
    <Picture />
    <Panels language={language} />
  </AbsoluteFill>
);
