import type { Language } from '../storyboard';
import type { MenuTexts } from './copy';

/** What every part of the film gets: its language, and all the film's texts in that language. */
export type MenuPartProps = { readonly language: Language; readonly texts: MenuTexts };
