import type { FC } from 'react';
import type { Language } from '../storyboard';
import { Picture } from './Picture';

/** The sorcerer's apprentice film in one language. It shows only the clay picture, which both languages share; its words and its sound are not drawn or played yet. */
export const ApprenticeFilm: FC<{ readonly language: Language }> = () => <Picture />;
